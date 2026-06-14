"use client";

import { motion } from "framer-motion";
import { 
  Building2, PackagePlus, Upload, FileText, Activity, AlertTriangle, 
  Settings, Check, X, ShieldAlert, BarChart3, TrendingUp, Users, Calendar 
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid } from "recharts";
import Link from "next/link";
import { useEffect, useState } from "react";

const analyticsData = [
  { name: "Week 1", issues: 40, compliance: 85 },
  { name: "Week 2", issues: 35, compliance: 87 },
  { name: "Week 3", issues: 50, compliance: 90 },
  { name: "Week 4", issues: 20, compliance: 94 },
];

const issueTrendData = [
  { name: "Scooter Battery", count: 18 },
  { name: "Scooter Horn", count: 12 },
  { name: "Refrigerator Ice Maker", count: 25 },
  { name: "Refrigerator Seal", count: 8 },
];

export default function CompanyDashboardPage() {
  const [stats, setStats] = useState({ productCount: 0, documentationCount: 0, healthScore: 100 });
  const [products, setProducts] = useState<any[]>([]);
  const [recalls, setRecalls] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("overview");

  // Recall form states
  const [selectedProduct, setSelectedProduct] = useState("");
  const [recallTitle, setRecallTitle] = useState("");
  const [recallDesc, setRecallDesc] = useState("");
  const [recallSeverity, setRecallSeverity] = useState("medium");
  const [isSubmittingRecall, setIsSubmittingRecall] = useState(false);

  // Auto maintenance state
  const [selectedExtractProduct, setSelectedExtractProduct] = useState("");
  const [extractedTasks, setExtractedTasks] = useState<any[]>([]);
  const [isExtracting, setIsExtracting] = useState(false);

  useEffect(() => {
    fetchStats();
    fetchProducts();
    fetchRecalls();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/company/stats");
      if (res.ok) {
        const data = await res.json();
        setStats(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchProducts = async () => {
    try {
      const res = await fetch("/api/company/products");
      if (res.ok) {
        const data = await res.json();
        setProducts(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const fetchRecalls = async () => {
    try {
      const res = await fetch("/api/company/recalls");
      if (res.ok) {
        const data = await res.json();
        setRecalls(data);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateRecall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct || !recallTitle || !recallDesc) return;
    setIsSubmittingRecall(true);

    try {
      const res = await fetch("/api/company/recalls", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedProduct,
          title: recallTitle,
          description: recallDesc,
          severity: recallSeverity
        })
      });

      if (res.ok) {
        alert("Safety recall published and notification alerts dispatched to product owners!");
        setRecallTitle("");
        setRecallDesc("");
        fetchRecalls();
      } else {
        alert("Failed to issue safety recall");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSubmittingRecall(false);
    }
  };

  const handleExtractMaintenance = async () => {
    if (!selectedExtractProduct) return;
    setIsExtracting(true);

    try {
      const res = await fetch("/api/company/maintenance-templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedExtractProduct,
          manualText: "Sample technical user manual text"
        })
      });

      if (res.ok) {
        const data = await res.json();
        setExtractedTasks(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsExtracting(false);
    }
  };

  const handleApproveTask = async (taskId: string, status: "approved" | "rejected") => {
    try {
      const res = await fetch("/api/company/maintenance-templates", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: selectedExtractProduct,
          taskId,
          status
        })
      });

      if (res.ok) {
        setExtractedTasks(prev => prev.map(t => t.id === taskId ? { ...t, status } : t));
        if (status === "approved") {
          alert("Maintenance interval approved and pushed to all active product twins!");
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4"
      >
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manufacturer Portal</h1>
          <p className="text-muted-foreground mt-1">Configure your product twins, maintenance rules, recalls, and view analytics.</p>
        </div>
        <div className="flex gap-3">
          <Link href="/company-dashboard/add-product">
            <Button className="bg-primary hover:bg-primary/95 text-primary-foreground font-medium">
              <PackagePlus className="mr-2 h-4 w-4" />
              Add Product Twin
            </Button>
          </Link>
        </div>
      </motion.div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-card/50 backdrop-blur-sm border-white/10 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Building2 className="h-4 w-4 text-primary" /> Active Product Models
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.productCount}</div>
            <p className="text-xs text-muted-foreground mt-1">Registered in catalog</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur-sm border-white/10 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <FileText className="h-4 w-4 text-blue-400" /> Active Recalls
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{recalls.length}</div>
            <p className="text-xs text-muted-foreground mt-1">Safety campaigns issued</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 backdrop-blur-sm border-white/10 shadow-lg">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Activity className="h-4 w-4 text-green-400" /> System Twin Readiness
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.healthScore}%</div>
            <p className="text-xs text-muted-foreground mt-1">RAG knowledge vector indexing</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-card/50 border border-white/10 p-1 rounded-xl">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="twins">Digital Product Twins</TabsTrigger>
          <TabsTrigger value="recalls">Safety Recalls</TabsTrigger>
          <TabsTrigger value="maintenance">Maintenance AI Extractor</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card className="bg-card/50 border-white/10">
            <CardHeader>
              <CardTitle>Getting Started Checklist</CardTitle>
              <CardDescription>Actions to register and customize your AI Technicians.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">1</div>
                <div>
                  <h4 className="font-semibold text-base">Add a Product Model</h4>
                  <p className="text-muted-foreground text-sm">Register models to enable customer Twin serial numbering.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="h-8 w-8 rounded-full bg-blue-400/20 flex items-center justify-center text-blue-400 font-bold">2</div>
                <div>
                  <h4 className="font-semibold text-base">Auto Extract Maintenance Tasks</h4>
                  <p className="text-muted-foreground text-sm">Provide manuals to generate recurring checklist intervals.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="h-8 w-8 rounded-full bg-green-400/20 flex items-center justify-center text-green-400 font-bold">3</div>
                <div>
                  <h4 className="font-semibold text-base">Test technician response</h4>
                  <p className="text-muted-foreground text-sm">Go to AI Technician to chat and test real manual search citations.</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Digital Twins Tab */}
        <TabsContent value="twins" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {products.map((p) => (
              <Card key={p._id} className="bg-card/30 border-white/5 shadow-md flex flex-col justify-between">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <Badge variant="secondary">{p.category}</Badge>
                    <Badge variant="outline">Twin Active</Badge>
                  </div>
                  <CardTitle className="mt-2 text-lg">{p.name}</CardTitle>
                  <CardDescription>Model: {p.modelNumber}</CardDescription>
                </CardHeader>
                <CardContent className="text-sm text-muted-foreground">
                  {p.description || "Digital twin template loaded. Standard technician instructions applied."}
                </CardContent>
                <CardFooter className="border-t border-white/5 pt-4 flex gap-2">
                  <Button variant="outline" size="sm" className="w-full" onClick={() => {
                    setSelectedExtractProduct(p._id);
                    setActiveTab("maintenance");
                  }}>
                    Setup Tasks
                  </Button>
                  <Link href={`/products/${p._id}`} className="w-full">
                    <Button variant="secondary" size="sm" className="w-full">
                      View details
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))}
            {products.length === 0 && (
              <div className="col-span-full text-center py-12 text-muted-foreground">
                No active twins created yet. Click "Add Product Twin" above.
              </div>
            )}
          </div>
        </TabsContent>

        {/* Safety Recalls Tab */}
        <TabsContent value="recalls" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <Card className="lg:col-span-1 bg-card/50 border-white/10 shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  Issue Safety Recall
                </CardTitle>
                <CardDescription>Warn product owners and issue diagnostic instructions.</CardDescription>
              </CardHeader>
              <form onSubmit={handleCreateRecall}>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label>Target Product Model</Label>
                    <Select value={selectedProduct} onValueChange={(val) => setSelectedProduct(val || "")}>
                      <SelectTrigger className="bg-background/50 border-white/10">
                        <SelectValue placeholder="Select Product" />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map(p => (
                          <SelectItem key={p._id} value={p._id}>{p.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Recall Title</Label>
                    <Input 
                      placeholder="e.g. Battery overheat notice" 
                      value={recallTitle}
                      onChange={(e) => setRecallTitle(e.target.value)}
                      className="bg-background/50 border-white/10"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Severity</Label>
                    <Select value={recallSeverity} onValueChange={(val) => setRecallSeverity(val || "medium")}>
                      <SelectTrigger className="bg-background/50 border-white/10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low Severity</SelectItem>
                        <SelectItem value="medium">Medium Severity</SelectItem>
                        <SelectItem value="high">High Severity</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Instructions & Description</Label>
                    <Textarea 
                      placeholder="Provide steps for users to safely check or repair their device..." 
                      value={recallDesc}
                      onChange={(e) => setRecallDesc(e.target.value)}
                      className="bg-background/50 border-white/10 min-h-[100px]"
                      required
                    />
                  </div>
                </CardContent>
                <CardFooter>
                  <Button type="submit" className="w-full bg-red-600 hover:bg-red-700 text-white" disabled={isSubmittingRecall}>
                    {isSubmittingRecall ? "Publishing..." : "Issue Campaign Recall"}
                  </Button>
                </CardFooter>
              </form>
            </Card>

            <Card className="lg:col-span-2 bg-card/50 border-white/10 shadow-lg">
              <CardHeader>
                <CardTitle>Active Safety Alerts</CardTitle>
                <CardDescription>Recall campaigns dispatched to users.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {recalls.map((r) => (
                  <div key={r._id} className="border border-white/10 rounded-xl p-4 bg-background/30 flex justify-between items-start gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <Badge className={r.severity === "high" ? "bg-red-500/10 text-red-500 border-red-500/20" : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"}>
                          {r.severity.toUpperCase()}
                        </Badge>
                        <span className="font-semibold text-sm">{r.productId?.name}</span>
                      </div>
                      <h4 className="font-bold text-base mt-1">{r.title}</h4>
                      <p className="text-muted-foreground text-sm mt-1">{r.description}</p>
                    </div>
                  </div>
                ))}
                {recalls.length === 0 && (
                  <div className="text-center py-10 text-muted-foreground">
                    No safety recalls published.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Maintenance Extractor Tab */}
        <TabsContent value="maintenance" className="space-y-6">
          <Card className="bg-card/50 border-white/10 shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5 text-blue-400 animate-spin" />
                AI Maintenance Copilot Template Extractor
              </CardTitle>
              <CardDescription>Parse manual requirements automatically and publish recurring schedules to customer owned product twins.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex flex-col sm:flex-row gap-4 items-end max-w-xl">
                <div className="flex-1 space-y-2">
                  <Label>Target Product</Label>
                  <Select value={selectedExtractProduct} onValueChange={(val) => setSelectedExtractProduct(val || "")}>
                    <SelectTrigger className="bg-background/50 border-white/10">
                      <SelectValue placeholder="Select Product" />
                    </SelectTrigger>
                    <SelectContent>
                      {products.map(p => (
                        <SelectItem key={p._id} value={p._id}>{p.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleExtractMaintenance} disabled={!selectedExtractProduct || isExtracting}>
                  {isExtracting ? "Extracting..." : "Scan & Extract intervals"}
                </Button>
              </div>

              {extractedTasks.length > 0 && (
                <div className="pt-6 border-t border-white/5 space-y-4">
                  <h3 className="text-base font-bold text-primary">AI Extracted Templates (Review Required)</h3>
                  <div className="space-y-3">
                    {extractedTasks.map((task) => (
                      <div key={task.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 border border-white/10 rounded-xl bg-background/20 gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold">{task.taskName}</h4>
                            <Badge variant="outline">Every {task.intervalMonths} Months</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{task.description}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                          {task.status === "pending" ? (
                            <>
                              <Button size="sm" variant="outline" className="border-green-500/20 text-green-400 hover:bg-green-500/10" onClick={() => handleApproveTask(task.id, "approved")}>
                                <Check className="h-4 w-4 mr-1" /> Approve
                              </Button>
                              <Button size="sm" variant="outline" className="border-red-500/20 text-red-400 hover:bg-red-500/10" onClick={() => handleApproveTask(task.id, "rejected")}>
                                <X className="h-4 w-4 mr-1" /> Reject
                              </Button>
                            </>
                          ) : (
                            <Badge className={task.status === "approved" ? "bg-green-500/20 text-green-400" : "bg-red-500/20 text-red-400"}>
                              {task.status.toUpperCase()}
                            </Badge>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-card/50 border-white/10 p-6 shadow-md">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base">Support issues reported over time</CardTitle>
              </CardHeader>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analyticsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} />
                    <YAxis stroke="#888888" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: "#000", border: "1px solid #333" }} />
                    <Line type="monotone" dataKey="issues" stroke="var(--primary)" strokeWidth={2} activeDot={{ r: 8 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="bg-card/50 border-white/10 p-6 shadow-md">
              <CardHeader className="p-0 pb-4">
                <CardTitle className="text-base">Top reported product twin failures</CardTitle>
              </CardHeader>
              <div className="h-[250px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={issueTrendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#2a2a2a" />
                    <XAxis dataKey="name" stroke="#888888" fontSize={12} />
                    <YAxis stroke="#888888" fontSize={12} />
                    <Tooltip contentStyle={{ backgroundColor: "#000", border: "1px solid #333" }} />
                    <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
