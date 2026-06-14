"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { motion } from "framer-motion";
import { Package, Activity, Wrench, ShieldAlert, ArrowRight, AlertTriangle, AlertCircle, RefreshCw } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";

const healthData = [
  { name: "Jan", score: 85 },
  { name: "Feb", score: 88 },
  { name: "Mar", score: 87 },
  { name: "Apr", score: 92 },
  { name: "May", score: 90 },
  { name: "Jun", score: 95 },
];

export default function DashboardPage() {
  const [ownedProducts, setOwnedProducts] = useState<any[]>([]);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [stats, setStats] = useState({
    productsOwned: 0,
    avgHealth: 100,
    upcomingMaintenance: 0,
    warrantyAlerts: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setIsLoading(true);
      // Fetch user owned products
      const pRes = await fetch("/api/user/products");
      let products: any[] = [];
      if (pRes.ok) {
        products = await pRes.json();
        setOwnedProducts(products);
      }

      // Fetch user recall notifications
      const nRes = await fetch("/api/user/notifications");
      let notifs: any[] = [];
      if (nRes.ok) {
        notifs = await nRes.json();
        setNotifications(notifs);
      }

      // Fetch maintenance tasks to calculate count
      const mRes = await fetch("/api/user/maintenance");
      let pendingMaintenanceCount = 0;
      if (mRes.ok) {
        const tasks = await mRes.json();
        pendingMaintenanceCount = tasks.filter((t: any) => t.status === "pending").length;
      }

      // Calculate stats
      const totalHealth = products.reduce((acc, p) => acc + (p.healthScore || 100), 0);
      const avgHealth = products.length > 0 ? Math.round(totalHealth / products.length) : 100;

      setStats({
        productsOwned: products.length,
        avgHealth,
        upcomingMaintenance: pendingMaintenanceCount,
        warrantyAlerts: notifs.filter(n => n.title.includes("RECALL")).length
      });

    } catch (err) {
      console.error("Failed to load dashboard data", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleDismissNotification = async (notificationId: string) => {
    try {
      const res = await fetch("/api/user/notifications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notificationId })
      });
      if (res.ok) {
        setNotifications(prev => prev.filter(n => n._id !== notificationId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Real-time status of your product fleet and AI digital twins.
          </p>
        </div>
        <Button variant="outline" size="icon" onClick={fetchDashboardData} disabled={isLoading}>
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </Button>
      </div>

      {/* Safety Recall Warnings Banner */}
      {notifications.filter(n => !n.read).map((n) => (
        <motion.div
          key={n._id}
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border border-red-500/20 bg-red-500/10 rounded-xl gap-4 text-red-200"
        >
          <div className="flex gap-3">
            <AlertTriangle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-sm">{n.title}</span>
              <p className="text-xs text-red-300/95 mt-0.5">{n.message}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Link href="/technician">
              <Button size="sm" className="bg-red-600 hover:bg-red-700 text-white text-xs h-8">
                Diagnose Now
              </Button>
            </Link>
            <Button size="sm" variant="ghost" className="text-xs h-8 text-red-300 hover:text-red-100" onClick={() => handleDismissNotification(n._id)}>
              Dismiss
            </Button>
          </div>
        </motion.div>
      ))}

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-card/50 border-white/10 backdrop-blur-sm shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Registered Fleet</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.productsOwned}</div>
            <p className="text-xs text-muted-foreground mt-1">Active digital twins</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-white/10 backdrop-blur-sm shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Fleet Health Score</CardTitle>
            <Activity className="h-4 w-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-primary">{stats.avgHealth}/100</div>
            <p className="text-xs text-muted-foreground mt-1">Weighted average condition</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-white/10 backdrop-blur-sm shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Maintenance</CardTitle>
            <Wrench className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.upcomingMaintenance}</div>
            <p className="text-xs text-muted-foreground mt-1">Tasks needing scheduling</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-white/10 backdrop-blur-sm shadow-md">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Recall Warnings</CardTitle>
            <ShieldAlert className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-400">{stats.warrantyAlerts}</div>
            <p className="text-xs text-muted-foreground mt-1">Urgent manufacturer notifications</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-7">
        {/* Chart Card */}
        <Card className="col-span-1 lg:col-span-4 bg-card/50 border-white/10 backdrop-blur-sm shadow-md">
          <CardHeader>
            <CardTitle>Fleet Health Trend</CardTitle>
            <CardDescription>Visual tracker of your combined twin score over the last 6 months</CardDescription>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={healthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="name" stroke="#888888" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis stroke="#888888" fontSize={11} tickLine={false} axisLine={false} domain={[60, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: "rgba(0, 0, 0, 0.9)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: "8px" }}
                  itemStyle={{ color: "#fff" }}
                />
                <Area type="monotone" dataKey="score" stroke="var(--primary)" fillOpacity={1} fill="url(#colorScore)" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Owned Twins List */}
        <Card className="col-span-1 lg:col-span-3 bg-card/50 border-white/10 backdrop-blur-sm shadow-md flex flex-col justify-between">
          <CardHeader>
            <CardTitle>My Active Twins</CardTitle>
            <CardDescription>Hardware twins currently monitored by AI</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 flex-1 overflow-y-auto max-h-[260px]">
            {ownedProducts.map((op) => (
              <div key={op._id} className="flex items-center justify-between p-3 border border-white/5 bg-background/30 rounded-xl">
                <div>
                  <h4 className="font-semibold text-sm">{op.productId?.name}</h4>
                  <span className="text-xs text-muted-foreground">SN: {op.serialNumber}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className={op.healthScore > 80 ? "text-green-400 border-green-400/20 bg-green-400/5" : "text-yellow-400 border-yellow-400/20 bg-yellow-400/5"}>
                    {op.healthScore || 100}% Health
                  </Badge>
                  <Link href={`/products/${op.productId?._id}`}>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
            {ownedProducts.length === 0 && (
              <div className="text-center py-8 text-muted-foreground text-sm">
                No registered products found. Browse the Marketplace to register a device.
              </div>
            )}
          </CardContent>
          <CardFooter className="border-t border-white/5 pt-4">
            <Link href="/products" className="w-full">
              <Button variant="secondary" className="w-full">
                Browse Global Catalog
              </Button>
            </Link>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
