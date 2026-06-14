"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ShoppingCart, ExternalLink, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Image from "next/image";

export default function SparePartsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [selected, setSelected] = useState("");
  const [parts, setParts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/user/products").then(r => r.json()).then((data: any[]) => {
      const ps = data.map(d => d.productId).filter(Boolean);
      setProducts(ps);
      if (ps[0]) setSelected(ps[0]._id);
    });
  }, []);

  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    fetch(`/api/products/${selected}`).then(r => r.json()).then(data => {
      setParts(data.spareParts || []);
    }).finally(() => setLoading(false));
  }, [selected]);

  return (
    <div className="p-6 md:p-10 max-w-6xl mx-auto space-y-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <ShoppingCart className="h-8 w-8 text-primary" />Spare Parts
          </h1>
          <p className="text-muted-foreground mt-1">Official compatible parts linked to manufacturer catalogs.</p>
        </div>
        <select value={selected} onChange={e => setSelected(e.target.value)}
          className="bg-card border border-white/10 rounded-lg px-3 py-2 text-sm text-foreground focus:outline-none focus:border-primary">
          {products.map(p => <option key={p._id} value={p._id}>{p.name}</option>)}
        </select>
      </motion.div>

      {loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
      ) : parts.length === 0 ? (
        <Card className="bg-card/50 border-white/5">
          <CardContent className="py-20 text-center">
            <ShoppingCart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground">No spare parts listed for this product yet.</p>
            <p className="text-xs text-muted-foreground mt-1">The manufacturer will add parts after AI knowledge extraction.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {parts.map((part: any, i: number) => (
            <motion.div key={part._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <Card className="bg-card/50 border-white/5 hover:border-primary/20 transition-colors flex flex-col">
                {part.imageUrl ? (
                  <div className="h-40 rounded-t-xl overflow-hidden bg-background/40">
                    <img src={part.imageUrl} alt={part.name} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="h-40 rounded-t-xl bg-gradient-to-br from-primary/10 to-transparent flex items-center justify-center">
                    <ShoppingCart className="h-10 w-10 text-primary/30" />
                  </div>
                )}
                <CardContent className="p-5 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <p className="font-semibold text-sm">{part.name}</p>
                      <p className="text-[11px] text-muted-foreground">Part #{part.partNumber}</p>
                    </div>
                    {part.price ? (
                      <span className="text-primary font-bold text-sm shrink-0">${part.price}</span>
                    ) : (
                      <Badge className="bg-white/5 text-muted-foreground border-0 text-[10px]">Contact manufacturer</Badge>
                    )}
                  </div>
                  {part.category && <Badge className="bg-primary/10 text-primary border-0 text-[10px] self-start mb-2">{part.category}</Badge>}
                  {part.description && <p className="text-xs text-muted-foreground mb-3 flex-1">{part.description}</p>}
                  <div className="flex items-center justify-between mt-auto">
                    <div className="flex items-center gap-1.5">
                      {part.availability !== false ? (
                        <><CheckCircle className="h-3.5 w-3.5 text-green-400" /><span className="text-xs text-green-400">In Stock</span></>
                      ) : (
                        <><XCircle className="h-3.5 w-3.5 text-red-400" /><span className="text-xs text-red-400">Out of Stock</span></>
                      )}
                    </div>
                    {part.purchaseUrl ? (
                      <a href={part.purchaseUrl} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="text-xs h-7 gap-1"><ExternalLink className="h-3 w-3" />Buy Now</Button>
                      </a>
                    ) : (
                      <Button size="sm" variant="outline" className="text-xs h-7 border-white/10">Request</Button>
                    )}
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
