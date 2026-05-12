import { Switch, Route, Router as WouterRouter, Redirect } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { ThemeProvider } from "@/components/theme-provider";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import { AppLayout } from "@/components/layout/app-layout";
import Landing from "@/pages/landing";
import Login from "@/pages/login";
import Register from "@/pages/register";
import Dashboard from "@/pages/dashboard";
import Tasks from "@/pages/tasks";
import Profile from "@/pages/profile";
import Settings from "@/pages/settings";

function ProtectedRoute({
  component: Component,
  componentProps,
}: {
  component: React.ComponentType<Record<string, unknown>>;
  componentProps?: Record<string, unknown>;
}) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="h-screen w-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 rounded-sm bg-primary animate-pulse" />
          <p className="text-sm text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  return (
    <AppLayout>
      <Component {...(componentProps ?? {})} />
    </AppLayout>
  );
}

function GuestRoute({ component: Component }: { component: React.ComponentType }) {
  const { isAuthenticated, isLoading } = useAuth();
  if (isLoading) return null;
  if (isAuthenticated) return <Redirect to="/dashboard" />;
  return <Component />;
}

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      staleTime: 30_000,
    },
  },
});

function Router() {
  return (
    <Switch>
      <Route path="/" component={Landing} />
      <Route path="/login">
        <GuestRoute component={Login} />
      </Route>
      <Route path="/register">
        <GuestRoute component={Register} />
      </Route>
      <Route path="/dashboard">
        <ProtectedRoute component={Dashboard as React.ComponentType<Record<string, unknown>>} />
      </Route>
      <Route path="/tasks">
        <ProtectedRoute component={Tasks as React.ComponentType<Record<string, unknown>>} />
      </Route>
      <Route path="/tasks/pending">
        <ProtectedRoute
          component={Tasks as React.ComponentType<Record<string, unknown>>}
          componentProps={{ statusFilter: "pending" }}
        />
      </Route>
      <Route path="/tasks/completed">
        <ProtectedRoute
          component={Tasks as React.ComponentType<Record<string, unknown>>}
          componentProps={{ statusFilter: "completed" }}
        />
      </Route>
      <Route path="/profile">
        <ProtectedRoute component={Profile as React.ComponentType<Record<string, unknown>>} />
      </Route>
      <Route path="/settings">
        <ProtectedRoute component={Settings as React.ComponentType<Record<string, unknown>>} />
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark" storageKey="taskflow-theme">
        <TooltipProvider>
          <AuthProvider>
            <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
              <Router />
            </WouterRouter>
            <Toaster richColors />
          </AuthProvider>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
