"use client";

import React, { useState, useEffect, useMemo } from "react";
import { Search, Plus, Phone, Mail, MapPin, MoreVertical, ChevronRight, UserPlus, ReceiptText, ChevronLeft, Trash2 } from "lucide-react";
import {
  listClientesResumo,
  deleteOrdemServico,
  deleteCliente,
  uploadArteFile,
  deleteArte,
  listOrdensServico,
  listArtes,
  type MockClienteResumo,
  type MockOrdemServico,
  type MockArte,
} from "@/lib/mockPrintDb";
import { useSearchParams, useRouter, usePathname } from "next/navigation";
import { NewClientModal } from "../../components/modals/new-client-modal";
import { NewServiceModal } from "../../components/modals/new-service-modal";
import Image from 'next/image';
import { ServiceDetailsModal } from "../../components/modals/service-details-modal";
import { ImagePreviewModal } from "../../components/modals/image-preview-modal";
import { ConfirmModal } from "../../components/modals/confirm-modal";

function ClientesContent() {
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [selectedServiceForDetails, setSelectedServiceForDetails] = useState<string | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<string | null>(null);
  const [clientToDelete, setClientToDelete] = useState<string | null>(null);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [clients, setClients] = useState<MockClienteResumo[]>([]);
  const [services, setServices] = useState<MockOrdemServico[]>([]);
  const [arts, setArts] = useState<MockArte[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingDetails, setLoadingDetails] = useState(false);

  // Search and Pagination states
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<MockClienteResumo | null>(null);
  const [editingService, setEditingService] = useState<MockOrdemServico | null>(null);
  const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);
  const [uploadingArte, setUploadingArte] = useState(false);
  
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const cameraInputRef = React.useRef<HTMLInputElement>(null);
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (searchParams.get('new') === 'true') {
      queueMicrotask(() => setIsModalOpen(true));
      // Clean up the URL so it doesn't reopen on refresh, without triggering Next.js routing cycle
      window.history.replaceState(null, '', pathname);
    }
  }, [searchParams, pathname]);

  useEffect(() => {
    fetchClients();
  }, []);

  useEffect(() => {
    if (selectedClientId) {
      fetchClientDetails(selectedClientId);
    }
  }, [selectedClientId]);

  async function fetchClients() {
    setLoading(true);
    try {
      const data = listClientesResumo();
      setClients(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const confirmDeleteService = async (serviceId: string) => {
    try {
      deleteOrdemServico(serviceId);
      setServices(prev => prev.filter(s => s.id !== serviceId));
      fetchClients();
      setServiceToDelete(null);
    } catch (err: unknown) {
      console.error(err);
      alert("Erro ao excluir serviço");
    }
  };

  const confirmDeleteClient = async (clientId: string) => {
    try {
      deleteCliente(clientId);
      setSelectedClientId(null);
      fetchClients();
      setClientToDelete(null);
    } catch (err: unknown) {
      console.error("ERRO COMPLETO:", err);
      alert("Erro ao excluir cliente");
    }
  };

  const handleDirectUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !selectedClientId) return;
    setUploadingArte(true);
    try {
      await uploadArteFile(files[0], { cliente_id: selectedClientId });
      fetchClientDetails(selectedClientId);
    } catch (err: unknown) {
      console.error(err);
      alert("Erro ao enviar foto");
    } finally {
      setUploadingArte(false);
    }
  };

  const handleDeleteArte = async (arteId: string, _storagePath: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Tem certeza que deseja excluir esta imagem?")) return;
    
    try {
      deleteArte(arteId);
      if (selectedClientId) fetchClientDetails(selectedClientId);
    } catch (err: unknown) {
      console.error(err);
      alert("Erro ao excluir imagem");
    }
  };

  async function fetchClientDetails(clientId: string) {
    setLoadingDetails(true);
    try {
      setServices(listOrdensServico({ clienteId: clientId }));
      setArts(listArtes({ clienteId: clientId }));
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDetails(false);
    }
  }

  // Filter clients logic
  const filteredClients = useMemo(() => {
    if (!searchQuery) return clients;
    
    // Normalize string to ignore accents and case
    const normalize = (str: string) => 
      str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      
    const query = normalize(searchQuery);
    
    return clients.filter(c => {
      const nome = normalize(c.cliente_nome || "");
      const fone = normalize(c.telefone || "");
      return nome.includes(query) || fone.includes(query);
    });
  }, [clients, searchQuery]);

  // Pagination logic
  const totalPages = Math.ceil(filteredClients.length / itemsPerPage);
  const paginatedClients = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredClients.slice(start, start + itemsPerPage);
  }, [filteredClients, currentPage]);

  function getInitials(name: string) {
    if (!name) return 'C';
    // Remove extra spaces and split
    const parts = name.trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return name.substring(0, 2).toUpperCase();
  }

  function getColorClass(name: string) {
    const colors = [
      'bg-pink-100 text-pink-600',
      'bg-[#E1F0DA] text-[#719E5A]',
      'bg-[#D3E8E1] text-[#4A8F7B]',
      'bg-[#EAE4F2] text-[#8B74B4]',
      'bg-[#FDF3D5] text-[#D4A32D]',
      'bg-[#E4F0F9] text-[#699EC9]',
      'bg-[#FCECD9] text-[#DF8E45]',
      'bg-[#DCF3EB] text-[#55AD8B]'
    ];
    let sum = 0;
    const safeName = name || "C";
    for(let i=0; i<safeName.length; i++) sum += safeName.charCodeAt(i);
    return colors[sum % colors.length];
  }

  return (
    <div className="w-full max-w-[1200px] mx-auto pb-8 font-sans h-full flex flex-col">
      {/* Desktop Header */}
      <div className="hidden md:flex flex-col gap-6 md:flex-row md:items-center md:justify-between mb-8">
        <h1 className="text-[32px] font-bold tracking-tight text-gray-900 dark:text-slate-100">Clientes</h1>
      </div>

      {/* Toolbar */}
      <div className={`${selectedClientId ? 'hidden lg:flex' : 'flex'} flex-col md:flex-row gap-4 mb-6`}>
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-slate-500" />
          <input 
            type="text" 
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setCurrentPage(1);
            }}
            placeholder="Buscar clientes ou telefone..." 
            className="w-full h-[48px] pl-11 pr-4 rounded-2xl border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-[15px] shadow-sm focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] transition-all text-gray-900 dark:text-slate-100 placeholder:text-gray-400"
          />
        </div>
        <div className="flex gap-3 w-full md:w-auto mt-2 md:mt-0">
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex-1 md:flex-none flex items-center justify-center gap-2 h-[48px] px-6 rounded-2xl bg-[#F97316] text-white font-semibold text-[15px] hover:bg-[#EA580C] transition-colors shadow-sm"
          >
            <Plus className="w-5 h-5" strokeWidth={2.5} />
            Novo cliente
          </button>
        </div>
      </div>

      {/* Main Content Split */}
      <div className="flex-1 flex flex-col lg:flex-row gap-6 min-h-0">
        
        {/* Left Column - List */}
        <div className={`${selectedClientId ? 'hidden lg:flex lg:w-[45%]' : 'flex lg:w-full'} flex-col bg-white dark:bg-slate-900 rounded-3xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden transition-all duration-300`}>
          
          <div className="hidden md:grid grid-cols-[2fr_100px_1.5fr_30px] gap-4 px-6 py-4 border-b border-gray-200 dark:border-slate-800 text-[14px] font-bold text-gray-900 dark:text-gray-100">
            <div>Cliente</div>
            <div className="text-center">Serviços</div>
            <div className="text-center">Último serviço</div>
            <div></div>
          </div>

          <div className="md:hidden px-6 py-4 flex items-center justify-between border-b border-gray-200 dark:border-slate-800">
            <span className="text-[16px] font-bold text-gray-900 dark:text-slate-100">Clientes</span>
            <span className="text-[13px] font-semibold text-[#F97316]">
              {filteredClients.length} encontrados
            </span>
          </div>
          
          <div className="flex-1 overflow-y-auto [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
            {loading ? (
              <div className="p-8 text-center text-gray-400 dark:text-slate-500">Carregando clientes...</div>
            ) : paginatedClients.length === 0 ? (
              <div className="p-8 text-center text-gray-400 dark:text-slate-500">Nenhum cliente encontrado.</div>
            ) : paginatedClients.map((client, index) => {
              const isActive = selectedClientId === client.cliente_id;
              
              let dtServico = '-';
              if (client.ultimo_servico_data) {
                const d = new Date(client.ultimo_servico_data);
                dtServico = d.toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
              }
              
              return (
                <div 
                  key={client.cliente_id} 
                  onClick={() => setSelectedClientId(isActive ? null : client.cliente_id)}
                  className={`grid grid-cols-1 md:grid-cols-[2fr_100px_1.5fr_30px] gap-4 px-6 py-4 items-center border-l-[4px] border-b border-gray-200 dark:border-slate-800 cursor-pointer transition-colors relative ${isActive ? 'border-l-[#F97316] bg-orange-50/50 dark:bg-slate-800/80' : 'border-l-transparent hover:bg-gray-50 dark:hover:bg-slate-800/50 bg-transparent'}`}
                >
                  <div className="flex items-center gap-4 min-w-0">

                    <div className="min-w-0 flex-1">
                      <h4 className="font-bold text-gray-900 dark:text-slate-100 text-[14px] truncate">{client.cliente_nome}</h4>
                      <p className="text-[13px] text-gray-500 dark:text-slate-400 mt-0.5">{client.telefone || 'Sem telefone'}</p>
                    </div>
                  </div>
                  <div className="hidden md:block text-center font-bold text-gray-700 dark:text-slate-200 text-[14px]">{client.total_servicos || 0}</div>
                  <div className="hidden md:flex flex-col items-center justify-center text-center min-w-0">
                    <p className="text-[14px] text-gray-700 dark:text-slate-200 font-semibold line-clamp-2 leading-snug">{client.ultimo_servico_nome || '-'}</p>
                    <p className="text-[12px] text-gray-400 dark:text-slate-500 mt-1">{dtServico}</p>
                  </div>
                  
                  {/* Mobile Services count (visible only on mobile) */}
                  <div className="md:hidden absolute right-6 flex flex-col items-end">
                     <p className="text-[14px] font-bold text-gray-700 dark:text-slate-200">{client.total_servicos || 0}</p>
                     <p className="text-[11px] text-gray-400 dark:text-slate-500">serviços</p>
                     <ChevronRight className="w-4 h-4 text-gray-300 dark:text-slate-600 absolute -right-5 top-1/2 -translate-y-1/2" />
                  </div>
                  
                  <div className="hidden md:flex justify-end">
                    <ChevronRight className={`w-5 h-5 ${isActive ? 'text-[#F97316]' : 'text-gray-300 dark:text-slate-600'}`} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          {!loading && totalPages > 1 && (
            <div className="px-6 py-5 border-t border-gray-200 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4">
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

        {/* Right Column - Details */}
        {selectedClientId && (() => {
          const client = clients.find(c => c.cliente_id === selectedClientId);
          if (!client) return null;
          
          return (
            <div className="w-full lg:w-[55%] flex flex-col bg-white dark:bg-slate-900 rounded-3xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
              
              <div className="p-6 md:p-8 border-b border-gray-200 dark:border-slate-800">
                {/* Mobile Back Button */}
                <button 
                  onClick={() => setSelectedClientId(null)}
                  className="lg:hidden flex items-center justify-center gap-2 text-white mb-6 font-semibold bg-[#F97316] hover:bg-[#EA580C] px-4 py-3 rounded-xl transition-colors shadow-sm w-full"
                >
                  <ChevronLeft className="w-5 h-5" />
                  Voltar para lista
                </button>
                
                <div className="flex justify-between items-start mb-6">
                  <div className="flex items-center gap-5">

                    <div>
                      <h2 className="text-[24px] font-bold text-gray-900 dark:text-slate-100 mb-3">{client.cliente_nome}</h2>
                      <div className="flex flex-col md:flex-row gap-2 md:gap-6">
                        <span className="inline-flex w-fit items-center gap-2 text-[15px] text-[#F97316] font-semibold bg-orange-50 dark:bg-[#F97316]/10 px-4 py-1.5 rounded-full border border-orange-100 dark:border-[#F97316]/20">
                          <Phone className="w-4 h-4"/> {client.telefone || 'Sem telefone'}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-start gap-8">
                    <div className="hidden md:flex flex-col items-end pt-1 text-right">
                      <p className="text-[11px] text-gray-500 dark:text-slate-400 font-bold uppercase tracking-wider">Receita total</p>
                      <p className="text-[22px] font-black text-gray-900 dark:text-slate-100 leading-tight mt-1">
                        {services.reduce((acc, curr) => acc + (curr.valor_venda || 0), 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                      </p>
                      <p className="text-[13px] text-gray-400 dark:text-slate-500 mt-1 font-medium">{client.total_servicos || 0} serviços concluídos</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="flex flex-col md:flex-row md:items-center md:justify-center gap-3 py-6 md:py-8 w-full border-b border-gray-200 dark:border-slate-800 px-6 md:px-8">
                <button 
                  onClick={() => setIsServiceModalOpen(true)}
                  className="w-full md:w-auto px-6 h-[44px] rounded-xl bg-[#F97316] text-white font-semibold text-[15px] hover:bg-[#EA580C] transition-colors flex items-center justify-center gap-2 shadow-sm"
                >
                  <Plus className="w-5 h-5" strokeWidth={2.5} />
                  Registrar serviço
                </button>
                <button 
                  onClick={() => { setEditingClient(client); setIsModalOpen(true); }}
                  className="w-full md:w-auto px-6 h-[44px] rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-300 font-semibold text-[15px] hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors flex items-center justify-center shadow-sm"
                >
                  Editar Perfil
                </button>
                <button 
                  onClick={() => setClientToDelete(client.cliente_id)}
                  className="w-full md:w-auto px-6 h-[44px] rounded-xl bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-500 font-semibold text-[15px] hover:bg-red-100 dark:hover:bg-red-500/20 transition-colors flex items-center justify-center gap-2 shadow-sm"
                  title="Excluir Cliente"
                >
                  <Trash2 className="w-4 h-4" /> Excluir Cliente
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                
                {/* Artes Recentes */}
                <div>
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
                    <h3 className="text-[16px] font-bold text-gray-900 dark:text-slate-100">Artes recentes</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadingArte}
                        className="px-3 py-2 md:py-1.5 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300 text-[13px] font-bold rounded-xl transition-colors flex-1 md:flex-none flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <Plus className="w-4 h-4" /> Arquivo
                      </button>
                      <button
                        onClick={() => cameraInputRef.current?.click()}
                        disabled={uploadingArte}
                        className="md:hidden px-3 py-2 md:py-1.5 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 text-gray-700 dark:text-slate-300 text-[13px] font-bold rounded-xl transition-colors flex-1 md:flex-none flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        {uploadingArte ? "Enviando..." : <>Tirar Foto</>}
                      </button>
                    </div>
                  </div>
                  <input type="file" ref={fileInputRef} accept="image/*" className="hidden" onChange={(e) => handleDirectUpload(e.target.files)} />
                  <input type="file" ref={cameraInputRef} accept="image/*" capture="environment" className="hidden" onChange={(e) => handleDirectUpload(e.target.files)} />
                  <div className="flex md:grid md:grid-cols-5 gap-3 overflow-x-auto pb-4 md:pb-0 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
                    {loadingDetails ? <span className="text-[13px] text-gray-400 dark:text-slate-500">Carregando...</span> : arts.length === 0 ? <span className="text-[13px] text-gray-400 dark:text-slate-500">Nenhuma arte salva</span> : arts.slice(0,5).map((arte, i) => (
                      <div 
                        key={i} 
                        className="flex flex-col min-w-[120px] md:min-w-0 group cursor-pointer"
                        onClick={() => setPreviewImageUrl(arte.storage_path)}
                      >
                        <div className="aspect-[3/4] w-full rounded-2xl bg-gray-100 dark:bg-slate-800 mb-2 overflow-hidden border border-gray-100 dark:border-slate-700/50 shadow-sm relative">
                          <Image 
                            src={arte.storage_path} 
                            alt={`Arte ${i}`}
                            width={200}
                            height={200}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                          />
                          <button 
                            onClick={(e) => handleDeleteArte(arte.id, arte.storage_path, e)}
                            className="absolute top-2 right-2 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-md z-10"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <h4 className="font-bold text-[12px] text-gray-700 dark:text-slate-200 line-clamp-1 group-hover:text-[#F97316] transition-colors">{arte.ordem_servico?.produto_nome || 'Arte'}</h4>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Histórico de serviços */}
                <div>
                  <h3 className="text-[16px] font-bold text-gray-900 dark:text-slate-100 mb-6">Histórico de serviços</h3>
                  
                  <div className="relative pl-10 space-y-5">
                    {/* Vertical Timeline Line */}
                    <div className="absolute left-[19px] top-6 bottom-4 w-[2px] bg-orange-100 dark:bg-[#F97316]/20"></div>

                    {loadingDetails ? <span className="text-[13px] text-gray-400 dark:text-slate-500">Carregando...</span> : services.length === 0 ? <span className="text-[13px] text-gray-400 dark:text-slate-500">Nenhum serviço</span> : services.map((item, i) => {
                      const dt = new Date(item.created_at).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
                      const price = (item.valor_venda || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
                      
                      return (
                        <div 
                          key={item.id} 
                          onClick={() => setSelectedServiceForDetails(item.id)}
                          className="relative flex items-center justify-between group cursor-pointer bg-white dark:bg-slate-900 border border-gray-100 hover:border-orange-200 dark:border-slate-800 rounded-2xl p-4 shadow-sm transition-all hover:shadow-md"
                        >
                          {/* Timeline Dot Icon */}
                          <div className="absolute -left-[33px] top-1/2 -translate-y-1/2 w-6 h-6 bg-white dark:bg-slate-900 rounded-full border-[2.5px] border-[#F97316] flex items-center justify-center z-10 shadow-sm">
                            <div className="w-2 h-2 rounded-full bg-[#F97316]"></div>
                          </div>
                          
                          <div className="flex-1 min-w-0 pr-4">
                            <h4 className="font-bold text-[15px] text-gray-900 dark:text-slate-100 group-hover:text-[#F97316] transition-colors truncate">{item.produto_nome}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <p className="text-[13px] font-medium text-gray-500 dark:text-slate-400">{dt}</p>
                            </div>
                          </div>
                          
                          <div className="hidden md:flex flex-col items-start w-32 border-l border-gray-100 dark:border-slate-800 pl-4">
                            <p className="text-[15px] font-bold text-gray-700 dark:text-slate-200">{item.quantidade} <span className="text-[12px] font-medium text-gray-400">un.</span></p>
                            <p className="text-[12px] text-gray-400 dark:text-slate-500 truncate w-full mt-0.5">{item.fornecedor || 'Sem fornecedor'}</p>
                          </div>
                          
                          <div className="flex flex-col items-end w-28 md:border-l border-gray-100 dark:border-slate-800 md:pl-4">
                            <div className="text-[15px] font-bold text-gray-900 dark:text-slate-100">{price}</div>
                            {/* Mobile description */}
                            <p className="md:hidden text-[12px] font-bold text-gray-500 mt-1">{item.quantidade} un.</p>
                          </div>
                          
                          <div className="flex items-center gap-1 pl-2">
                            <button
                              onClick={(e) => { e.stopPropagation(); setServiceToDelete(item.id); }}
                              className="p-1.5 rounded-lg text-red-500 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-500/10 transition-colors"
                              title="Excluir serviço"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                            <ChevronRight className="w-5 h-5 text-gray-300 dark:text-slate-600 group-hover:text-[#F97316] transition-colors" />
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
                
              </div>
            </div>
          );
        })()}

      </div>

      <NewClientModal
        isOpen={isModalOpen}
        initialData={editingClient ?? undefined}
        onClose={() => {
          setIsModalOpen(false);
          setEditingClient(null);
        }}
        onSuccess={() => {
          fetchClients();
        }}
      />

      {isServiceModalOpen && selectedClientId && (
        <NewServiceModal
          clientId={selectedClientId}
          initialData={editingService ?? undefined}
          onClose={() => {
            setIsServiceModalOpen(false);
            setEditingService(null);
          }}
          onSuccess={() => {
            fetchClientDetails(selectedClientId);
            fetchClients(); // Update list too (last service might have changed)
          }}
        />
      )}

      {selectedServiceForDetails && (
        <ServiceDetailsModal
          serviceId={selectedServiceForDetails}
          onClose={() => setSelectedServiceForDetails(null)}
          onEdit={(service) => {
            setEditingService(service);
            setIsServiceModalOpen(true);
            setSelectedServiceForDetails(null); // Close details modal when editing
          }}
        />
      )}

      <ImagePreviewModal
        isOpen={!!previewImageUrl}
        onClose={() => setPreviewImageUrl(null)}
        imageUrl={previewImageUrl}
      />

      <ConfirmModal
        isOpen={!!serviceToDelete}
        title="Excluir Serviço"
        description="Tem certeza que deseja excluir este serviço? Esta ação não pode ser desfeita e todas as informações associadas serão perdidas."
        confirmText="Excluir"
        onConfirm={() => { if (serviceToDelete) confirmDeleteService(serviceToDelete); }}
        onCancel={() => setServiceToDelete(null)}
      />

      <ConfirmModal
        isOpen={!!clientToDelete}
        title="Excluir Cliente"
        description="Tem certeza que deseja excluir este cliente? Todos os serviços e fotos associados serão apagados permanentemente."
        confirmText="Excluir Cliente"
        onConfirm={() => { if (clientToDelete) confirmDeleteClient(clientToDelete); }}
        onCancel={() => setClientToDelete(null)}
      />
    </div>
  );
}

export default function ClientesPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-gray-500">Carregando...</div>}>
      <ClientesContent />
    </React.Suspense>
  );
}
