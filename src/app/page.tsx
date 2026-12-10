"use client";

import React, { useEffect, useState } from "react";
import { UserPlus, Briefcase, DollarSign } from "lucide-react";
import {
  getDemoSession,
  countClientes,
  listOrdensServico,
  listArtes,
  type MockOrdemServico,
  type MockArte,
} from "@/lib/mockPrintDb";
import { AllArtsModal } from "@/components/modals/all-arts-modal";
import { ImagePreviewModal } from "@/components/modals/image-preview-modal";
import { ServiceDetailsModal } from "@/components/modals/service-details-modal";
import Image from 'next/image';

function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function Home() {
  const [metrics, setMetrics] = useState({ 
    clientsTotal: 0, 
    clientsMonth: 0, 
    servicesMonth: 0, 
    revenueMonth: 0 
  });
  const [recentServices, setRecentServices] = useState<MockOrdemServico[]>([]);
  const [recentArts, setRecentArts] = useState<MockArte[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 5;

  const [isAllArtsOpen, setIsAllArtsOpen] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);

  const [startDate, setStartDate] = useState(() => {
    const now = new Date();
    return formatLocalDate(new Date(now.getFullYear(), now.getMonth(), 1));
  });
  
  const [endDate, setEndDate] = useState(() => {
    const now = new Date();
    return formatLocalDate(new Date(now.getFullYear(), now.getMonth() + 1, 0));
  });

  const [userName, setUserName] = useState("Prisma");
  const [greeting, setGreeting] = useState("Bem-vindo");

  async function fetchDashboardData(start: string, end: string) {
    if (!start || !end) return;
    setLoading(true);
    try {
      const startIso = new Date(`${start}T00:00:00`).toISOString();
      const endIso = new Date(`${end}T23:59:59.999`).toISOString();

      const clientsTotal = countClientes();
      const clientsPeriod = countClientes(startIso, endIso);
      const servicesPeriodData = listOrdensServico({ startIso, endIso });
      const revenueMonth = servicesPeriodData.reduce((acc, curr) => acc + (curr.valor_venda || 0), 0);

      setMetrics({
        clientsTotal,
        clientsMonth: clientsPeriod,
        servicesMonth: servicesPeriodData.length,
        revenueMonth,
      });

      setRecentServices(servicesPeriodData);
      setRecentArts(listArtes({ limit: 6 }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    const session = getDemoSession();
    const hour = new Date().getHours();
    const nextGreeting = hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
    queueMicrotask(() => {
      setGreeting(nextGreeting);
      if (session?.name) {
        setUserName(session.name);
      }
    });
  }, []);

  useEffect(() => {
    queueMicrotask(() => {
      setCurrentPage(1);
      void fetchDashboardData(startDate, endDate);
    });
  }, [startDate, endDate]);

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentServices = recentServices.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(recentServices.length / itemsPerPage);

  return (
    <div className="w-full max-w-[1200px] mx-auto space-y-8 pb-8 font-sans">
      {/* Header */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-[32px] font-bold tracking-tight text-gray-900 dark:text-slate-100 mb-1">{greeting}, <span className="text-[#F97316]">{userName}</span></h1>
          <p className="text-[15px] text-gray-500 dark:text-slate-400">Aqui está o resumo do que está acontecendo.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <label className="text-[14px] font-medium text-gray-700 dark:text-slate-300">
            Período:
          </label>
          <div className="flex items-center gap-2">
            <input 
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="h-10 px-3 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[14px] font-medium text-gray-900 dark:text-slate-100 focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316]"
            />
            <span className="text-gray-500">até</span>
            <input 
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="h-10 px-3 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-[14px] font-medium text-gray-900 dark:text-slate-100 focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316]"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Clientes */}
        <div className="bg-gray-100 dark:bg-slate-800 rounded-3xl border border-gray-100 dark:border-slate-700/50 shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-6 flex items-start gap-5">
          <div className="w-14 h-14 rounded-2xl bg-[#F97316] flex items-center justify-center text-white shadow-md shadow-[#F97316]/20 shrink-0">
            <UserPlus className="w-7 h-7" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-[13px] font-medium text-gray-500 dark:text-slate-400 mb-1">Clientes ativos</p>
            <h3 className="text-[28px] leading-none font-bold text-gray-900 dark:text-slate-100 mb-2">{loading ? '...' : metrics.clientsTotal}</h3>
            <p className="text-[13px] font-bold text-[#F97316] flex items-center gap-1">
              +{metrics.clientsMonth} <span className="text-gray-400 dark:text-slate-500 font-medium">no período</span>
            </p>
          </div>
        </div>

        {/* Serviços */}
        <div className="bg-gray-100 dark:bg-slate-800 rounded-3xl border border-gray-100 dark:border-slate-700/50 shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-6 flex items-start gap-5">
          <div className="w-14 h-14 rounded-2xl bg-[#0D9488] flex items-center justify-center text-white shadow-md shadow-[#0D9488]/20 shrink-0">
            <Briefcase className="w-7 h-7" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-[13px] font-medium text-gray-500 dark:text-slate-400 mb-1">Serviços no período</p>
            <h3 className="text-[28px] leading-none font-bold text-gray-900 dark:text-slate-100 mb-2">{loading ? '...' : metrics.servicesMonth}</h3>
          </div>
        </div>

        {/* Faturamento */}
        <div className="bg-gray-100 dark:bg-slate-800 rounded-3xl border border-gray-100 dark:border-slate-700/50 shadow-[0_2px_10px_rgb(0,0,0,0.02)] p-6 flex items-start gap-5">
          <div className="w-14 h-14 rounded-2xl bg-[#16A34A] flex items-center justify-center text-white shadow-md shadow-[#16A34A]/20 shrink-0">
            <DollarSign className="w-7 h-7" strokeWidth={1.5} />
          </div>
          <div>
            <p className="text-[13px] font-medium text-gray-500 dark:text-slate-400 mb-1">Faturamento no período</p>
            <h3 className="text-[28px] leading-none font-bold text-gray-900 dark:text-slate-100 mb-2">
              {loading ? '...' : metrics.revenueMonth.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Atividade Recente */}
        <div className="bg-gray-100 dark:bg-slate-800 rounded-3xl border border-gray-100 dark:border-slate-700/50 shadow-[0_2px_10px_rgb(0,0,0,0.02)] flex flex-col h-full">
          <div className="px-6 pt-6 pb-4 flex items-center justify-between border-b border-transparent">
            <h2 className="text-[18px] font-bold text-gray-900 dark:text-slate-100">Atividade do período</h2>
          </div>
          
          <div className="flex-1 overflow-x-auto">
            <table className="w-full table-fixed text-[13px] border-separate border-spacing-0">
              <thead>
                <tr className="text-left text-gray-900 dark:text-gray-100 font-bold">
                  <th className="w-[46%] sm:w-[35%] pl-5 pr-2 pb-3 pt-2 whitespace-nowrap border-b border-gray-300 dark:border-slate-700/50">Serviço</th>
                  <th className="w-[26%] sm:w-[25%] px-2 pb-3 pt-2 whitespace-nowrap border-b border-gray-300 dark:border-slate-700/50">Cliente</th>
                  <th className="hidden sm:table-cell sm:w-[19%] px-2 pb-3 pt-2 whitespace-nowrap border-b border-gray-300 dark:border-slate-700/50">Data</th>
                  <th className="w-[28%] sm:w-[21%] pl-2 pr-5 pb-3 pt-2 text-right whitespace-nowrap border-b border-gray-300 dark:border-slate-700/50">Valor</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr><td colSpan={4} className="px-6 py-4 text-center text-gray-400 dark:text-slate-500">Carregando...</td></tr>
                ) : currentServices.length === 0 ? (
                  <tr><td colSpan={4} className="px-6 py-4 text-center text-gray-400 dark:text-slate-500">Nenhum serviço no período</td></tr>
                ) : currentServices.map((svc, idx) => {
                  const isLast = idx === currentServices.length - 1;
                  const borderClass = isLast ? "" : "border-b border-gray-300 dark:border-slate-700/50";
                  const dtFormatted = new Date(svc.created_at).toLocaleDateString('pt-BR');
                  return (
                    <tr
                      key={svc.id}
                      onClick={() => setSelectedServiceId(svc.id)}
                      className="hover:bg-gray-50 dark:hover:bg-slate-700/40 transition-colors cursor-pointer"
                    >
                      <td className={`pl-5 pr-2 py-3.5 ${borderClass}`}>
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-2 h-2 rounded-full bg-[#F97316] shrink-0"></div>
                          <div className="min-w-0">
                            <span className="font-semibold text-gray-700 dark:text-slate-200 truncate block" title={svc.produto_nome}>{svc.produto_nome}</span>
                            <span className="sm:hidden text-[11px] text-gray-400 dark:text-slate-500 block mt-0.5">{dtFormatted}</span>
                          </div>
                        </div>
                      </td>
                      <td className={`px-2 py-3.5 text-gray-500 dark:text-slate-400 ${borderClass}`}>
                        <div className="truncate" title={svc.cliente_nome}>{svc.cliente_nome}</div>
                      </td>
                      <td className={`hidden sm:table-cell px-2 py-3.5 text-[12px] text-gray-500 dark:text-slate-400 whitespace-nowrap ${borderClass}`}>{dtFormatted}</td>
                      <td className={`pl-2 pr-5 py-3.5 text-right font-semibold text-gray-700 dark:text-slate-200 whitespace-nowrap ${borderClass}`}>
                        {(svc.valor_venda || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          
          <div className="px-6 py-4 mt-auto border-t border-gray-300 dark:border-slate-700/50 flex items-center justify-between">
            <button 
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="px-3 py-1.5 text-[13px] font-semibold text-white bg-[#F97316] rounded-lg hover:bg-[#EA580C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              Anterior
            </button>
            <span className="text-[13px] font-medium text-gray-500 dark:text-slate-400">
              Página {currentPage} de {totalPages || 1}
            </span>
            <button 
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages || totalPages === 0}
              className="px-3 py-1.5 text-[13px] font-semibold text-white bg-[#F97316] rounded-lg hover:bg-[#EA580C] disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm"
            >
              Próxima
            </button>
          </div>
        </div>

        {/* Artes Recentes */}
        <div className="bg-gray-100 dark:bg-slate-800 rounded-3xl border border-gray-100 dark:border-slate-700/50 shadow-[0_2px_10px_rgb(0,0,0,0.02)] flex flex-col h-full">
          <div className="px-6 pt-6 pb-4 flex items-center justify-between">
            <h2 className="text-[18px] font-bold text-gray-900 dark:text-slate-100">Artes recentes</h2>
            <button 
              onClick={() => setIsAllArtsOpen(true)}
              className="text-[13px] font-medium text-gray-500 dark:text-slate-400 hover:text-gray-900 dark:hover:text-slate-100 bg-gray-100 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 hover:bg-gray-50 dark:hover:bg-slate-800/50 rounded-lg px-3 py-1.5 transition-colors"
            >
              Ver todas
            </button>
          </div>
          
          <div className="px-6 pb-6 flex-1">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-6">
              {loading ? (
                <div className="col-span-full text-center text-gray-400 dark:text-slate-500">Carregando...</div>
              ) : recentArts.length === 0 ? (
                <div className="col-span-full text-center text-gray-400 dark:text-slate-500">Nenhuma arte salva</div>
              ) : recentArts.map((arte) => (
                <div 
                  key={arte.id} 
                  className="flex flex-col group cursor-pointer"
                  onClick={() => setPreviewImageUrl(arte.storage_path)}
                >
                  <div className="aspect-[4/3] w-full rounded-2xl bg-gray-100 dark:bg-slate-800 mb-3 overflow-hidden relative border border-gray-100 dark:border-slate-700/50 shadow-sm">
                    <Image 
                      src={arte.storage_path} 
                      alt="Arte" 
                      width={300}
                      height={300}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    /><div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 dark:group-hover:bg-white/10 transition-colors pointer-events-none" />
                  </div>
                  <h4 className="font-semibold text-[13px] text-gray-700 dark:text-slate-200 line-clamp-1 group-hover:text-[#F97316] transition-colors">{arte.ordem_servico?.produto_nome}</h4>
                  <p className="text-[12px] font-medium text-gray-400 dark:text-slate-500 line-clamp-1">{arte.ordem_servico?.cliente_nome}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
      
      <AllArtsModal 
        isOpen={isAllArtsOpen} 
        onClose={() => setIsAllArtsOpen(false)} 
        onImageClick={(url) => setPreviewImageUrl(url)}
      />

      <ImagePreviewModal 
        isOpen={!!previewImageUrl} 
        onClose={() => setPreviewImageUrl(null)} 
        imageUrl={previewImageUrl} 
      />

      {selectedServiceId && (
        <ServiceDetailsModal
          serviceId={selectedServiceId}
          onClose={() => setSelectedServiceId(null)}
        />
      )}
    </div>
  );
}
