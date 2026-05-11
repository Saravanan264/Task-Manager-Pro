import { Router, type IRouter } from "express";
import { and, eq, ilike, desc, asc, lt, count, sql } from "drizzle-orm";
import { db, tasksTable } from "@workspace/db";
import {
  ListTasksQueryParams,
  CreateTaskBody,
  GetTaskParams,
  UpdateTaskParams,
  UpdateTaskBody,
  DeleteTaskParams,
  GetRecentTasksQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/tasks/stats", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const userId = req.user.id;
  const now = new Date();

  const allTasks = await db.select().from(tasksTable).where(eq(tasksTable.userId, userId));

  const total = allTasks.length;
  const completed = allTasks.filter((t) => t.status === "completed").length;
  const pending = allTasks.filter((t) => t.status === "pending").length;
  const highPriority = allTasks.filter((t) => t.priority === "high").length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
  const overdue = allTasks.filter(
    (t) => t.status === "pending" && t.dueDate && t.dueDate < now
  ).length;

  const byPriority = {
    low: allTasks.filter((t) => t.priority === "low").length,
    medium: allTasks.filter((t) => t.priority === "medium").length,
    high: allTasks.filter((t) => t.priority === "high").length,
  };

  const categoryMap: Record<string, number> = {};
  for (const task of allTasks) {
    const cat = task.category || "Uncategorized";
    categoryMap[cat] = (categoryMap[cat] || 0) + 1;
  }
  const byCategory = Object.entries(categoryMap).map(([category, count]) => ({ category, count }));

  res.json({ total, completed, pending, highPriority, completionRate, byPriority, byCategory, overdue });
});

router.get("/tasks/recent", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = GetRecentTasksQueryParams.safeParse(req.query);
  const limit = parsed.success && parsed.data.limit ? parsed.data.limit : 5;

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(eq(tasksTable.userId, req.user.id))
    .orderBy(desc(tasksTable.createdAt))
    .limit(limit);

  res.json(tasks);
});

router.get("/tasks", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = ListTasksQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { status, priority, category, search, sortBy, sortOrder } = parsed.data;

  const conditions = [eq(tasksTable.userId, req.user.id)];

  if (status && status !== "all") {
    conditions.push(eq(tasksTable.status, status));
  }
  if (priority) {
    conditions.push(eq(tasksTable.priority, priority));
  }
  if (category) {
    conditions.push(eq(tasksTable.category, category));
  }
  if (search) {
    conditions.push(ilike(tasksTable.title, `%${search}%`));
  }

  const orderDir = sortOrder === "asc" ? asc : desc;
  let orderCol;
  switch (sortBy) {
    case "dueDate":
      orderCol = orderDir(tasksTable.dueDate);
      break;
    case "priority":
      orderCol = orderDir(tasksTable.priority);
      break;
    case "title":
      orderCol = orderDir(tasksTable.title);
      break;
    default:
      orderCol = orderDir(tasksTable.createdAt);
  }

  const tasks = await db
    .select()
    .from(tasksTable)
    .where(and(...conditions))
    .orderBy(orderCol);

  res.json(tasks);
});

router.post("/tasks", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const parsed = CreateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { title, description, status, priority, dueDate, category } = parsed.data;

  const [task] = await db
    .insert(tasksTable)
    .values({
      title,
      description: description ?? null,
      status: status ?? "pending",
      priority: priority ?? "medium",
      dueDate: dueDate ? new Date(dueDate) : null,
      category: category ?? null,
      userId: req.user.id,
    })
    .returning();

  res.status(201).json(task);
});

router.get("/tasks/:id", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = GetTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db
    .select()
    .from(tasksTable)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, req.user.id)));

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(task);
});

router.patch("/tasks/:id", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = UpdateTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateTaskBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const updateData: Record<string, unknown> = {};
  const { title, description, status, priority, dueDate, category } = parsed.data;
  if (title !== undefined) updateData.title = title;
  if (description !== undefined) updateData.description = description;
  if (status !== undefined) updateData.status = status;
  if (priority !== undefined) updateData.priority = priority;
  if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;
  if (category !== undefined) updateData.category = category;

  const [task] = await db
    .update(tasksTable)
    .set(updateData)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, req.user.id)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(task);
});

router.delete("/tasks/:id", async (req, res): Promise<void> => {
  if (!req.isAuthenticated()) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }

  const params = DeleteTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [task] = await db
    .delete(tasksTable)
    .where(and(eq(tasksTable.id, params.data.id), eq(tasksTable.userId, req.user.id)))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.sendStatus(204);
});

export default router;
