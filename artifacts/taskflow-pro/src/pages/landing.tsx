import { motion } from "framer-motion";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  ArrowRight,
  ListTodo,
  BarChart3,
  Shield,
  Zap,
  Layers,
  Target,
} from "lucide-react";

const features = [
  { icon: ListTodo, title: "Full Task Management", description: "Create, edit, and organize tasks with priorities, due dates, and categories." },
  { icon: BarChart3, title: "Progress Analytics", description: "Track completion rates, monitor priority distribution, and stay on top of deadlines." },
  { icon: Zap, title: "Fast and Focused", description: "A clean, distraction-free interface designed for getting things done — nothing more." },
  { icon: Shield, title: "Secure by Default", description: "Your tasks are private, securely stored, and accessible only to you." },
  { icon: Layers, title: "Organized by Category", description: "Group tasks by project, context, or any category that makes sense for you." },
  { icon: Target, title: "Priority System", description: "Three-tier priority system — high, medium, low — so you always know what to tackle next." },
];

const benefits = [
  "Full CRUD task management",
  "Priority and status tracking",
  "Due date reminders",
  "Category organization",
  "Dashboard with real stats",
  "Responsive on all devices",
];

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-bold text-lg tracking-tight">
            <div className="w-6 h-6 rounded-sm bg-primary" />
            <span>TaskFlow Pro</span>
          </div>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button size="sm">Go to Dashboard</Button>
              </Link>
            ) : (
              <>
                <Link href="/login">
                  <Button size="sm" variant="ghost">Sign In</Button>
                </Link>
                <Link href="/register">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="pt-32 pb-24 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex items-center gap-2 text-xs font-semibold tracking-widest uppercase text-primary mb-6 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
              Task Management, Reimagined
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-5xl md:text-7xl font-bold tracking-tight leading-tight mb-6"
          >
            Your work,<br />
            <span className="text-primary">organized.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            TaskFlow Pro is a focused productivity tool for individuals who need to track their work clearly and efficiently. No bloat, no noise — just a clean interface and real data.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-3 justify-center"
          >
            <Link href="/register">
              <Button size="lg" className="h-12 px-8 text-base" data-testid="btn-get-started">
                Get Started Free
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/login">
              <Button size="lg" variant="outline" className="h-12 px-8 text-base" data-testid="btn-sign-in">
                Sign In
              </Button>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Benefits */}
      <section className="pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-3 gap-3 max-w-2xl mx-auto"
          >
            {benefits.map((b, i) => (
              <motion.div
                key={b}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-2.5 text-sm p-3 rounded-lg bg-card border border-border"
              >
                <CheckCircle2 className="w-4 h-4 text-primary flex-shrink-0" />
                <span>{b}</span>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 px-6 bg-muted/30 border-t border-b border-border">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Everything you need</h2>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">A complete toolkit for personal task management, built without the overhead.</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {features.map(({ icon: Icon, title, description }, i) => (
              <motion.div
                key={title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.07 }}
                className="p-6 rounded-xl bg-card border border-border hover:border-primary/30 transition-colors"
              >
                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold mb-2">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-2xl mx-auto text-center"
        >
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-4">Start managing your tasks today</h2>
          <p className="text-muted-foreground mb-8">Free to use. No credit card required. Just sign up and get to work.</p>
          <Link href="/register">
            <Button size="lg" className="h-12 px-10 text-base" data-testid="btn-cta">
              Get Started Free
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </motion.div>
      </section>

      <footer className="border-t border-border py-8 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-2 font-medium text-foreground">
            <div className="w-4 h-4 rounded-sm bg-primary" />
            TaskFlow Pro
          </div>
          <p>Built for productivity</p>
        </div>
      </footer>
    </div>
  );
}
