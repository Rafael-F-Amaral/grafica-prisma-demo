"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { LayoutDashboard, Users, Briefcase, DollarSign, LogOut, Moon, Sun } from "lucide-react";
import { getDemoSession, signOutDemo } from "@/lib/mockPrintDb";
import { PrismaLogo } from "@/components/ui/prisma-logo";

interface AppShellProps {
  children: React.ReactNode;
}

const navItems = [
  { href: "/", label: "Visão geral", icon: LayoutDashboard },
  { href: "/clientes", label: "Clientes", icon: Users },
  { href: "/servicos", label: "Serviços", icon: Briefcase },
  { href: "/financeiro", label: "Financeiro", icon: DollarSign },
];

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [userEmail, setUserEmail] = useState("contato@prisma-grafica.demo");
  const [userName, setUserName] = useState("Gráfica Prisma");

  React.useEffect(() => {
    const session = getDemoSession();
    queueMicrotask(() => {
      setMounted(true);
      setUserEmail(session.email);
      setUserName(session.name);
    });
  }, [pathname]);

  const handleLogout = async () => {
    signOutDemo();
    router.push("/login");
    router.refresh();
  };

  // Se estiver na tela de login, não renderiza o shell
  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex fixed inset-0 h-[100dvh] w-full overflow-hidden bg-gray-200 dark:bg-slate-900 text-gray-900 dark:text-slate-100 font-sans">
      
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex w-[260px] flex-col bg-[#1A262D] text-white h-full relative">
        <div className="p-8 flex items-center justify-center pt-10">
          {/* Header */}
          <div className="flex h-24 items-center justify-center border-b border-white/5 w-full">
            <PrismaLogo className="w-[168px] h-auto text-[#F97316]" />
          </div>
        </div>
        
        <nav className="flex-1 mt-6 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-4 px-8 py-3.5 transition-colors relative ${
                  isActive 
                    ? "bg-[#2A373E] text-white font-medium" 
                    : "text-gray-400 dark:text-slate-500 hover:bg-[#2A373E]/50 hover:text-white"
                }`}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#F97316] rounded-r-md"></div>
                )}
                <Icon size={20} className={isActive ? "text-white" : "text-gray-400 dark:text-slate-500"} strokeWidth={isActive ? 2.5 : 2} />
                {item.label}
              </Link>
            );
          })}
        </nav>
        
        {/* Profile Footer */}
        <div className="mt-auto">
          {/* Subtle Divider */}
          <div className="h-px bg-gradient-to-r from-transparent via-white/10 to-transparent w-full"></div>
          
          <div className="p-6 flex items-center gap-3">
            <div className="relative shrink-0">
              <div className="w-10 h-10 rounded-full bg-[#F97316] flex items-center justify-center text-white font-bold text-[15px] shadow-md">
                {userEmail ? userEmail.charAt(0).toUpperCase() : "U"}
              </div>
            </div>
            
            <div className="flex flex-col min-w-0 flex-1">
              <span className="text-[14px] font-semibold text-white truncate capitalize">
                {userName || "Gráfica Prisma"}
              </span>
              <span className="text-[12px] text-slate-400 truncate">{userEmail || "..."}</span>
            </div>
          </div>
          
          <div className="px-6 pb-3 flex items-center gap-2">
            <button 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white transition-all text-[13px] font-medium border border-white/5"
            >
              {mounted ? (theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />) : <div className="w-[15px] h-[15px]" />}
              Tema
            </button>
            <button 
              onClick={handleLogout}
              className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-white/5 hover:bg-red-500/10 text-slate-300 hover:text-red-400 transition-all text-[13px] font-medium border border-white/5 hover:border-red-500/20"
            >
              <LogOut size={15} />
              Sair
            </button>
          </div>
          <div className="px-6 pb-6 flex justify-center">
            <span className="text-[10px] font-bold text-slate-500/50 uppercase tracking-widest">Prisma Print OS v2.1.0</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Mobile Header */}
        <header className="md:hidden flex items-center justify-between px-6 py-4 bg-gray-100 dark:bg-slate-800 border-b border-gray-100 dark:border-slate-700/50">
          <div className="flex items-center">
            <PrismaLogo className="w-[110px] h-auto text-[#F97316]" />
          </div>
          
          <h1 className="text-[16px] font-bold text-gray-900 dark:text-slate-100 absolute left-1/2 -translate-x-1/2">
            {pathname === '/' ? 'Visão geral' : 
             pathname.startsWith('/clientes') ? 'Clientes' : 
             pathname.startsWith('/servicos') ? 'Serviços' : 
             pathname.startsWith('/financeiro') ? 'Financeiro' : 'Configurações'}
          </h1>
          
          <button 
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className="w-10 h-10 rounded-full bg-gray-200 dark:bg-slate-700 flex items-center justify-center text-gray-700 dark:text-slate-200 transition-colors"
          >
            {mounted ? (theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />) : <div className="w-[18px] h-[18px]" />}
          </button>
        </header>

        {/* Page Content */}
        <div className="flex-1 overflow-y-auto p-4 pb-[90px] md:p-10 bg-gray-200 dark:bg-slate-900">
          <div className="mx-auto max-w-[1200px]">
            {children}
          </div>
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-slate-900 border-t border-gray-100 dark:border-slate-800 shadow-[0_-5px_15px_rgba(0,0,0,0.05)] dark:shadow-[0_-5px_15px_rgba(0,0,0,0.2)] z-50 pb-safe">
        <div className="flex items-center justify-between h-[70px] px-6">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== "/" && pathname.startsWith(item.href));
            
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center space-y-1 w-16 transition-all ${
                  isActive ? "text-[#F97316] scale-105" : "text-gray-400 dark:text-slate-500 hover:text-gray-700"
                }`}
              >
                <Icon size={isActive ? 24 : 22} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
      
      {/* Spacer for mobile bottom nav */}
      <div className="h-[70px] md:hidden"></div>
    </div>
  );
}
