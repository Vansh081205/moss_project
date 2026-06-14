"use client";

import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft, ArrowRight, Check, PackagePlus, UploadCloud,
  Link2, FileText, PlayCircle as YoutubeIcon, Image as ImageIcon, Cpu,
  Loader2, CheckCircle, Eye, Globe, Trash2, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useRouter } from "next/navigation";
import Link from "next/link";

const STEPS = ["Product Info", "Knowledge Upload", "AI Review & Approve", "Publish"];
const RESOURCE_TYPES = [
  { value: "manual",               label: "User Manual",            icon: FileText,    accept: ".pdf" },
  { value: "service_manual",       label: "Service Manual",         icon: FileText,    accept: ".pdf" },
  { value: "installation_guide",   label: "Installation Guide",     icon: FileText,    accept: ".pdf" },
  { value: "troubleshooting_guide",label: "Troubleshooting Guide",  icon: FileText,    accept: ".pdf" },
  { value: "maintenance_doc",      label: "Maintenance Document",   icon: FileText,    accept: ".pdf" },
  { value: "image",                label: "Product Image",          icon: ImageIcon,   accept: "image/*" },
  { value: "diagram",              label: "Diagram",                icon: ImageIcon,   accept: "image/*,.pdf" },
  { value: "youtube",              label: "YouTube Link",           icon: YoutubeIcon,   accept: null },
  { value: "url",                  label: "Documentation URL",      icon: Globe,       accept: null },
];

