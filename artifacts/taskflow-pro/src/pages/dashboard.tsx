import { useState } from "react";
import { motion } from "framer-motion";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  TrendingUp,
  Plus,
  ArrowRight,
  Flame,
} from "lucide-react";
import {
  useGetTaskStats,
  useGetRecentTasks,
  useUpdateTask,
  getGetTaskStatsQueryKey,
  getGetRecentTasksQueryKey,
  getListTasksQueryKey,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { TaskModal } from "@/components/task-modal";
import { Link } from "wouter";

const priorityColors: Record<string, string> = {
  high: "text-red-500 dark:text-red-400",
  medium: "text-amber-500 dark:text-amber-400",
  low: "text-emerald-500 dark:text-emerald-400",
};

const priorityBadgeVariant: Record<string, "destructive" | "secondary" | "outline"> = {
  high: "destructive",
  medium: "secondary",
  low: "outline",
};

function StatCard({
  title,
  value,
  icon: Icon,
  color,
  delay,
}: {
  title: string;
  value: number | string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.3 }}
    >
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{title}</p>
              <p className="text-3xl font-bold mt-1" data-testid={`stat-${title.toLowerCase().replace(/\s/g, "-")}`}>
                {value}
              </p>
            </div>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}>
              <Icon className="w-6 h-6" />
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

export default function Dashboard() {
  const [modalOpen, setModalOpen] = useState(false);
  const queryClient = useQueryClient();

  const { data: stats, isLoading: statsLoading } = useGetTaskStats();
  const { data: recentTasks, isLoading: recentLoading } = useGetRecentTasks(
    { limit: 6 },
    { query: { queryKey: getGetRecentTasksQueryKey({ limit: 6 }) } }
  );
  const updateTask = useUpdateTask();

  const handleToggleStatus = (task: { id: number; status: string }) => {
    const newStatus = task.status === "completed" ? "pending" : "completed";
    updateTask.mutate(
      { id: task.id, data: { status: newStatus } },
      {
        onSuccess: () => {
          toast.success(newStatus === "completed" ? "Task completed!" : "Task marked as pending");
          queryClient.invalidateQueries({ queryKey: getGetTaskStatsQueryKey() });
          queryClient.invalidateQueries({ queryKey: getGetRecentTasksQueryKey() });
          queryClient.invalidateQueries({ queryKey: getListTasksQueryKey() });
        },
      }
    );
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <motion.h1
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl font-bold tracking-tight"
          >
            Dashboard
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-muted-foreground text-sm mt-1"
          >
            Here's what's happening with your tasks
          </motion.p>
        </div>
        <Button onClick={() => setModalOpen(true)} data-testid="btn-new-task">
          <Plus className="w-4 h-4 mr-2" />
          New Task
        </Button>
      </div>

      {/* Stats Grid */}
      {statsLoading ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <Skeleton className="h-4 w-24 mb-2" />
                <Skeleton className="h-8 w-16" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Tasks"
            value={stats?.total ?? 0}
            icon={TrendingUp}
            color="bg-primary/10 text-primary"
            delay={0}
          />
          <StatCard
            title="Completed"
            value={stats?.completed ?? 0}
            icon={CheckCircle2}
            color="bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400"
            delay={0.05}
          />
          <StatCard
            title="Pending"
            value={stats?.pending ?? 0}
            icon={Clock}
            color="bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400"
            delay={0.1}
          />
          <StatCard
            title="High Priority"
            value={stats?.highPriority ?? 0}
            icon={Flame}
            color="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400"
            delay={0.15}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Progress + Overdue */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Completion Rate</CardTitle>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <Skeleton className="h-8 w-20 mb-3" />
                ) : (
                  <>
                    <div className="text-3xl font-bold mb-3" data-testid="stat-completion-rate">
                      {stats?.completionRate ?? 0}%
                    </div>
                    <Progress value={stats?.completionRate ?? 0} className="h-2" />
                    <p className="text-xs text-muted-foreground mt-2">
                      {stats?.completed ?? 0} of {stats?.total ?? 0} tasks completed
                    </p>
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25 }}
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">Overdue Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <Skeleton className="h-8 w-12" />
                ) : (
                  <div className="flex items-center gap-2">
                    <AlertTriangle className={`w-5 h-5 ${(stats?.overdue ?? 0) > 0 ? "text-destructive" : "text-muted-foreground"}`} />
                    <span className="text-3xl font-bold" data-testid="stat-overdue">
                      {stats?.overdue ?? 0}
                    </span>
                    <span className="text-sm text-muted-foreground">tasks overdue</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">By Priority</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {statsLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-full" />
                  </div>
                ) : (
                  <>
                    {(["high", "medium", "low"] as const).map((p) => {
                      const val = stats?.byPriority?.[p] ?? 0;
                      const total = stats?.total ?? 1;
                      const pct = total > 0 ? Math.round((val / total) * 100) : 0;
                      return (
                        <div key={p}>
                          <div className="flex justify-between text-xs mb-1">
                            <span className={`capitalize font-medium ${priorityColors[p]}`}>{p}</span>
                            <span className="text-muted-foreground">{val}</span>
                          </div>
                          <Progress value={pct} className="h-1.5" />
                        </div>
                      );
                    })}
                  </>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Recent Tasks */}
        <div className="lg:col-span-2">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-full">
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-base font-semibold">Recent Tasks</CardTitle>
                <Link href="/tasks">
                  <Button variant="ghost" size="sm" className="gap-1 text-xs">
                    View all
                    <ArrowRight className="w-3 h-3" />
                  </Button>
                </Link>
              </CardHeader>
              <CardContent className="space-y-2">
                {recentLoading ? (
                  <div className="space-y-3">
                    {[0, 1, 2, 3, 4].map((i) => (
                      <div key={i} className="flex items-center gap-3 p-3">
                        <Skeleton className="w-4 h-4 rounded-full" />
                        <div className="flex-1">
                          <Skeleton className="h-4 w-3/4 mb-1" />
                          <Skeleton className="h-3 w-1/4" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : recentTasks?.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <CheckCircle2 className="w-10 h-10 mx-auto mb-3 opacity-30" />
                    <p className="text-sm">No tasks yet. Create your first task!</p>
                  </div>
                ) : (
                  <div className="space-y-1">
                    {recentTasks?.map((task, i) => (
                      <motion.div
                        key={task.id}
                        initial={{ opacity: 0, x: 12 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + i * 0.05 }}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted/50 transition-colors group"
                        data-testid={`task-row-${task.id}`}
                      >
                        <button
                          onClick={() => handleToggleStatus(task)}
                          className={`w-5 h-5 rounded-full border-2 flex-shrink-0 transition-all ${
                            task.status === "completed"
                              ? "bg-primary border-primary"
                              : "border-border hover:border-primary"
                          }`}
                          data-testid={`btn-toggle-${task.id}`}
                        >
                          {task.status === "completed" && (
                            <CheckCircle2 className="w-4 h-4 text-primary-foreground m-auto" />
                          )}
                        </button>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`text-sm font-medium truncate ${
                              task.status === "completed"
                                ? "line-through text-muted-foreground"
                                : ""
                            }`}
                          >
                            {task.title}
                          </p>
                          {task.category && (
                            <p className="text-xs text-muted-foreground">{task.category}</p>
                          )}
                        </div>
                        <Badge variant={priorityBadgeVariant[task.priority] ?? "outline"} className="text-xs shrink-0">
                          {task.priority}
                        </Badge>
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
