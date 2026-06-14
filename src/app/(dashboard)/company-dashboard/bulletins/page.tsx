"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Megaphone, Plus, AlertTriangle, Info, Loader2, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

const SEVERITY_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  info:     { label: "Info",     color: "text-blue-400",   bg: "bg-blue-500/10" },
  warning:  { label: "Warning", color: "text-amber-400",  bg: "bg-amber-500/10" },
  critical: { label: "Critical", color: "text-red-400",   bg: "bg-red-500/10" },
};

export default function BulletinsPage() {
  const [bulletins, setBulletins] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    title: "", body: "", severity: "info", type: "bulletin", productIds: [] as string[],
  });

  useEffect(() => {
    fetch("/api/company/bulletins").then(r => r.json()).then(setBulletins);
    fetch("/api/company/products").then(r => r.json()).then(setProducts);
  }, []);

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/company/bulletins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setBulletins(b => [data, ...b]);
      setShowForm(false);
      setForm({ title: "", body: "", severity: "info", type: "bulletin", productIds: [] });
    } catch (err: any) {
      alert(err.message);
    } finally { setSubmitting(false); }
  };

  const toggleProduct = (id: string) => {
    setForm(f => ({
      ...f,
      productIds: f.productIds.includes(id) ? f.productIds.filter(p => p !== id) : [...f.productIds, id],
    }));
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Service Bulletins & Recalls</h1>
          <p className="text-muted-foreground mt-1">Communicate critical updates to all product owners instantly.</p>
        </div>
        <Button onClick={() => setShowForm(true)} className="bg-amber-500 hover:bg-amber-600 text-white">
          <Plus className="h-4 w-4 mr-2" />New Bulletin
        </Button>
      </motion.div>

      {/* Create Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-card/50 border-amber-500/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-amber-400"><Megaphone className="h-5 w-5" />Create New Bulletin</CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-2 md:col-span-2">
                  <Label>Title</Label>
                  <Input placeholder="e.g. Battery firmware update v2.1 required" value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))} className="bg-background/50" />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))} className="w-full bg-background border border-white/10 rounded-lg px-3 py-2 text-sm">
                    {["bulletin", "recall", "update", "campaign"].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Severity</Label>
                  <select value={form.severity} onChange={e => setForm(f => ({ ...f, severity: e.target.value }))} className="w-full bg-background border border-white/10 rounded-lg px-3 py-2 text-sm">
                    {["info", "warning", "critical"].map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
                  </select>
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Body</Label>
                  <Textarea placeholder="Describe the issue, steps required, and impact..." value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))} className="bg-background/50 min-h-[120px]" />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Affected Products (select to notify owners)</Label>
                <div className="flex flex-wrap gap-2">
                  {products.map(p => (
                    <button key={p._id} onClick={() => toggleProduct(p._id)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-all ${form.productIds.includes(p._id) ? "bg-amber-500/20 border-amber-500 text-amber-400" : "border-white/10 text-muted-foreground hover:border-white/20"}`}>
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex justify-end gap-3">
                <Button variant="ghost" onClick={() => setShowForm(false)}>Cancel</Button>
                <Button onClick={submit} disabled={submitting || !form.title || !form.body} className="bg-amber-500 hover:bg-amber-600 text-white">
                  {submitting ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Publishing...</> : "Publish & Notify Owners"}
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Bulletins List */}
      <div className="space-y-4">
        {bulletins.length === 0 ? (
          <Card className="bg-card/50 border-white/5">
            <CardContent className="py-16 text-center">
              <Megaphone className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
              <p className="text-muted-foreground">No bulletins published yet. Create your first one above.</p>
            </CardContent>
          </Card>
        ) : bulletins.map((b: any, i: number) => {
          const sev = SEVERITY_CONFIG[b.severity] || SEVERITY_CONFIG.info;
          return (
            <motion.div key={b._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className={`bg-card/50 border border-white/5 ${b.type === "recall" ? "border-red-500/20" : ""}`}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <Badge className={`${sev.bg} ${sev.color} border-0 text-xs`}>{sev.label}</Badge>
                        <Badge className="bg-white/5 text-muted-foreground border-0 text-xs capitalize">{b.type}</Badge>
                        {b.productIds?.map((p: any) => <Badge key={p._id || p} className="bg-amber-500/10 text-amber-400 border-0 text-xs">{p.name || "Product"}</Badge>)}
                      </div>
                      <h3 className="font-semibold">{b.title}</h3>
                      <p className="text-sm text-muted-foreground line-clamp-2">{b.body}</p>
                    </div>
                    <p className="text-[10px] text-muted-foreground shrink-0">{new Date(b.publishedAt || b.createdAt).toLocaleDateString()}</p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
