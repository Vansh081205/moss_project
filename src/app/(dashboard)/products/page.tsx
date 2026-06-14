"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Search, Filter, Cpu, Zap, Droplets, Smartphone, Package, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";

export default function ProductsMarketplace() {
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await fetch("/api/products");
        if (res.ok) {
          const data = await res.json();
          setProducts(data);
        }
      } catch (err) {
        console.error("Failed to fetch products");
      } finally {
        setIsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  const handleRegisterProduct = async (productId: string) => {
    try {
      // Mocking a random serial number for the MVP
      const serialNumber = `SN-${Math.floor(Math.random() * 1000000)}`;
      const res = await fetch("/api/user/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, serialNumber }),
      });

      if (res.ok) {
        alert("Product successfully registered to your account!");
        router.push("/dashboard");
        router.refresh();
      } else {
        const data = await res.json();
        alert(data.message || "Failed to register product");
      }
    } catch (err) {
      alert("An error occurred during registration");
    }
  };

  const getCategoryIcon = (category: string) => {
    const c = category?.toLowerCase() || "";
    if (c.includes("appliance")) return Droplets;
    if (c.includes("mobility") || c.includes("vehicle")) return Zap;
    if (c.includes("computer") || c.includes("tech")) return Cpu;
    if (c.includes("security") || c.includes("phone")) return Smartphone;
    return Package;
  };

  return (
    <div className="p-6 lg:p-8 space-y-8">
      <div className="flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Product Marketplace</h1>
          <p className="text-muted-foreground mt-2">
            Browse supported products or add your owned devices to the ecosystem.
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline"><Filter className="mr-2 h-4 w-4" /> Filter</Button>
        </div>
      </div>

      <div className="relative max-w-2xl">
        <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
        <Input
          placeholder="Search for a brand or product model..."
          className="pl-10 h-12 bg-background/50 border-white/10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {isLoading ? (
        <div className="text-center py-20 text-muted-foreground">Loading products...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.filter(p => p.name.toLowerCase().includes(search.toLowerCase()) || p.category.toLowerCase().includes(search.toLowerCase())).map((product, idx) => {
            const Icon = getCategoryIcon(product.category);
            return (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="group relative bg-card/50 border border-white/10 rounded-2xl p-6 hover:bg-card/80 transition-colors h-full flex flex-col"
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                    <Icon className="h-6 w-6" />
                  </div>
                  <Badge variant="outline" className="bg-background/50">{product.category}</Badge>
                </div>
                <h3 className="font-semibold text-lg mb-1">{product.name}</h3>
                <p className="text-sm text-muted-foreground mb-1">{product.companyId?.name || "Manufacturer"}</p>
                <p className="text-xs text-muted-foreground mb-4 opacity-70">Model: {product.modelNumber}</p>

                <div className="mt-auto pt-4 border-t border-white/5 flex flex-col gap-2">
                  <Button
                    className="w-full"
                    variant="default"
                    onClick={() => handleRegisterProduct(product._id)}
                  >
                    <Plus className="mr-2 h-4 w-4" /> Register Product
                  </Button>
                </div>
              </motion.div>
            );
          })}
          {products.length === 0 && (
            <div className="col-span-full text-center py-20 text-muted-foreground">
              No products available in the marketplace yet.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
