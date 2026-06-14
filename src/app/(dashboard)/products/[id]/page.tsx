"use client";

import { use, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Droplets, Settings, FileText, PlayCircle, ShieldCheck, Download, Plus, ShoppingCart, RefreshCw } from "lucide-react";
import Link from "next/link";

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const id = use(params).id;

  const [productData, setProductData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedVideoTime, setSelectedVideoTime] = useState("0:00");
  const [activeVideoLabel, setActiveVideoLabel] = useState("Introduction");

  // Registration state
  const [serialNumber, setSerialNumber] = useState("");
  const [isRegistering, setIsRegistering] = useState(false);

  useEffect(() => {
    fetchProductDetails();
  }, [id]);

  const fetchProductDetails = async () => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/products/${id}`);
      if (res.ok) {
        const data = await res.json();
        setProductData(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!serialNumber) return;
    setIsRegistering(true);
    try {
      const res = await fetch("/api/user/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: id,
          serialNumber,
          purchaseDate: new Date().toISOString()
        })
      });
      if (res.ok) {
        alert(`Product successfully registered! Serial Number ${serialNumber} is now active on your profile.`);
        setSerialNumber("");
      } else {
        alert("Registration failed");
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsRegistering(false);
    }
  };

  const handleOrderPart = (partName: string) => {
    alert(`Order placed successfully for compatible part: ${partName}. It will be shipped to your address.`);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCw className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!productData || !productData.product) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Product twin template not found.
      </div>
    );
  }

  const { product, spareParts, warranty, recalls } = productData;

  // Static/Mock videos for context
  const supportVideos = [
    { title: "Replacing the water filter", length: "4:12", url: "#", timestamps: [{ time: "0:00", label: "Intro" }, { time: "1:15", label: "Unlatching filter cover" }, { time: "2:40", label: "Inserting filter cartridge" }, { time: "3:50", label: "Flushing line" }] },
    { title: "Cleaning condenser coils", length: "6:30", url: "#", timestamps: [{ time: "0:00", label: "Safety warnings" }, { time: "1:50", label: "Locating coils panel" }, { time: "3:25", label: "Vacuum cleaning" }, { time: "5:10", label: "Re-attaching cover" }] },
  ];

  return (
    <div className="p-6 lg:p-8 space-y-8 max-w-7xl mx-auto">
      {/* Product Header */}
      <div className="flex flex-col md:flex-row gap-6 items-start md:items-center bg-card/50 border border-white/10 rounded-3xl p-8 relative overflow-hidden shadow-lg backdrop-blur-sm">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
        <div className="h-24 w-24 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shrink-0 relative z-10">
          <Droplets className="h-12 w-12 animate-pulse" />
        </div>
        <div className="flex-1 relative z-10">
          <div className="flex items-center gap-3 mb-2">
            <Badge variant="outline" className="bg-background/50">{product.category}</Badge>
            <span className="text-sm text-muted-foreground">Model: {product.modelNumber}</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">{product.name}</h1>
          <p className="text-muted-foreground">Digital Twin Status: Active</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3 relative z-10 w-full md:w-auto">
          <div className="flex gap-2">
            <Input
              placeholder="Enter Serial Number"
              value={serialNumber}
              onChange={(e) => setSerialNumber(e.target.value)}
              className="bg-background/50 border-white/10 text-xs w-[160px] h-10"
            />
            <Button onClick={handleRegister} disabled={isRegistering} className="h-10 text-xs bg-primary hover:bg-primary/95 text-primary-foreground font-semibold">
              <Plus className="mr-1 h-4 w-4" /> Add
            </Button>
          </div>
          <Link href="/technician" className="w-full md:w-auto">
            <Button className="w-full h-10 text-xs"><Settings className="mr-2 h-4 w-4" /> Consult AI Technician</Button>
          </Link>
        </div>
      </div>

      {/* Tabs Content */}
      <Tabs defaultValue="overview" className="space-y-8">
        <TabsList className="bg-card/50 border border-white/5 p-1 rounded-xl h-auto flex flex-wrap justify-start">
          <TabsTrigger value="overview" className="rounded-lg px-6 py-2.5">Overview</TabsTrigger>
          <TabsTrigger value="specs" className="rounded-lg px-6 py-2.5">Specifications</TabsTrigger>
          <TabsTrigger value="docs" className="rounded-lg px-6 py-2.5">Documentation</TabsTrigger>
          <TabsTrigger value="videos" className="rounded-lg px-6 py-2.5">Support Videos</TabsTrigger>
          <TabsTrigger value="warranty" className="rounded-lg px-6 py-2.5">Warranty & Safety</TabsTrigger>
          <TabsTrigger value="parts" className="rounded-lg px-6 py-2.5">Compatible Parts</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6 outline-none">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-6">
              <Card className="bg-card/30 border-white/5">
                <CardHeader>
                  <CardTitle>About this product</CardTitle>
                </CardHeader>
                <CardContent className="text-muted-foreground leading-relaxed">
                  {product.description || "No description provided for this product twin."}
                </CardContent>
              </Card>
            </div>
            <div className="space-y-6">
              <Card className="bg-primary/5 border-primary/20">
                <CardHeader>
                  <CardTitle className="text-primary flex items-center gap-2"><Settings className="h-5 w-5" /> AI Twin Capabilities</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 text-sm text-muted-foreground">
                    <li className="flex items-center gap-2">✓ Automated filter tracking</li>
                    <li className="flex items-center gap-2">✓ Error code diagnosis</li>
                    <li className="flex items-center gap-2">✓ Step-by-step visual repair</li>
                    <li className="flex items-center gap-2">✓ Direct part ordering</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="docs" className="outline-none">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card className="bg-card/30 border-white/5 hover:bg-card/50 transition-colors">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">User Manual</h3>
                  <p className="text-xs text-muted-foreground mt-1">PDF • 4.2 MB</p>
                </div>
                <Button variant="ghost" size="icon" className="shrink-0"><Download className="h-4 w-4" /></Button>
              </CardContent>
            </Card>
            <Card className="bg-card/30 border-white/5 hover:bg-card/50 transition-colors">
              <CardContent className="p-6 flex items-start gap-4">
                <div className="h-10 w-10 rounded-lg bg-red-500/10 flex items-center justify-center text-red-500 shrink-0">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-medium truncate">Service & Repair Guide</h3>
                  <p className="text-xs text-muted-foreground mt-1">PDF • 12.8 MB</p>
                </div>
                <Button variant="ghost" size="icon" className="shrink-0"><Download className="h-4 w-4" /></Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Video Aware Assistance Tab */}
        <TabsContent value="videos" className="outline-none">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              <div className="aspect-video bg-black rounded-2xl relative overflow-hidden border border-white/10 flex flex-col justify-end p-4">
                <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/60">
                  <PlayCircle className="h-16 w-16 text-primary animate-pulse" />
                </div>
                <div className="relative z-10 bg-black/60 p-3 rounded-lg flex justify-between text-xs text-zinc-300">
                  <span>Currently Jumped to: {selectedVideoTime}</span>
                  <span>Section: {activeVideoLabel}</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-bold text-sm text-primary uppercase tracking-wider">Video-Aware Timestamp Assistance</h3>
              <div className="space-y-3">
                {supportVideos.map((video, idx) => (
                  <Card key={idx} className="bg-card/30 border-white/5">
                    <CardHeader className="p-4">
                      <CardTitle className="text-sm font-semibold">{video.title}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0 space-y-2">
                      {video.timestamps.map((ts, i) => (
                        <Button
                          key={i}
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedVideoTime(ts.time);
                            setActiveVideoLabel(ts.label);
                          }}
                          className="w-full justify-between text-xs hover:bg-primary/10 hover:text-primary"
                        >
                          <span>{ts.label}</span>
                          <Badge variant="secondary" className="text-[10px]">{ts.time}</Badge>
                        </Button>
                      ))}
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>

        {/* Warranty & Safety */}
        <TabsContent value="warranty" className="outline-none">
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="bg-card/30 border-white/5 h-fit">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-green-400" /> Warranty Policy Coverage</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between border-b border-white/10 pb-4">
                  <span className="text-muted-foreground">Standard Factory Period</span>
                  <span className="font-medium">{warranty?.durationMonths || 12} Months</span>
                </div>
                <div className="flex justify-between pb-2">
                  <span className="text-muted-foreground">Details</span>
                  <span className="font-medium text-xs max-w-[200px] text-right">{warranty?.coverageDetails || "Manufacturer warranty covers primary functional faults and parts replacement."}</span>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-card/30 border-red-500/20 bg-red-500/5 h-fit text-red-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-400">
                  <ShieldCheck className="h-5 w-5" /> Safety & Recalls Center
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {recalls.map((r: any) => (
                  <div key={r._id} className="p-3 border border-red-500/20 bg-red-950/20 rounded-lg">
                    <h4 className="font-bold text-sm text-red-300">{r.title}</h4>
                    <p className="text-xs text-red-400/90 mt-1">{r.description}</p>
                  </div>
                ))}
                {recalls.length === 0 && (
                  <div className="text-xs text-muted-foreground">
                    No active safety alerts or recalls recorded for this product model.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Specifications */}
        <TabsContent value="specs" className="outline-none">
          <Card className="bg-card/30 border-white/5">
            <CardContent className="p-6">
              <div className="grid grid-cols-2 gap-4 max-w-md text-sm">
                <div className="text-muted-foreground border-b border-white/5 pb-2">Category</div>
                <div className="font-medium border-b border-white/5 pb-2">{product.category}</div>

                <div className="text-muted-foreground border-b border-white/5 pb-2">Model Number</div>
                <div className="font-medium border-b border-white/5 pb-2">{product.modelNumber}</div>

                {product.specifications && Object.entries(product.specifications).map(([k, v]: any) => (
                  <div key={k} className="contents">
                    <div className="text-muted-foreground border-b border-white/5 pb-2 capitalize">{k}</div>
                    <div className="font-medium border-b border-white/5 pb-2">{v}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Spare Parts */}
        <TabsContent value="parts" className="outline-none">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {spareParts.map((part: any) => (
              <Card key={part._id} className="bg-card/30 border-white/5 flex flex-col justify-between">
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <Badge variant={part.availability === "in_stock" ? "outline" : "secondary"}>
                      {part.availability === "in_stock" ? "In Stock" : "Out of Stock"}
                    </Badge>
                    <span className="text-sm font-semibold">${part.price}</span>
                  </div>
                  <CardTitle className="mt-2 text-base">{part.name}</CardTitle>
                  <CardDescription>Part Number: {part.partNumber}</CardDescription>
                </CardHeader>
                <CardFooter className="pt-4 border-t border-white/5 flex justify-end">
                  <Button
                    size="sm"
                    onClick={() => handleOrderPart(part.name)}
                    disabled={part.availability !== "in_stock"}
                  >
                    <ShoppingCart className="h-4 w-4 mr-2" /> Buy Part
                  </Button>
                </CardFooter>
              </Card>
            ))}
            {spareParts.length === 0 && (
              <div className="text-center py-10 text-muted-foreground col-span-full">
                No replacement parts catalog uploaded yet.
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
