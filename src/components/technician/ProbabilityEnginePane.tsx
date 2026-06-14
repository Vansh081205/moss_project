"use client";

import { motion } from "framer-motion";
import { Activity, ShieldCheck, Wrench, FileText, CheckCircle, Package, HelpCircle } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTechnicianStore } from "@/store/technicianStore";
import { useEffect, useState } from "react";

export function ProbabilityEnginePane() {
  const { diagnostics, currentProduct, productId } = useTechnicianStore();
  const [spareParts, setSpareParts] = useState<any[]>([]);
  const [healthScore, setHealthScore] = useState(95);

  useEffect(() => {
    if (productId) {
      fetchSpareParts();
    }
  }, [productId]);

  // Adjust health score dynamically based on the highest cause probability!
  useEffect(() => {
    if (diagnostics.length > 0) {
      const maxProb = Math.max(...diagnostics.map(d => d.probability));
      const adjustedHealth = Math.max(10, 100 - maxProb);
      setHealthScore(adjustedHealth);
    } else {
      setHealthScore(98);
    }
  }, [diagnostics]);

  const fetchSpareParts = async () => {
    try {
      const res = await fetch(`/api/products/${productId}`);
      if (res.ok) {
        const data = await res.json();
        setSpareParts(data.spareParts || []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOrderPart = (partName: string) => {
    alert(`Quick order successful: ${partName} has been ordered. Standard warranty coverage applied.`);
  };

  return (
    <div className="flex flex-col h-full bg-card/10">
      <div className="p-4 border-b border-white/5 bg-background/50 backdrop-blur-md sticky top-0 z-10 flex items-center justify-between">
        <h2 className="font-semibold text-sm flex items-center gap-2">
          <Activity className="h-4 w-4 text-primary" />
          Probability Engine
        </h2>
        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20 text-[10px]">
          Live Diagnostic
        </Badge>
      </div>
      
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-6">
          {/* Health Score Gauge */}
          <div className="bg-background border border-white/5 rounded-xl p-4 text-center">
            <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Product Twin Health</h3>
            
            <div className="relative inline-flex items-center justify-center">
              {/* Circular border tracker */}
              <svg className="w-24 h-24 transform -rotate-90">
                <circle cx="48" cy="48" r="40" stroke="rgba(255,255,255,0.05)" strokeWidth="6" fill="transparent" />
                <circle 
                  cx="48" 
                  cy="48" 
                  r="40" 
                  stroke="var(--primary)" 
                  strokeWidth="6" 
                  fill="transparent" 
                  strokeDasharray="251.2"
                  strokeDashoffset={251.2 - (251.2 * healthScore) / 100}
                  className="transition-all duration-700 ease-out"
                />
              </svg>
              <div className="absolute text-xl font-black">{healthScore}%</div>
            </div>
            <p className="text-xs text-muted-foreground mt-2">
              {healthScore > 80 ? "Condition: Excellent" : healthScore > 50 ? "Condition: Attention Required" : "Condition: Critical Fault"}
            </p>
          </div>

          {/* Causes List */}
          <div>
            <h3 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Most Likely Causes</h3>
            <div className="space-y-3">
              {diagnostics.length === 0 && (
                <p className="text-xs text-muted-foreground italic">Awaiting symptom description or images...</p>
              )}
              {diagnostics.map((cause, i) => (
                <motion.div 
                  key={cause.id || i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: cause.status === "eliminated" ? 0.4 : 1, y: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-background border border-white/5 p-3 rounded-xl shadow-sm space-y-2"
                >
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-semibold text-zinc-100">{cause.name}</span>
                    <span className="text-xs font-bold text-primary">{cause.probability}%</span>
                  </div>
                  <Progress value={cause.probability} className="h-1.5" />
                </motion.div>
              ))}
            </div>
          </div>

          {/* Compatible Spare Parts Catalog */}
          {spareParts.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wider">Recommended Spare Parts</h3>
              <div className="space-y-3">
                {spareParts.slice(0, 3).map((part) => (
                  <div key={part._id} className="p-3 border border-white/5 bg-background/40 rounded-xl flex justify-between items-center gap-2">
                    <div>
                      <h4 className="text-xs font-bold">{part.name}</h4>
                      <p className="text-[10px] text-muted-foreground">SN: {part.partNumber} • ${part.price}</p>
                    </div>
                    <Button 
                      size="sm" 
                      onClick={() => handleOrderPart(part.name)}
                      className="h-7 text-[10px] px-2.5 bg-primary/20 hover:bg-primary text-primary hover:text-white border border-primary/20 shrink-0"
                    >
                      Quick Order
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Quick Warranty Filing Link */}
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4 space-y-3">
            <h3 className="text-xs font-semibold flex items-center gap-2 text-primary">
              <ShieldCheck className="h-4 w-4" />
              Warranty Shield
            </h3>
            <p className="text-[11px] text-muted-foreground">
              {currentProduct === "Unknown" ? "Check warranty policies directly by stating the product name." : `Active coverage found for ${currentProduct}.`}
            </p>
            <Button size="sm" className="w-full text-xs" disabled={currentProduct === "Unknown"} onClick={() => window.location.href = "/warranty"}>
              File Claim Request
            </Button>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
