"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { BarChart3, TrendingUp, Users, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { Select } from "@/components/ui/select";

const COLORS = ["#f59e0b", "#3b82f6", "#10b981", "#ef4444", "#8b5cf6"];

export default function AnalyticsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [selected, setSelected] = useState<string>("");
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/company/products").then(r => r.json()).then(data => {
      setProducts(data);
      if (data[0]) setSelected(data[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    fetch(`/api/company/products/${selected}/analytics`)
      .then(r => r.json())
      .then(setAnalytics)
      .finally(() => setLoading(false));
  }, [selected]);

  const statCards = analytics ? [
    { label: "Total Owners", value: analytics.totalOwners, icon: Users, color: "text-blue-400" },
    { label: "Issues Reported", value: analytics.totalIssuesReported, icon: AlertCircle, color: "text-red-400" },
    { label: "Issues Resolved", value: analytics.totalIssuesResolved, icon: CheckCircle, color: "text-green-400" },
    { label: "Resolution Rate", value: `${analytics.resolutionRate}%`, icon: TrendingUp, color: "text-amber-400" },
  ] : [];

  const pieData = analytics?.eventCounts
    ? Object.entries(analytics.eventCounts).map(([name, value]) => ({ name, value }))
    : [];

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Product Analytics</h1>
          <p className="text-muted-foreground mt-1">Failure patterns, user behaviour, and maintenance intelligence.</p>
        </div>
        <select
          value={selected}
          onChange={e => setSelected(e.target.value)}
          className="bg-card border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-amber-500"
        >
          {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </motion.div>

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-amber-400" />
        </div>
      )}

      {analytics && !loading && (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {statCards.map((s, i) => (
              <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <Card className="bg-card/50 border-white/5">
                  <CardContent className="p-5">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-muted-foreground">{s.label}</span>
                      <s.icon className={`h-4 w-4 ${s.color}`} />
                    </div>
                    <p className={`text-3xl font-bold ${s.color}`}>{s.value}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top Issues */}
            <Card className="bg-card/50 border-white/5">
              <CardHeader>
                <CardTitle className="text-base">Top Reported Issues</CardTitle>
                <CardDescription>Most frequently reported problems by users</CardDescription>
              </CardHeader>
              <CardContent>
                {analytics.topIssues?.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <BarChart data={analytics.topIssues} layout="vertical">
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                      <XAxis type="number" tick={{ fill: "#888", fontSize: 11 }} />
                      <YAxis type="category" dataKey="issue" tick={{ fill: "#888", fontSize: 10 }} width={120} />
                      <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
                      <Bar dataKey="count" fill="#f59e0b" radius={[0, 4, 4, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">No issues reported yet</div>
                )}
              </CardContent>
            </Card>

            {/* Event Distribution */}
            <Card className="bg-card/50 border-white/5">
              <CardHeader>
                <CardTitle className="text-base">Activity Distribution</CardTitle>
                <CardDescription>Breakdown of platform events for this product</CardDescription>
              </CardHeader>
              <CardContent>
                {pieData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={220}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={80} label>
                        {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip contentStyle={{ background: "#1a1a2e", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 8 }} />
                      <Legend />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-32 text-muted-foreground text-sm">No activity data yet</div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Events */}
          <Card className="bg-card/50 border-white/5">
            <CardHeader>
              <CardTitle className="text-base">Recent Platform Events</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {analytics.recentEvents?.length > 0 ? analytics.recentEvents.map((e: any, i: number) => (
                  <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${e.eventType === "issue_resolved" ? "bg-green-400" : e.eventType === "issue_reported" ? "bg-red-400" : "bg-amber-400"}`} />
                      <span className="text-xs font-medium">{e.eventType.replace(/_/g, " ")}</span>
                      {e.details?.issue && <span className="text-xs text-muted-foreground truncate max-w-48">{e.details.issue}</span>}
                    </div>
                    <span className="text-[10px] text-muted-foreground">{new Date(e.createdAt).toLocaleDateString()}</span>
                  </div>
                )) : (
                  <p className="text-sm text-muted-foreground text-center py-4">No events recorded yet</p>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
