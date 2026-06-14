"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { ArrowRight, Settings, Image as ImageIcon, Mic, Wrench, Shield, PlayCircle } from "lucide-react";
import Link from "next/link";

const features = [
  {
    icon: <Settings className="h-6 w-6 text-primary" />,
    title: "AI Technician",
    description: "Diagnose problems instantly with AI-driven reasoning and interactive guidance.",
  },
  {
    icon: <ImageIcon className="h-6 w-6 text-primary" />,
    title: "Image Troubleshooting",
    description: "Snap a photo of the error or broken part, and the AI will analyze the root cause.",
  },
  {
    icon: <Mic className="h-6 w-6 text-primary" />,
    title: "Voice Assistant",
    description: "Hands-free troubleshooting with real-time spoken guidance.",
  },
  {
    icon: <Wrench className="h-6 w-6 text-primary" />,
    title: "Maintenance Copilot",
    description: "Never miss a service interval. Automated tracking and reminders.",
  },
  {
    icon: <Shield className="h-6 w-6 text-primary" />,
    title: "Warranty Guardian",
    description: "Track warranty status and effortlessly submit claims with proof.",
  },
  {
    icon: <PlayCircle className="h-6 w-6 text-primary" />,
    title: "Video Support",
    description: "AI finds the exact timestamp in manuals or videos for your repair step.",
  },
];

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      {/* Navbar */}
      <header className="fixed top-0 w-full z-50 bg-background/80 backdrop-blur-md border-b border-white/10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded bg-primary flex items-center justify-center">
              <Settings className="text-primary-foreground h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight">ProductSphere AI</span>
          </div>
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-muted-foreground">
            <Link href="#features" className="hover:text-foreground transition-colors">Features</Link>
            <Link href="#solution" className="hover:text-foreground transition-colors">How it works</Link>
            <Link href="#marketplace" className="hover:text-foreground transition-colors">Marketplace</Link>
          </nav>
          <div className="flex items-center gap-4">
            <Link href="/login">
              <Button variant="ghost">Sign In</Button>
            </Link>
            <Link href="/register">
              <Button>Get Started</Button>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 pt-16">
        {/* Hero Section */}
        <section className="relative pt-24 pb-32 overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-primary/20 via-background to-background"></div>
          <div className="container mx-auto px-4 relative z-10 text-center max-w-4xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="inline-flex items-center rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-sm font-medium text-primary mb-8">
                <span className="flex h-2 w-2 rounded-full bg-primary mr-2"></span>
                Welcome to the Digital Product Twin Era
              </div>
              <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-8">
                Every Product Deserves an <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-blue-400">AI Technician.</span>
              </h1>
              <p className="text-xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
                Stop searching manuals and waiting for support. Diagnose problems, track maintenance, manage warranties, and repair products using AI-powered guidance.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Link href="/register">
                  <Button size="lg" className="h-12 px-8 text-base">
                    Get Started <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
                <Link href="#demo">
                  <Button size="lg" variant="outline" className="h-12 px-8 text-base bg-background/50 backdrop-blur">
                    Watch Demo
                  </Button>
                </Link>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Problem & Solution Workflow */}
        <section id="solution" className="py-24 bg-card/50 border-y border-white/5">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="text-3xl font-bold tracking-tight mb-4">Turn manual frustration into instant resolution</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto text-lg">
                We transform static PDF manuals into an interactive Digital Product Twin that knows everything about your device.
              </p>
            </div>

            <div className="relative max-w-5xl mx-auto">
              <div className="absolute top-1/2 left-0 w-full h-0.5 bg-gradient-to-r from-primary/10 via-primary/50 to-primary/10 -translate-y-1/2 hidden md:block"></div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
                {[
                  { step: "01", title: "Product Twin", desc: "Digital twin generated from manufacturer docs." },
                  { step: "02", title: "AI Technician", desc: "Interact via voice, text, or image upload." },
                  { step: "03", title: "Root Cause", desc: "Probability engine diagnoses the exact issue." },
                  { step: "04", title: "Resolution", desc: "Visual guides and exact spare part ordering." },
                ].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.2 }}
                    className="relative z-10 bg-background border border-white/10 p-6 rounded-2xl text-center shadow-xl flex flex-col items-center"
                  >
                    <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold mb-4 ring-4 ring-background">
                      {item.step}
                    </div>
                    <h3 className="text-xl font-semibold mb-2">{item.title}</h3>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Feature Showcase */}
        <section id="features" className="py-32">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16 max-w-3xl mx-auto">
              <h2 className="text-3xl md:text-5xl font-bold tracking-tight mb-6">Powerful features for the ultimate repair experience</h2>
              <p className="text-lg text-muted-foreground">
                Everything you need to maintain and fix your products, all in one intelligent platform.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, idx) => (
                <motion.div
                  key={idx}
                  whileHover={{ y: -5 }}
                  className="bg-card/30 border border-white/10 p-8 rounded-2xl hover:bg-card/50 transition-colors"
                >
                  <div className="mb-6 inline-block p-3 rounded-lg bg-primary/10">
                    {feature.icon}
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-24 relative overflow-hidden">
          <div className="absolute inset-0 bg-primary/5"></div>
          <div className="container mx-auto px-4 relative z-10 text-center">
            <h2 className="text-4xl md:text-5xl font-bold mb-6">Turn Every Product Into a <br/>Self-Supporting Ecosystem</h2>
            <p className="text-xl text-muted-foreground mb-10 max-w-2xl mx-auto">
              Join manufacturers and users who are revolutionizing the way products are maintained and repaired.
            </p>
            <Link href="/register">
              <Button size="lg" className="h-14 px-10 text-lg">
                Create Your Account Now
              </Button>
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 py-12 bg-card/50">
        <div className="container mx-auto px-4 text-center text-muted-foreground">
          <p>© 2026 ProductSphere AI. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