export default function AddProductWizard() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [saving, setSaving] = useState(false);

  // Step 1
  const [productId, setProductId] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: "", modelNumber: "", category: "", description: "",
    warranty: "12", releaseDate: "",
  });

  // Step 2
  const [resources, setResources] = useState<{ id: string; type: string; url: string; title: string; uploading?: boolean }[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [urlType, setUrlType] = useState("url");
  const [urlTitle, setUrlTitle] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [fileType, setFileType] = useState("manual");

  // Step 3
  const [extraction, setExtraction] = useState<any>(null);
  const [processing, setProcessing] = useState(false);
  const [approving, setApproving] = useState(false);
  const [approved, setApproved] = useState(false);

  // Step 4
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);

  // ── Step 1: Create Product ─────────────────────────────────────────────────
  const handleCreateProduct = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name, modelNumber: form.modelNumber,
          category: form.category, description: form.description,
          warrantyMonths: form.warranty, releaseDate: form.releaseDate,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      setProductId(data._id);
      setStep(1);
    } catch (err: any) {
      alert(err.message || "Failed to create product");
    } finally { setSaving(false); }
  };

  // ── Step 2: Upload Files ───────────────────────────────────────────────────
  const uploadFile = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    const tmpId = Math.random().toString(36).slice(2);
    setResources(r => [...r, { id: tmpId, type: fileType, url: "", title: file.name, uploading: true }]);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      // Register resource on server
      await fetch(`/api/company/products/${productId}/resources`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: file.name, type: fileType, url: data.url, fileType: file.type }),
      });
      setResources(r => r.map(x => x.id === tmpId ? { ...x, url: data.url, uploading: false } : x));
    } catch (err: any) {
      alert("Upload failed: " + err.message);
      setResources(r => r.filter(x => x.id !== tmpId));
    }
  };

  const addUrl = async () => {
    if (!urlInput) return;
    await fetch(`/api/company/products/${productId}/resources`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: urlTitle || urlInput, type: urlType, url: urlInput, fileType: "url" }),
    });
    setResources(r => [...r, { id: Date.now().toString(), type: urlType, url: urlInput, title: urlTitle || urlInput }]);
    setUrlInput(""); setUrlTitle("");
  };

  const removeResource = (id: string) => setResources(r => r.filter(x => x.id !== id));

  // ── Step 3: Process + Review ───────────────────────────────────────────────
  const runExtraction = async () => {
    setProcessing(true);
    try {
      const res = await fetch(`/api/company/products/${productId}/process`, { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message);
      const extRes = await fetch(`/api/company/products/${productId}/extractions`);
      const ext = await extRes.json();
      setExtraction(ext);
    } catch (err: any) {
      alert("Processing failed: " + err.message);
    } finally { setProcessing(false); }
  };

  const approveExtraction = async () => {
    setApproving(true);
    try {
      const res = await fetch(`/api/company/products/${productId}/approve`, { method: "PATCH" });
      if (!res.ok) throw new Error("Approval failed");
      setApproved(true);
    } finally { setApproving(false); }
  };

  // ── Step 4: Publish ────────────────────────────────────────────────────────
  const publishProduct = async () => {
    setPublishing(true);
    try {
      await fetch(`/api/company/products/${productId}/publish`, { method: "PATCH" });
      setPublished(true);
    } finally { setPublishing(false); }
  };

  // ── Render ─────────────────────────────────────────────────────────────────
  return (
    <div className="p-6 md:p-10 max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-4">
        <Link href="/company-dashboard">
          <Button variant="ghost" size="icon" className="rounded-full"><ArrowLeft className="h-5 w-5" /></Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Add Product Twin</h1>
          <p className="text-muted-foreground mt-1">Create your product's digital twin in 4 steps.</p>
        </div>
      </motion.div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-xs font-bold border-2 transition-all ${i < step ? "bg-amber-500 border-amber-500 text-white" : i === step ? "border-amber-500 text-amber-400" : "border-white/20 text-muted-foreground"}`}>
              {i < step ? <Check className="h-4 w-4" /> : i + 1}
            </div>
            <span className={`text-xs font-medium hidden sm:block ${i === step ? "text-amber-400" : "text-muted-foreground"}`}>{s}</span>
            {i < STEPS.length - 1 && <div className={`flex-1 h-px ${i < step ? "bg-amber-500" : "bg-white/10"}`} />}
          </div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {/* ── STEP 0: Product Info ── */}
        {step === 0 && (
          <motion.div key="step0" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
            <Card className="bg-card/50 border-white/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><PackagePlus className="h-5 w-5 text-amber-400" /> Product Information</CardTitle>
                <CardDescription>Core details for your product's digital twin.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {[
                    { id: "name", label: "Product Name", placeholder: "e.g. Powerwall 3" },
                    { id: "modelNumber", label: "Model Number", placeholder: "e.g. PW3-100" },
                    { id: "category", label: "Category", placeholder: "e.g. Energy Storage" },
                    { id: "releaseDate", label: "Release Date", placeholder: "", type: "date" },
                  ].map(f => (
                    <div key={f.id} className="space-y-2">
                      <Label htmlFor={f.id}>{f.label}</Label>
                      <Input id={f.id} type={f.type || "text"} placeholder={f.placeholder} value={(form as any)[f.id]} onChange={e => setForm(x => ({ ...x, [f.id]: e.target.value }))} className="bg-background/50" required />
                    </div>
                  ))}
                  <div className="space-y-2">
                    <Label htmlFor="warranty">Warranty Duration (Months)</Label>
                    <Input id="warranty" type="number" placeholder="12" value={form.warranty} onChange={e => setForm(x => ({ ...x, warranty: e.target.value }))} className="bg-background/50" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Product Description</Label>
                  <Textarea id="description" placeholder="Describe what this product does..." value={form.description} onChange={e => setForm(x => ({ ...x, description: e.target.value }))} className="bg-background/50 min-h-[100px]" />
                </div>
                <div className="flex justify-end">
                  <Button onClick={handleCreateProduct} disabled={saving || !form.name || !form.modelNumber || !form.category} className="bg-amber-500 hover:bg-amber-600 text-white">
                    {saving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Saving...</> : <>Next: Upload Knowledge <ArrowRight className="h-4 w-4 ml-2" /></>}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* ── STEP 1: Knowledge Upload ── */}
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="space-y-5">
            <Card className="bg-card/50 border-white/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><UploadCloud className="h-5 w-5 text-amber-400" /> Upload Product Knowledge</CardTitle>
                <CardDescription>Add manuals, guides, images, and links. The AI will process everything.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* File Upload */}
                <div>
                  <Label className="mb-2 block">Upload Files (PDF, Images)</Label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                    {RESOURCE_TYPES.filter(r => r.accept && r.accept !== null).map(r => (
                      <button key={r.value} onClick={() => setFileType(r.value)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-xs font-medium transition-all ${fileType === r.value ? "border-amber-500 bg-amber-500/10 text-amber-400" : "border-white/10 text-muted-foreground hover:border-white/20"}`}>
                        <r.icon className="h-3.5 w-3.5" />{r.label}
                      </button>
                    ))}
                  </div>
                  <div
                    className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center bg-background/20 hover:bg-background/40 transition-colors cursor-pointer"
                    onClick={() => fileInputRef.current?.click()}
                    onDrop={e => { e.preventDefault(); Array.from(e.dataTransfer.files).forEach(uploadFile); }}
                    onDragOver={e => e.preventDefault()}
                  >
                    <UploadCloud className="h-10 w-10 text-muted-foreground mx-auto mb-3" />
                    <p className="text-sm font-medium">Drop files here or click to browse</p>
                    <p className="text-xs text-muted-foreground mt-1">PDF, Images supported</p>
                    <input ref={fileInputRef} type="file" multiple className="hidden" onChange={e => Array.from(e.target.files || []).forEach(uploadFile)} />
                  </div>
                </div>

                {/* URL Input */}
                <div>
                  <Label className="mb-2 block">Add URL / YouTube Link</Label>
                  <div className="flex gap-2 mb-2">
                    {RESOURCE_TYPES.filter(r => !r.accept || r.accept === null).map(r => (
                      <button key={r.value} onClick={() => setUrlType(r.value)}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${urlType === r.value ? "border-amber-500 bg-amber-500/10 text-amber-400" : "border-white/10 text-muted-foreground hover:border-white/20"}`}>
                        <r.icon className="h-3 w-3" />{r.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input placeholder="https://..." value={urlInput} onChange={e => setUrlInput(e.target.value)} className="bg-background/50" />
                    <Input placeholder="Title (optional)" value={urlTitle} onChange={e => setUrlTitle(e.target.value)} className="bg-background/50 w-40" />
                    <Button onClick={addUrl} variant="outline" className="border-amber-500/40 text-amber-400 hover:bg-amber-500/10"><Link2 className="h-4 w-4" /></Button>
                  </div>
                </div>

                {/* Resource List */}
                {resources.length > 0 && (
                  <div className="space-y-2">
                    <Label>Added Resources ({resources.length})</Label>
                    {resources.map(r => (
                      <div key={r.id} className="flex items-center gap-3 p-3 rounded-lg bg-background/30 border border-white/5">
                        <FileText className="h-4 w-4 text-amber-400 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="text-xs font-medium truncate">{r.title}</p>
                          <p className="text-[10px] text-muted-foreground">{r.type}</p>
                        </div>
                        {r.uploading ? <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" /> : <CheckCircle className="h-4 w-4 text-green-400" />}
                        <button onClick={() => removeResource(r.id)}><X className="h-4 w-4 text-muted-foreground hover:text-red-400" /></button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(0)}><ArrowLeft className="h-4 w-4 mr-2" />Back</Button>
                  <Button onClick={() => setStep(2)} className="bg-amber-500 hover:bg-amber-600 text-white">
                    Next: AI Processing <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* ── STEP 2: AI Review ── */}
        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }} className="space-y-5">
            <Card className="bg-card/50 border-white/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Cpu className="h-5 w-5 text-amber-400" /> AI Knowledge Extraction</CardTitle>
                <CardDescription>The AI will extract components, issues, maintenance schedules, and spare parts from your uploaded content.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {!extraction && (
                  <div className="text-center py-8">
                    <Cpu className="h-16 w-16 text-amber-400/30 mx-auto mb-4" />
                    <p className="text-muted-foreground mb-6">Click below to run AI knowledge extraction on your uploaded resources.</p>
                    <Button onClick={runExtraction} disabled={processing} className="bg-amber-500 hover:bg-amber-600 text-white px-8">
                      {processing ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Processing...</> : "🤖 Run AI Extraction"}
                    </Button>
                  </div>
                )}

                {extraction && (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                      <CheckCircle className="h-5 w-5 text-green-400" />
                      <p className="text-sm text-green-300 font-medium">{extraction.rawSummary}</p>
                    </div>

                    {/* Components */}
                    <ExtractionSection title="🔩 Components" count={extraction.components?.length}>
                      {extraction.components?.map((c: any, i: number) => (
                        <div key={i} className="p-3 rounded-lg bg-background/30 border border-white/5">
                          <p className="text-xs font-semibold">{c.name}</p>
                          <p className="text-[11px] text-muted-foreground">{c.description}</p>
                          {c.location && <p className="text-[10px] text-amber-400 mt-0.5">📍 {c.location}</p>}
                        </div>
                      ))}
                    </ExtractionSection>

                    {/* Maintenance */}
                    <ExtractionSection title="🔧 Maintenance Schedule" count={extraction.maintenanceSchedule?.length}>
                      {extraction.maintenanceSchedule?.map((m: any, i: number) => (
                        <div key={i} className="flex items-center gap-3 p-3 rounded-lg bg-background/30 border border-white/5">
                          <Badge className="bg-amber-500/15 text-amber-400 border-0 shrink-0">Every {m.intervalMonths}mo</Badge>
                          <div><p className="text-xs font-medium">{m.taskName}</p><p className="text-[11px] text-muted-foreground">{m.description}</p></div>
                        </div>
                      ))}
                    </ExtractionSection>

                    {/* Common Issues */}
                    <ExtractionSection title="⚠️ Common Issues" count={extraction.commonIssues?.length}>
                      {extraction.commonIssues?.map((issue: any, i: number) => (
                        <div key={i} className="p-3 rounded-lg bg-background/30 border border-white/5">
                          <p className="text-xs font-semibold">{issue.symptom}</p>
                          {issue.errorCode && <Badge className="text-[9px] bg-red-500/10 text-red-400 border-0 my-1">{issue.errorCode}</Badge>}
                          <p className="text-[11px] text-green-400 mt-1">✓ {issue.solution}</p>
                        </div>
                      ))}
                    </ExtractionSection>

                    {/* Spare Parts */}
                    <ExtractionSection title="🛒 Spare Parts" count={extraction.spareParts?.length}>
                      {extraction.spareParts?.map((sp: any, i: number) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-background/30 border border-white/5">
                          <div><p className="text-xs font-medium">{sp.name}</p><p className="text-[10px] text-muted-foreground">Part #{sp.partNumber} · {sp.category}</p></div>
                          <span className="text-xs text-amber-400 font-medium">{sp.estimatedPrice}</span>
                        </div>
                      ))}
                    </ExtractionSection>

                    {!approved ? (
                      <Button onClick={approveExtraction} disabled={approving} className="w-full bg-green-600 hover:bg-green-700 text-white">
                        {approving ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Approving...</> : "✅ Approve & Push to All Owners"}
                      </Button>
                    ) : (
                      <div className="flex items-center gap-2 p-3 rounded-lg bg-green-500/10 border border-green-500/20">
                        <CheckCircle className="h-5 w-5 text-green-400" />
                        <span className="text-sm text-green-300 font-medium">Approved! Maintenance tasks and spare parts pushed to all product owners.</span>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex justify-between">
                  <Button variant="ghost" onClick={() => setStep(1)}><ArrowLeft className="h-4 w-4 mr-2" />Back</Button>
                  <Button onClick={() => setStep(3)} className="bg-amber-500 hover:bg-amber-600 text-white">
                    Next: Publish <ArrowRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* ── STEP 3: Publish ── */}
        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}>
            <Card className="bg-card/50 border-white/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5 text-amber-400" /> Publish to Marketplace</CardTitle>
                <CardDescription>Make your product discoverable to users on the platform.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {!published ? (
                  <div className="text-center py-8 space-y-4">
                    <div className="h-20 w-20 rounded-2xl bg-amber-500/15 flex items-center justify-center mx-auto">
                      <Globe className="h-10 w-10 text-amber-400" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold">Ready to publish?</p>
                      <p className="text-muted-foreground text-sm mt-1">Your product twin will appear in the marketplace and users can register ownership.</p>
                    </div>
                    <div className="flex gap-3 justify-center">
                      <Button variant="outline" onClick={() => router.push("/company-dashboard")} className="border-white/10">Save as Draft</Button>
                      <Button onClick={publishProduct} disabled={publishing} className="bg-amber-500 hover:bg-amber-600 text-white px-8">
                        {publishing ? <><Loader2 className="h-4 w-4 mr-2 animate-spin" />Publishing...</> : "🚀 Publish Product"}
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 space-y-4">
                    <div className="h-20 w-20 rounded-2xl bg-green-500/15 flex items-center justify-center mx-auto">
                      <CheckCircle className="h-10 w-10 text-green-400" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-green-300">Product Published!</p>
                      <p className="text-muted-foreground text-sm mt-1">Your product twin is now live in the marketplace.</p>
                    </div>
                    <div className="flex gap-3 justify-center">
                      <Button onClick={() => router.push("/company-dashboard")} className="bg-amber-500 hover:bg-amber-600 text-white">Go to Dashboard</Button>
                      <Button variant="outline" onClick={() => router.push("/products")} className="border-white/10"><Eye className="h-4 w-4 mr-2" />View in Marketplace</Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function ExtractionSection({ title, count, children }: { title: string; count?: number; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center gap-2 mb-2">
        <p className="text-sm font-semibold">{title}</p>
        {count != null && <Badge className="bg-amber-500/15 text-amber-400 border-0 text-[10px]">{count}</Badge>}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-2">{children}</div>
    </div>
  );
}
