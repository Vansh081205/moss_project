"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Users, ThumbsUp, Loader2, Plus, X, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export default function CommunityPage() {
  const [fixes, setFixes] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [loading, setLoading] = useState(true);
  const [showContribute, setShowContribute] = useState(false);
  const [upvoted, setUpvoted] = useState<Set<string>>(new Set());
  const [form, setForm] = useState({ productId: "", issue: "", rootCause: "", successfulFix: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetch("/api/products").then(r => r.json()).then(setProducts);
  }, []);

  useEffect(() => {
    setLoading(true);
    const url = selectedProduct ? `/api/community/fixes?productId=${selectedProduct}` : "/api/community/fixes";
    fetch(url).then(r => r.json()).then(data => {
      setFixes(Array.isArray(data) ? data : []);
    }).finally(() => setLoading(false));
  }, [selectedProduct]);

  const upvote = async (fixId: string) => {
    if (upvoted.has(fixId)) return;
    await fetch("/api/community/fixes", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fixId }) });
    setFixes(f => f.map(x => x._id === fixId ? { ...x, upvotes: x.upvotes + 1 } : x));
    setUpvoted(s => new Set([...s, fixId]));
  };

  const contribute = async () => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/community/fixes", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setFixes(f => [data, ...f]);
      setShowContribute(false);
      setForm({ productId: "", issue: "", rootCause: "", successfulFix: "" });
    } catch (err: any) { alert(err.message); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <Users className="h-8 w-8 text-primary" />Community Intelligence
          </h1>
          <p className="text-muted-foreground mt-1">Real-world fixes discovered and verified by the community.</p>
        </div>
        <Button onClick={() => setShowContribute(true)} variant="outline" className="border-primary/40 text-primary hover:bg-primary/10">
          <Plus className="h-4 w-4 mr-2" />Contribute a Fix
        </Button>
      </motion.div>

      {/* Filter */}
      <div className="flex items-center gap-3">
        <select value={selectedProduct} onChange={e => setSelectedProduct(e.target.value)}
          className="bg-card border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary">
          <option value="">All Products</option>
          {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
        <span className="text-xs text-muted-foreground">{fixes.length} fixes found</span>
      </div>

      {/* Contribute Form */}
      {showContribute && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-card/50 border-primary/20">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2 text-primary"><CheckCircle className="h-5 w-5" />Share a Fix</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Product</Label>
                <select value={form.productId} onChange={e => setForm(f => ({ ...f, productId: e.target.value }))}
                  className="w-full bg-background border border-white/10 rounded-lg px-3 py-2 text-sm">
                  <option value="">Select product...</option>
                  {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
                </select>
              </div>
              <div className="space-y-2"><Label>What was the issue?</Label><Input placeholder="e.g. Red blinking light, not charging" value={form.issue} onChange={e => setForm(f => ({ ...f, issue: e.target.value }))} className="bg-background/50" /></div>
              <div className="space-y-2"><Label>Root Cause</Label><Input placeholder="e.g. Tripped AC breaker" value={form.rootCause} onChange={e => setForm(f => ({ ...f, rootCause: e.target.value }))} className="bg-background/50" /></div>
              <div className="space-y-2"><Label>What fixed it?</Label><Textarea placeholder="Step-by-step fix that worked..." value={form.successfulFix} onChange={e => setForm(f => ({ ...f, successfulFix: e.target.value }))} className="bg-background/50" /></div>
              <div className="flex gap-3 justify-end">
                <Button variant="ghost" onClick={() => setShowContribute(false)}>Cancel</Button>
                <Button onClick={contribute} disabled={submitting || !form.productId || !form.issue || !form.successfulFix} className="bg-primary hover:bg-primary/90">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Submit Anonymously
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Fixes List */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : fixes.length === 0 ? (
        <Card className="bg-card/50 border-white/5">
          <CardContent className="py-16 text-center">
            <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No community fixes yet. Be the first to contribute!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {fixes.map((fix: any, i: number) => (
            <motion.div key={fix._id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
              <Card className="bg-card/50 border-white/5 hover:border-primary/20 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-start gap-4">
                    <button onClick={() => upvote(fix._id)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-lg border transition-all ${upvoted.has(fix._id) ? "border-primary/50 bg-primary/10 text-primary" : "border-white/10 text-muted-foreground hover:border-primary/30 hover:text-primary"}`}>
                      <ThumbsUp className="h-4 w-4" />
                      <span className="text-xs font-bold">{fix.upvotes}</span>
                    </button>
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        {fix.productId?.name && <Badge className="bg-primary/10 text-primary border-0 text-xs">{fix.productId.name}</Badge>}
                        <Badge className="bg-white/5 text-muted-foreground border-0 text-xs">Anonymous</Badge>
                      </div>
                      <p className="font-semibold text-sm">Issue: {fix.issue}</p>
                      <p className="text-xs text-amber-400">🔍 Root Cause: {fix.rootCause}</p>
                      <div className="p-3 rounded-lg bg-green-500/5 border border-green-500/10 mt-2">
                        <p className="text-xs text-muted-foreground font-medium mb-1">✅ Fix:</p>
                        <p className="text-sm text-green-300 whitespace-pre-line">{fix.successfulFix}</p>
                      </div>
                      <p className="text-[10px] text-muted-foreground">{new Date(fix.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
