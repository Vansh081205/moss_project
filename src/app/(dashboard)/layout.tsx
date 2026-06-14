"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, Wrench,
  Shield, Menu, Bell, User, LogOut,
  Factory, PackagePlus, AlertTriangle, BarChart3, Cpu, X,
  Megaphone, Users, ShoppingCart
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { useSession, signOut } from "next-auth/react";

// ── Customer / User Nav ──────────────────────────────────────────────────────
const userNavItems = [
  { title: "Dashboard",      href: "/dashboard",    icon: LayoutDashboard },
  { title: "My Products",    href: "/products",     icon: Package },
  { title: "AI Technician",  href: "/technician",   icon: Cpu },
  { title: "Maintenance",    href: "/maintenance",  icon: Wrench },
  { title: "Warranty",       href: "/warranty",     icon: Shield },
  { title: "Spare Parts",    href: "/spare-parts",  icon: ShoppingCart },
  { title: "Community",      href: "/community",    icon: Users },
];

// ── Manufacturer / Company Admin Nav ────────────────────────────────────────
const companyNavItems = [
  { title: "Manufacturer Portal", href: "/company-dashboard",             icon: LayoutDashboard },
  { title: "Add Product Twin",    href: "/company-dashboard/add-product", icon: PackagePlus },
  { title: "Analytics",           href: "/company-dashboard/analytics",   icon: BarChart3 },
  { title: "Bulletins & Recalls", href: "/company-dashboard/bulletins",   icon: Megaphone },
  { title: "Recalls",             href: "/company-dashboard/recalls",      icon: AlertTriangle },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, status } = useSession();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const role = (session?.user as any)?.role as string | undefined;
  const isCompanyAdmin = role === "CompanyAdmin";

  // Role-based route guard – redirect if on wrong portal side
  useEffect(() => {
    if (status !== "authenticated") return;
    const onCompanySide = pathname.startsWith("/company-dashboard");
    if (isCompanyAdmin && !onCompanySide) {
      router.replace("/company-dashboard");
    } else if (!isCompanyAdmin && onCompanySide) {
      router.replace("/dashboard");
    }
  }, [status, isCompanyAdmin, pathname]);

  const navItems = isCompanyAdmin ? companyNavItems : userNavItems;
  const portalColor = isCompanyAdmin ? "amber" : "primary";

  const activeCls = isCompanyAdmin
    ? "bg-amber-500/15 text-amber-300"
    : "bg-primary/15 text-primary";
  const activeIconCls = isCompanyAdmin ? "text-amber-400" : "text-primary";
  const badgeCls = isCompanyAdmin
    ? "bg-amber-500/15 text-amber-400"
    : "bg-primary/15 text-primary";

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo + portal name */}
      <div className="flex h-16 shrink-0 items-center justify-between px-5 border-b border-white/10">
        <Link
          href={isCompanyAdmin ? "/company-dashboard" : "/dashboard"}
          className="flex items-center gap-2.5"
        >
          <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${isCompanyAdmin ? "bg-amber-500" : "bg-primary"}`}>
            {isCompanyAdmin
              ? <Factory className="text-white h-5 w-5" />
              : <Cpu className="text-primary-foreground h-5 w-5" />}
          </div>
          <div className="leading-none">
            <span className="font-bold text-sm block">ProductSphere AI</span>
            <span className={`text-[10px] font-semibold ${isCompanyAdmin ? "text-amber-400" : "text-primary"}`}>
              {isCompanyAdmin ? "Manufacturer Portal" : "Customer Portal"}
            </span>
          </div>
        </Link>
        <Button variant="ghost" size="icon" className="md:hidden -mr-1" onClick={() => setIsMobileMenuOpen(false)}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      {/* Role badge */}
      <div className="px-4 pt-4 pb-2">
        <div className={`flex items-center justify-center gap-1.5 py-1.5 rounded-full text-xs font-semibold ${badgeCls}`}>
          <span>{isCompanyAdmin ? "🏭" : "👤"}</span>
          <span>{isCompanyAdmin ? "Manufacturer Account" : "Customer Account"}</span>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex flex-1 flex-col px-3 pt-2 pb-4 gap-1 overflow-y-auto">
        {navItems.map((item) => {
          const active =
            pathname === item.href ||
            (item.href !== "/company-dashboard" && item.href !== "/dashboard" && pathname.startsWith(item.href + "/"));
          return (
            <Link
              key={item.title}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className={`group flex items-center gap-x-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all duration-150 ${
                active
                  ? activeCls
                  : "text-muted-foreground hover:bg-white/5 hover:text-foreground"
              }`}
            >
              <item.icon
                className={`h-5 w-5 shrink-0 ${active ? activeIconCls : "text-muted-foreground group-hover:text-foreground"}`}
              />
              {item.title}
            </Link>
          );
        })}

        {/* Bottom user info */}
        <div className="mt-auto pt-4 border-t border-white/10 text-center">
          <p className="text-[10px] text-muted-foreground">Signed in as</p>
          <p className="text-xs font-medium truncate">{session?.user?.name}</p>
        </div>
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-background">
      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 border-r border-white/10 bg-card/60 backdrop-blur-xl transition-transform duration-300 ease-in-out md:relative md:translate-x-0 ${
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Main content area */}
      <div className="flex flex-1 flex-col overflow-hidden min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center gap-x-4 border-b border-white/10 bg-background/80 backdrop-blur-md px-4 sm:px-6 lg:px-8">
          {/* Mobile menu toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="-m-2.5 p-2.5 text-muted-foreground md:hidden"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <Menu className="h-6 w-6" />
          </Button>

          {/* Portal label */}
          <div className="flex-1">
            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${badgeCls}`}>
              {isCompanyAdmin ? "🏭 Manufacturer Portal" : "👤 Customer Portal"}
            </span>
          </div>

          {/* Right side controls */}
          <div className="flex items-center gap-x-3">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <Bell className="h-5 w-5" />
            </Button>
            <div className="h-6 w-px bg-white/10 hidden lg:block" />

            {/* User dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-white/5 transition-colors">
                <Avatar className="h-8 w-8">
                  <AvatarImage src="" alt="@user" />
                  <AvatarFallback className={isCompanyAdmin ? "bg-amber-500/20 text-amber-300 text-sm font-bold" : "bg-primary/20 text-primary text-sm font-bold"}>
                    {session?.user?.name?.charAt(0).toUpperCase() ?? "U"}
                  </AvatarFallback>
                </Avatar>
                <span className="hidden lg:block text-sm font-semibold">
                  {session?.user?.name ?? "User"}
                </span>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end" className="w-60">
                <div className="px-3 py-2 space-y-0.5">
                  <p className="text-sm font-semibold">{session?.user?.name}</p>
                  <p className="text-xs text-muted-foreground">{(session?.user as any)?.email}</p>
                  <div className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold ${badgeCls}`}>
                    {isCompanyAdmin ? "🏭 Manufacturer" : "👤 Customer"}
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => window.location.href = "/profile"}>
                  <User className="mr-2 h-4 w-4" />
                  Profile
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => signOut({ callbackUrl: "/" })}
                  className="text-red-400 focus:text-red-400 focus:bg-red-500/10"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
