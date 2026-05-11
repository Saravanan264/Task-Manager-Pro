import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  CheckCircle2,
  Clock,
  Pencil,
  Trash2,
  AlertCircle,
  SortAsc,
} from "lucide-react";
import {
  useListTasks,
  useUpdateTask,
  useDeleteTask,
  getListTasksQueryKey,
  getGetTaskStatsQueryKey,
  getGetRecentTasksQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskModal } from "@/components/task-modal";

interface TasksPageProps {
  statusFilter?: "pending" | "completed";
}

const priorityColors: Record<string, string> = {
  high: "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-300 border-red-200 dark:border-red-800",
  medium:
    "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800",
  low: "bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800",
};

export default function Tasks({ statusFilter }: TasksPageProps) {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("createdAt");
  const [sortOrder] = useState<string>("desc");
  const [modalOpen, setModalOpen] = useState(false);
  const [editTask, setEditTask] = useState<null | {
    id: number;
    title: string;
    description?: string | null;
    status: string;
    priority: string;
    dueDate?: string | null;
    category?: string | null;
  }>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);

  const params = {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(priority !== "all" ? { priority: priority as "low" | "medium" | "high" } : {}),
    ...(search ? { search } : {}),
    sortBy: sortBy as "createdAt" | "dueDate" | "priority" | "title",
    sortOrder: sortOrder as "asc" | "desc",
  };

  const { data: tasks, isLoading } = useListTasks(params, {
    query: { queryKey: getListTasksQueryKey(params) },
  });

  const updateTask = useUpdateTask();
  const deleteTask = useDeleteTask();

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetTaskStatsQueryKey() });
    queryClient.invalidateQueries({ queryKey: getGetRecentTasksQueryKey() });
  };

  const handleToggleStatus = (task: { id: number; status: string }) => {
    const newStatus = task.status === "completed" ? "pending" : "completed";
    updateTask.mutate(
      { id: task.id, data: { status: newStatus } },
      {
        onSuccess: () => {
          toast.success(newStatus === "completed" ? "Task completed!" : "Task marked as pending");
          invalidate();
        },
      }
    );
  };

  const handleDelete = () => {
    if (!deleteId) return;
    deleteTask.mutate(
      { id: deleteId },
      {
        onSuccess: () => {
          toast.success("Task deleted");
          invalidate();
          setDeleteId(null);
        },
        onError: () => {
          toast.error("Failed to delete task");
        },
      }
    );
  };

  const pageTitle = statusFilter === "completed"
    ? "Completed Tasks"
    : statusFilter === "pending"
    ? "Pending Tasks"
    : "All Tasks";

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold tracking-tight"
          >
            {pageTitle}
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-sm mt-1"
          >
            {tasks ? `${tasks.length} task${tasks.length !== 1 ? "s" : ""}` : "Loading..."}
          </motion.p>
        </div>
        <Button
          onClick={() => { setEditTask(null); setModalOpen(true); }}
          data-testid="btn-new-task"
        >
          <Plus className="w-4 h-4 mr-2" />
          New Task
        </Button>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap gap-3"
      >
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
            data-testid="input-search"
          />
        </div>

        <Select value={priority} onValueChange={setPriority}>
          <SelectTrigger className="w-[140px]" data-testid="filter-priority">
            <Filter className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue placeholder="Priority" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Priorities</SelectItem>
            <SelectItem value="high">High</SelectItem>
            <SelectItem value="medium">Medium</SelectItem>
            <SelectItem value="low">Low</SelectItem>
          </SelectContent>
        </Select>

        <Select value={sortBy} onValueChange={setSortBy}>
          <SelectTrigger className="w-[140px]" data-testid="sort-by">
            <SortAsc className="w-3.5 h-3.5 mr-1.5 text-muted-foreground" />
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="createdAt">Date Created</SelectItem>
            <SelectItem value="dueDate">Due Date</SelectItem>
            <SelectItem value="priority">Priority</SelectItem>
            <SelectItem value="title">Title</SelectItem>
          </SelectContent>
        </Select>
      </motion.div>

      {/* Task List */}
      {isLoading ? (
        <div className="space-y-3">
          {[0, 1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card">
              <Skeleton className="w-5 h-5 rounded-full" />
              <div className="flex-1">
                <Skeleton className="h-4 w-1/2 mb-2" />
                <Skeleton className="h-3 w-1/4" />
              </div>
              <Skeleton className="h-5 w-16 rounded-full" />
            </div>
          ))}
        </div>
      ) : tasks?.length === 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex flex-col items-center justify-center py-24 text-center"
        >
          <AlertCircle className="w-12 h-12 text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-medium mb-1">No tasks found</h3>
          <p className="text-sm text-muted-foreground mb-6">
            {search || priority !== "all"
              ? "Try adjusting your filters"
              : "Create your first task to get started"}
          </p>
          <Button onClick={() => { setEditTask(null); setModalOpen(true); }} variant="outline">
            <Plus className="w-4 h-4 mr-2" />
            New Task
          </Button>
        </motion.div>
      ) : (
        <AnimatePresence>
          <div className="space-y-2">
            {tasks?.map((task, i) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ delay: i * 0.03 }}
                className="flex items-center gap-4 p-4 rounded-xl border border-border bg-card hover:bg-muted/30 transition-all group"
                data-testid={`task-row-${task.id}`}
              >
                <button
                  onClick={() => handleToggleStatus(task)}
                  className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center transition-all ${
                    task.status === "completed"
                      ? "bg-primary border-primary"
                      : "border-border hover:border-primary"
                  }`}
                  data-testid={`btn-toggle-${task.id}`}
                >
                  {task.status === "completed" && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-primary-foreground" />
                  )}
                </button>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p
                      className={`text-sm font-medium truncate ${
                        task.status === "completed" ? "line-through text-muted-foreground" : ""
                      }`}
                    >
                      {task.title}
                    </p>
                    {task.status === "completed" && (
                      <span className="text-xs text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Done
                      </span>
                    )}
                    {task.status === "pending" && task.dueDate && new Date(task.dueDate) < new Date() && (
                      <span className="text-xs text-destructive flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" /> Overdue
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    {task.description && (
                      <p className="text-xs text-muted-foreground truncate max-w-xs">
                        {task.description}
                      </p>
                    )}
                    {task.category && (
                      <span className="text-xs text-muted-foreground">{task.category}</span>
                    )}
                    {task.dueDate && (
                      <span className="text-xs text-muted-foreground flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(task.dueDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>

                <span
                  className={`text-xs font-medium px-2.5 py-0.5 rounded-full border ${priorityColors[task.priority] ?? ""}`}
                >
                  {task.priority}
                </span>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                      data-testid={`btn-menu-${task.id}`}
                    >
                      <MoreVertical className="w-4 h-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onClick={() => { setEditTask(task); setModalOpen(true); }}
                      data-testid={`btn-edit-${task.id}`}
                    >
                      <Pencil className="w-3.5 h-3.5 mr-2" />
                      Edit
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleToggleStatus(task)}
                    >
                      {task.status === "completed" ? (
                        <>
                          <Clock className="w-3.5 h-3.5 mr-2" />
                          Mark as Pending
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 mr-2" />
                          Mark as Done
                        </>
                      )}
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => setDeleteId(task.id)}
                      className="text-destructive focus:text-destructive"
                      data-testid={`btn-delete-${task.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-2" />
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </motion.div>
            ))}
          </div>
        </AnimatePresence>
      )}

      <TaskModal
        open={modalOpen}
        task={editTask}
        onClose={() => { setModalOpen(false); setEditTask(null); }}
      />

      <AlertDialog open={!!deleteId} onOpenChange={(v) => !v && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Task</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the task.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="btn-cancel-delete">Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="btn-confirm-delete"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
