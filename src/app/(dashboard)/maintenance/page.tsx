"use client";

import { motion } from "framer-motion";
import { Wrench, CheckCircle, Clock, AlertTriangle, Plus, Loader2, Filter } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string; icon: any }> = {
  pending:   { label: "Upcoming",  color: "text-amber-400",  bg: "bg-amber-500/10",  icon: Clock },
  overdue:   { label: "Overdue",   color: "text-red-400",    bg: "bg-red-500/10",    icon: AlertTriangle },
  completed: { label: "Completed", color: "text-green-400",  bg: "bg-green-500/10",  icon: CheckCircle },
};

export default function MaintenancePage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [ownedProducts, setOwnedProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "pending" | "overdue" | "completed">("all");
  const [productFilter, setProductFilter] = useState("all");
  const [completing, setCompleting] = useState<string | null>(null);

  // Add task form
  const [showAdd, setShowAdd] = useState(false);
  const [addForm, setAddForm] = useState({ ownedProductId: "", taskName: "", dueDate: "" });
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/maintenance").then(r => r.ok ? r.json() : []),
      fetch("/api/user/products").then(r => r.ok ? r.json() : []),
    ]).then(([t, p]) => {
      setTasks(Array.isArray(t) ? t : []);
      setOwnedProducts(Array.isArray(p) ? p : []);
    }).finally(() => setIsLoading(false));
  }, []);

  const completeTask = async (taskId: string) => {
    setCompleting(taskId);
    try {
      const res = await fetch(`/api/user/maintenance/${taskId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "completed" }),
      });
      if (res.ok) {
        setTasks(t => t.map(x => x._id === taskId ? { ...x, status: "completed" } : x));
      }
    } catch { /* silent */ }
    finally { setCompleting(null); }
  };

  const addTask = async () => {
    if (!addForm.ownedProductId || !addForm.taskName || !addForm.dueDate) return;
    setAdding(true);
    try {
      const res = await fetch("/api/user/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(addForm),
      });
      const data = await res.json();
      if (res.ok) {
        setTasks(t => [data, ...t]);
        setShowAdd(false);
        setAddForm({ ownedProductId: "", taskName: "", dueDate: "" });
      }
    } finally { setAdding(false); }
  };

  const filtered = tasks.filter(t => {
    const statusMatch = filter === "all" || t.status === filter;
    const productMatch = productFilter === "all" || t.ownedProductId === productFilter || t.ownedProductId?._id === productFilter;
    return statusMatch && productMatch;
  });

  // Group by month
  const grouped: Record<string, any[]> = {};
  filtered.forEach(t => {
    const month = new Date(t.dueDate).toLocaleString("default", { month: "long", year: "numeric" });
    if (!grouped[month]) grouped[month] = [];
    grouped[month].push(t);
  });

  const counts = {
    all: tasks.length,
    pending: tasks.filter(t => t.status === "pending").length,
    overdue: tasks.filter(t => t.status === "overdue").length,
    completed: tasks.filter(t => t.status === "completed").length,
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Maintenance</h1>
          <p className="text-muted-foreground mt-1">Track and complete all scheduled maintenance tasks.</p>
        </div>
        <Button onClick={() => setShowAdd(true)} className="bg-primary hover:bg-primary/90 shrink-0">
          <Plus className="h-4 w-4 mr-2" />Add Task
        </Button>
      </motion.div>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(["all", "pending", "overdue", "completed"] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
              filter === f ? "bg-primary border-primary text-white" : "border-white/10 text-muted-foreground hover:border-white/25"
            }`}
          >
            {f === "all" ? "All" : STATUS_CONFIG[f].label}
            <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${filter === f ? "bg-white/20" : "bg-white/5"}`}>
              {counts[f]}
            </span>
          </button>
        ))}
        {ownedProducts.length > 1 && (
          <select
            value={productFilter}
            onChange={e => setProductFilter(e.target.value)}
            className="ml-auto bg-card border border-white/10 rounded-lg px-3 py-1.5 text-xs text-foreground focus:outline-none focus:border-primary"
          >
            <option value="all">All Products</option>
            {ownedProducts.map(op => (
              <option key={op._id} value={op._id}>
                {op.productId?.name || "Product"}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Add Task Form */}
      {showAdd && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-card/50 border-primary/20">
            <CardContent className="p-4 space-y-3">
              <p className="text-sm font-semibold">Add Maintenance Task</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select
                  value={addForm.ownedProductId}
                  onChange={e => setAddForm(f => ({ ...f, ownedProductId: e.target.value }))}
                  className="bg-background border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                >
                  <option value="">Select product...</option>
                  {ownedProducts.map(op => (
                    <option key={op._id} value={op._id}>{op.productId?.name || "Product"}</option>
                  ))}
                </select>
                <Input placeholder="Task name..." value={addForm.taskName} onChange={e => setAddForm(f => ({ ...f, taskName: e.target.value }))} className="bg-background/50" />
                <Input type="date" value={addForm.dueDate} onChange={e => setAddForm(f => ({ ...f, dueDate: e.target.value }))} className="bg-background/50" />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="ghost" size="sm" onClick={() => setShowAdd(false)}>Cancel</Button>
                <Button size="sm" onClick={addTask} disabled={adding} className="bg-primary hover:bg-primary/90">
                  {adding ? <Loader2 className="h-3.5 w-3.5 animate-spin mr-1" /> : null}Add Task
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Timeline */}
      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : filtered.length === 0 ? (
        <Card className="bg-card/50 border-white/5">
          <CardContent className="py-16 text-center">
            <CheckCircle className="h-12 w-12 text-green-400/30 mx-auto mb-3" />
            <p className="text-muted-foreground">
              {filter === "all" ? "No maintenance tasks yet." : `No ${STATUS_CONFIG[filter]?.label.toLowerCase()} tasks.`}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.entries(grouped).map(([month, monthTasks]) => (
            <div key={month}>
              <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-widest mb-3">{month}</h3>
              <div className="space-y-2 relative before:absolute before:left-4 before:top-0 before:bottom-0 before:w-px before:bg-white/5">
                {monthTasks.map((task: any, i: number) => {
                  const cfg = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending;
                  const Icon = cfg.icon;
                  const daysUntil = Math.ceil((new Date(task.dueDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                  return (
                    <motion.div
                      key={task._id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      className="flex items-center gap-4 pl-10 relative"
                    >
                      {/* Timeline dot */}
                      <div className={`absolute left-2.5 w-3 h-3 rounded-full border-2 border-background ${cfg.bg.replace("bg-", "bg-").replace("/10", "/60")} flex items-center justify-center`}>
                        <div className={`w-1.5 h-1.5 rounded-full ${cfg.color.replace("text-", "bg-")}`} />
                      </div>

                      <div className={`flex-1 flex items-center justify-between gap-4 p-4 rounded-xl border transition-all ${task.status === "completed" ? "bg-card/20 border-white/5 opacity-60" : "bg-card/50 border-white/5 hover:border-white/10"}`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg ${cfg.bg} flex items-center justify-center shrink-0`}>
                            <Icon className={`h-4 w-4 ${cfg.color}`} />
                          </div>
                          <div>
                            <p className={`text-sm font-medium ${task.status === "completed" ? "line-through text-muted-foreground" : ""}`}>{task.taskName}</p>
                            <p className="text-xs text-muted-foreground">
                              {task.status === "completed" ? "Completed" : task.status === "overdue"
                                ? `${Math.abs(daysUntil)} days overdue`
                                : daysUntil <= 7 ? `Due in ${daysUntil} days` : new Date(task.dueDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge className={`border-0 text-[10px] ${cfg.bg} ${cfg.color}`}>{cfg.label}</Badge>
                          {task.status !== "completed" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => completeTask(task._id)}
                              disabled={completing === task._id}
                              className="text-xs h-7 border-green-500/30 text-green-400 hover:bg-green-500/10"
                            >
                              {completing === task._id
                                ? <Loader2 className="h-3 w-3 animate-spin" />
                                : <><CheckCircle className="h-3 w-3 mr-1" />Complete</>}
                            </Button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
