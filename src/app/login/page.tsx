"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { signInDemo } from "@/lib/mockPrintDb";
import { Mail, Lock, Eye, EyeOff, Loader2, Sparkles } from "lucide-react";
import { PrismaLogo } from "@/components/ui/prisma-logo";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("contato@prisma-grafica.demo");
  const [password, setPassword] = useState("demo1234");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const enterDemo = (demoEmail?: string) => {
    setIsLoading(true);
    signInDemo(demoEmail || email || "contato@prisma-grafica.demo");
    router.push("/");
    router.refresh();
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    enterDemo(email);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-200 dark:bg-slate-900 p-4 font-sans">
      <div className="w-full max-w-[540px] bg-gray-100 dark:bg-slate-800 rounded-3xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-gray-100 dark:border-slate-700/50 p-8 sm:px-14 sm:py-12">
        <div className="flex flex-col items-center text-center mb-8">
          <div className="mb-4 flex justify-center w-full text-[#F97316]">
            <PrismaLogo className="w-[240px] h-auto" />
          </div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12px] font-semibold bg-[#F97316]/10 text-[#F97316] mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Modo Portfólio • Dados locais simulados
          </span>
          <h1 className="text-[30px] font-bold text-gray-900 dark:text-slate-100 mb-2 tracking-tight">
            Bem-vindo à Gráfica Prisma
          </h1>
          <p className="text-gray-500 dark:text-slate-400 text-[15px]">
            Acesse o Prisma Print OS com um clique — nenhuma senha real é necessária.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label className="block text-[13px] font-medium text-gray-700 dark:text-slate-200">E-mail</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-slate-500" strokeWidth={1.5} />
              <input
                type="email"
                placeholder="contato@prisma-grafica.demo"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-12 pl-12 pr-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-slate-100 text-[15px] placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 focus:border-[#F97316] transition-all"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="block text-[13px] font-medium text-gray-700 dark:text-slate-200">Senha (opcional no modo demo)</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-slate-500" strokeWidth={1.5} />
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Modo demonstração"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-12 pl-12 pr-12 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-slate-100 text-[15px] placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-[#F97316]/20 focus:border-[#F97316] transition-all"
              />
              <button
                type="button"
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 hover:text-gray-600 dark:hover:text-slate-300 focus:outline-none"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={20} strokeWidth={1.5} /> : <Eye size={20} strokeWidth={1.5} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full h-[52px] mt-2 bg-[#F97316] hover:bg-[#EA580C] text-white font-semibold text-[16px] rounded-xl flex items-center justify-center gap-2 border-none transition-colors disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Entrando...
              </>
            ) : (
              "Entrar no Modo Demo"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
