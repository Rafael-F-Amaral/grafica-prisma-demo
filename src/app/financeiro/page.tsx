"use client";

import React, { useEffect, useState, useMemo } from "react";
import { TrendingUp, TrendingDown, Wallet, ChevronLeft, ChevronRight } from "lucide-react";
import { listOrdensServico, type MockOrdemServico } from "@/lib/mockPrintDb";

export default function FinanceiroPage() {
  const [servicos, setServicos] = useState<MockOrdemServico[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 10;

  // Totais
  const [totalReceita, setTotalReceita] = useState(0);
  const [totalCusto, setTotalCusto] = useState(0);
  const [totalLucro, setTotalLucro] = useState(0);

  async function fetchData() {
    setLoading(true);
    try {
      const servs = listOrdensServico();
      setServicos(servs);
      
      let r = 0;
      let c = 0;
      
      servs.forEach(s => {
        r += Number(s.valor_venda) || 0;
        c += Number(s.custo_producao) || 0;
      });
      
      setTotalReceita(r);
      setTotalCusto(c);
      setTotalLucro(r - c);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      void fetchData();
    });
  }, []);

  const formatCurrency = (val: number) => {
    return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const totalPages = Math.ceil(servicos.length / ITEMS_PER_PAGE);
  const currentServicos = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return servicos.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [servicos, currentPage]);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-[28px] font-bold text-gray-900 dark:text-slate-100 tracking-tight">Financeiro</h1>
          <p className="text-[14px] text-gray-500 dark:text-slate-400 mt-1">Acompanhe seus lucros e custos de produção.</p>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingUp className="w-20 h-20" />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-50 dark:bg-green-900/30 rounded-xl">
              <TrendingUp className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <h3 className="text-[14px] font-semibold text-gray-600 dark:text-slate-400">Total Faturado</h3>
          </div>
          <p className="text-[26px] font-bold text-gray-900 dark:text-slate-100">{formatCurrency(totalReceita)}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingDown className="w-20 h-20" />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-orange-50 dark:bg-orange-900/30 rounded-xl">
              <TrendingDown className="w-5 h-5 text-[#F97316]" />
            </div>
            <h3 className="text-[14px] font-semibold text-gray-600 dark:text-slate-400">Custo de Produção</h3>
          </div>
          <p className="text-[26px] font-bold text-gray-900 dark:text-slate-100">{formatCurrency(totalCusto)}</p>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-gray-100 dark:border-slate-800 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
            <Wallet className="w-20 h-20" />
          </div>
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-teal-50 dark:bg-teal-900/30 rounded-xl">
              <Wallet className="w-5 h-5 text-[#0F766E] dark:text-teal-400" />
            </div>
            <h3 className="text-[14px] font-semibold text-gray-600 dark:text-slate-400">Lucro Líquido</h3>
          </div>
          <p className="text-[26px] font-bold text-[#0F766E] dark:text-teal-400">{formatCurrency(totalLucro)}</p>
        </div>
      </div>

      {/* Lista de Detalhamento */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-gray-100 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="p-6 border-b border-gray-100 dark:border-slate-800 flex items-center justify-between">
          <h2 className="text-[16px] font-bold text-gray-900 dark:text-slate-100">Detalhamento por Serviço</h2>
        </div>
        
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left text-[14px]">
            <thead className="bg-gray-50/50 dark:bg-slate-800/50 text-gray-500 dark:text-slate-400">
              <tr>
                <th className="px-6 py-4 font-semibold">Data / Serviço</th>
                <th className="px-6 py-4 font-semibold">Cliente</th>
                <th className="px-6 py-4 font-semibold text-right">Custo</th>
                <th className="px-6 py-4 font-semibold text-right">Valor Cobrado</th>
                <th className="px-6 py-4 font-semibold text-right">Lucro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800/50">
              {loading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">Carregando financeiro...</td>
                </tr>
              ) : servicos.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-gray-400">Nenhum serviço registrado ainda.</td>
                </tr>
              ) : (
                currentServicos.map((serv) => {
                  const venda = Number(serv.valor_venda) || 0;
                  const custo = Number(serv.custo_producao) || 0;
                  const lucro = venda - custo;
                  const dt = new Date(serv.created_at).toLocaleDateString('pt-BR');

                  return (
                    <tr key={serv.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="px-6 py-4">
                        <p className="font-bold text-gray-900 dark:text-slate-100">{serv.produto_nome}</p>
                        <p className="text-[12px] text-gray-500 dark:text-slate-400 mt-0.5">{dt}</p>
                      </td>
                      <td className="px-6 py-4 text-gray-600 dark:text-slate-300">
                        {serv.cliente_nome}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-500 dark:text-slate-400 whitespace-nowrap">
                        {formatCurrency(custo)}
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-green-600 dark:text-green-400 whitespace-nowrap">
                        {formatCurrency(venda)}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-[#0F766E] dark:text-teal-400 whitespace-nowrap">
                        {formatCurrency(lucro)}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile List View */}
        <div className="block md:hidden divide-y divide-gray-100 dark:divide-slate-800/50">
          {loading ? (
            <div className="p-8 text-center text-gray-400">Carregando financeiro...</div>
          ) : servicos.length === 0 ? (
            <div className="p-8 text-center text-gray-400">Nenhum serviço registrado ainda.</div>
          ) : (
            currentServicos.map((serv) => {
              const venda = Number(serv.valor_venda) || 0;
              const custo = Number(serv.custo_producao) || 0;
              const lucro = venda - custo;
              const dt = new Date(serv.created_at).toLocaleDateString('pt-BR');

              return (
                <div key={serv.id} className="p-4 flex flex-col gap-2 hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div className="flex justify-between items-start gap-3">
                    <div className="min-w-0">
                      <p className="font-bold text-gray-900 dark:text-slate-100 text-[15px] truncate">{serv.produto_nome}</p>
                      <p className="text-[12px] text-gray-500 dark:text-slate-400 mt-0.5">{serv.cliente_nome} • {dt}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-bold text-green-600 dark:text-green-400 text-[15px] block">{formatCurrency(venda)}</span>
                      <span className="text-[11px] font-semibold text-[#0F766E] dark:text-teal-400">Lucro: {formatCurrency(lucro)}</span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
        
        {/* Pagination */}
        {totalPages > 1 && (
          <div className="px-6 py-5 border-t border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-[14px] text-gray-600 dark:text-slate-300 font-medium">
              Mostrando página <span className="font-bold text-gray-900 dark:text-white">{currentPage}</span> de <span className="font-bold text-gray-900 dark:text-white">{totalPages}</span>
            </p>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="flex items-center gap-1.5 px-4 h-10 rounded-xl font-semibold text-[14px] border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200 hover:border-[#F97316] hover:text-[#F97316] hover:bg-orange-50 dark:hover:bg-orange-900/20 disabled:opacity-50 disabled:hover:border-gray-200 disabled:hover:bg-white disabled:hover:text-gray-700 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" /> Anterior
              </button>
              
              <div className="flex items-center gap-1">
                <span className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#F97316] text-white font-bold text-[14px] shadow-sm shadow-orange-500/20">
                  {currentPage}
                </span>
              </div>

              <button
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="flex items-center gap-1.5 px-4 h-10 rounded-xl font-semibold text-[14px] border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-700 dark:text-slate-200 hover:border-[#F97316] hover:text-[#F97316] hover:bg-orange-50 dark:hover:bg-orange-900/20 disabled:opacity-50 disabled:hover:border-gray-200 disabled:hover:bg-white disabled:hover:text-gray-700 disabled:cursor-not-allowed transition-all shadow-sm"
              >
                Próximo <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
