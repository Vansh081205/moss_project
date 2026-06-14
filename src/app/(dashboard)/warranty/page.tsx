"use client";

import { motion } from "framer-motion";
import { Shield, ShieldCheck, ShieldAlert, Clock, Plus, Loader2, AlertTriangle, FileText, CheckCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useEffect, useState } from "react";

function CountdownBadge({ expiryDate }: { expiryDate?: string }) {
  if (!expiryDate) return <Badge className="bg-white/5 text-muted-foreground border-0 text-xs">No expiry set</Badge>;
  const days = Math.ceil((new Date(expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  if (days < 0) return <Badge className="bg-red-500/10 text-red-400 border-0 text-xs">Expired {Math.abs(days)} days ago</Badge>;
  if (days < 30) return <Badge className="bg-amber-500/10 text-amber-400 border-0 text-xs">Expires in {days} days ⚠️</Badge>;
  return <Badge className="bg-green-500/10 text-green-400 border-0 text-xs">{days} days remaining ✓</Badge>;
}

export default function WarrantyPage() {
  const [ownedProducts, setOwnedProducts] = useState<any[]>([]);
  const [policies, setPolicies] = useState<any[]>([]);
  const [claims, setClaims] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Claim form
  const [showClaim, setShowClaim] = useState(false);
  const [claimForm, setClaimForm] = useState({ ownedProductId: "", issue: "", notes: "" });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/user/products").then(r => r.ok ? r.json() : []),
      fetch("/api/user/warranty").then(r => r.ok ? r.json() : { policies: [], claims: [] }),
    ]).then(([products, warrantyData]) => {
      setOwnedProducts(Array.isArray(products) ? products : []);
      setPolicies(warrantyData.policies || []);
      setClaims(warrantyData.claims || []);
    }).finally(() => setIsLoading(false));
  }, []);

  const submitClaim = async () => {
    if (!claimForm.ownedProductId || !claimForm.issue) return;
    setSubmitting(true);
    try {
      const res = await fetch("/api/user/warranty", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(claimForm),
      });
      const data = await res.json();
      if (res.ok) {
        setClaims(c => [data, ...c]);
        setShowClaim(false);
        setClaimForm({ ownedProductId: "", issue: "", notes: "" });
      } else {
        alert(data.message || "Failed to submit claim");
      }
    } finally { setSubmitting(false); }
  };

  // Match policy to owned product
  const getPolicy = (productId: string) =>
    policies.find((p: any) => p.productId === productId || p.productId?._id === productId);

  return (
    <div className="p-6 md:p-10 max-w-5xl mx-auto space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Warranty</h1>
          <p className="text-muted-foreground mt-1">Track coverage, expiry dates, and file claims.</p>
        </div>
        <Button onClick={() => setShowClaim(true)} className="bg-primary hover:bg-primary/90 shrink-0">
          <Plus className="h-4 w-4 mr-2" />File a Claim
        </Button>
      </motion.div>

      {/* Claim Form */}
      {showClaim && (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <Card className="bg-card/50 border-primary/20">
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2 text-primary">
                <FileText className="h-4 w-4" />New Warranty Claim
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Product</label>
                <select
                  value={claimForm.ownedProductId}
                  onChange={e => setClaimForm(f => ({ ...f, ownedProductId: e.target.value }))}
                  className="w-full bg-background border border-white/10 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-primary"
                >
                  <option value="">Select product...</option>
                  {ownedProducts.map(op => (
                    <option key={op._id} value={op._id}>{op.productId?.name || "Product"}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Issue Description</label>
                <Input placeholder="Describe the defect or malfunction..." value={claimForm.issue} onChange={e => setClaimForm(f => ({ ...f, issue: e.target.value }))} className="bg-background/50" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Additional Notes (optional)</label>
                <Textarea placeholder="When did it start? What have you tried?" value={claimForm.notes} onChange={e => setClaimForm(f => ({ ...f, notes: e.target.value }))} className="bg-background/50" rows={3} />
              </div>
              <div className="flex gap-3 justify-end">
                <Button variant="ghost" size="sm" onClick={() => setShowClaim(false)}>Cancel</Button>
                <Button onClick={submitClaim} disabled={submitting || !claimForm.ownedProductId || !claimForm.issue} className="bg-primary hover:bg-primary/90">
                  {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Submit Claim
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {isLoading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : (
        <>
          {/* Warranty Cards */}
          <div>
            <h2 className="text-base font-semibold mb-4">Your Product Coverage</h2>
            {ownedProducts.length === 0 ? (
              <Card className="bg-card/50 border-white/5">
                <CardContent className="py-12 text-center text-muted-foreground">
                  <Shield className="h-12 w-12 mx-auto mb-3 opacity-20" />
                  <p>No products registered. Register a product to see warranty coverage.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {ownedProducts.map((op: any, i: number) => {
                  const p = op.productId || {};
                  const policy = getPolicy(p._id);
                  const expiry = op.warrantyExpiryDate;
                  const daysLeft = expiry ? Math.ceil((new Date(expiry).getTime() - Date.now()) / (1000 * 60 * 60 * 24)) : null;
                  const isExpired = daysLeft !== null && daysLeft < 0;
                  const isWarning = daysLeft !== null && daysLeft < 30 && daysLeft >= 0;

                  return (
                    <motion.div key={op._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                      <Card className={`bg-card/50 border transition-colors ${isExpired ? "border-red-500/20" : isWarning ? "border-amber-500/20" : "border-white/5"}`}>
                        <CardContent className="p-5">
                          <div className="flex items-start gap-3 mb-4">
                            <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${isExpired ? "bg-red-500/10" : isWarning ? "bg-amber-500/10" : "bg-green-500/10"}`}>
                              {isExpired
                                ? <ShieldAlert className="h-5 w-5 text-red-400" />
                                : isWarning
                                  ? <ShieldAlert className="h-5 w-5 text-amber-400" />
                                  : <ShieldCheck className="h-5 w-5 text-green-400" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm truncate">{p.name || "Product"}</p>
                              <p className="text-xs text-muted-foreground">{p.brand} · SN: {op.serialNumber || "N/A"}</p>
                            </div>
                          </div>

                          <div className="space-y-2 text-xs">
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Coverage</span>
                              <span>{policy ? `${policy.durationMonths} months` : "Standard"}</span>
                            </div>
                            {policy?.coverageDetails && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Details</span>
                                <span className="text-right max-w-40 truncate">{policy.coverageDetails}</span>
                              </div>
                            )}
                            <div className="flex justify-between items-center">
                              <span className="text-muted-foreground">Status</span>
                              <CountdownBadge expiryDate={expiry} />
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Claim History */}
          <div>
            <h2 className="text-base font-semibold mb-4">Claim History</h2>
            {claims.length === 0 ? (
              <Card className="bg-card/50 border-white/5">
                <CardContent className="py-10 text-center text-muted-foreground">
                  <FileText className="h-10 w-10 mx-auto mb-3 opacity-20" />
                  <p className="text-sm">No warranty claims submitted yet.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {claims.map((claim: any) => (
                  <div key={claim._id} className="flex items-start gap-4 p-4 rounded-xl bg-card/50 border border-white/5">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${claim.status === "approved" ? "bg-green-500/10" : claim.status === "rejected" ? "bg-red-500/10" : "bg-primary/10"}`}>
                      {claim.status === "approved" ? <CheckCircle className="h-4 w-4 text-green-400" /> : claim.status === "rejected" ? <AlertTriangle className="h-4 w-4 text-red-400" /> : <Clock className="h-4 w-4 text-primary" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium">{claim.issue}</p>
                        <Badge className={`border-0 text-[10px] capitalize ${claim.status === "approved" ? "bg-green-500/10 text-green-400" : claim.status === "rejected" ? "bg-red-500/10 text-red-400" : "bg-primary/10 text-primary"}`}>
                          {claim.status || "pending"}
                        </Badge>
                      </div>
                      {claim.notes && <p className="text-xs text-muted-foreground">{claim.notes}</p>}
                      <p className="text-[10px] text-muted-foreground mt-1">{new Date(claim.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
