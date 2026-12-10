"use client";

import React, { useEffect, useState, useRef } from "react";
import { X, ChevronDown, Info, Save, User, ImageIcon, Trash2, Camera } from "lucide-react";
import {
  listClientesResumo,
  createOrdemServico,
  uploadArteFile,
  type MockClienteResumo,
} from "@/lib/mockPrintDb";
import { useSearchParams, useRouter } from "next/navigation";
import { ImagePreviewModal } from "../../components/modals/image-preview-modal";

function ServicosContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [clients, setClients] = useState<MockClienteResumo[]>([]);
  const [selectedClient, setSelectedClient] = useState("");
  const [produto, setProduto] = useState("");
  const [quantidade, setQuantidade] = useState("1");
  const [valor, setValor] = useState("0");
  const [fornecedor, setFornecedor] = useState("");
  const [data, setData] = useState("");
  const [obs, setObs] = useState("");
  const [loading, setLoading] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  const [images, setImages] = useState<File[]>([]);

  const handleFilesSelected = (files: FileList | null) => {
    if (files && files.length > 0) {
      setImages(prev => [...prev, ...Array.from(files)]);
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const resetForm = () => {
    setSelectedClient("");
    setSearchQuery("");
    setProduto("");
    setQuantidade("1");
    setValor("0");
    setFornecedor("");
    setData("");
    setObs("");
    setImages([]);
  };

  const handleCancel = () => {
    const hasInput = Boolean(selectedClient || produto || (valor && valor !== "0") || fornecedor || data || obs || images.length > 0);
    if (hasInput) {
      resetForm();
    } else {
      router.push("/");
    }
  };

  useEffect(() => {
    const dataList = listClientesResumo();
    queueMicrotask(() => {
      setClients(dataList);
      const urlClientId = searchParams.get('cliente_id');
      const matched = urlClientId ? dataList.find(c => c.cliente_id === urlClientId) : null;
      if (matched) {
        setSelectedClient(matched.cliente_id);
        setSearchQuery(matched.cliente_nome);
      }
    });
  }, [searchParams]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const normalizeString = (str: string) => {
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  };

  const filteredClients = clients.filter(c => {
    const name = normalizeString(c.cliente_nome);
    const q = normalizeString(searchQuery);
    return name.includes(q);
  });

  const formatCurrency = (val: string) => {
    const num = parseFloat(val) || 0;
    return num.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  };

  const handleSave = async () => {
    const numericValor = parseFloat(String(valor).replace(',', '.')) || 0;
    if (!selectedClient || !produto.trim() || numericValor <= 0) {
      return alert("Selecione um cliente, informe o produto/serviço e um valor maior que zero.");
    }
    setLoading(true);
    try {
      const parsedDate =
        data && data.length === 10
          ? new Date(
              data.includes('/')
                ? `${data.split('/').reverse().join('-')}T12:00:00`
                : `${data}T12:00:00`
            ).toISOString()
          : null;

      const serviceData = createOrdemServico({
        cliente_id: selectedClient,
        produto_nome: produto,
        quantidade: parseInt(quantidade, 10) || 1,
        valor_venda: Number(numericValor.toFixed(2)),
        fornecedor: fornecedor || null,
        observacao: obs || null,
        data_entrega: parsedDate
      });

      if (images.length > 0) {
        for (const img of images) {
          await uploadArteFile(img, {
            cliente_id: selectedClient,
            servico_id: serviceData.id,
          });
        }
      }
      
      alert("Serviço salvo com sucesso!");
      resetForm();
    } catch (err: unknown) {
      console.error(err);
      alert("Erro ao salvar serviço");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[1200px] mx-auto pb-8 font-sans h-full flex flex-col">
      {/* Desktop Header */}
      <div className="hidden md:flex flex-col gap-6 md:flex-row md:items-center md:justify-between mb-8">
        <h1 className="text-[32px] font-bold tracking-tight text-gray-900 dark:text-slate-100">Registrar serviço</h1>
        <button
          type="button"
          onClick={handleCancel}
          className="flex items-center justify-center gap-2 h-[44px] px-4 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-slate-200 font-semibold text-[14px] hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" strokeWidth={2.5} />
          Cancelar
        </button>
      </div>

      {/* Steps */}
      <div className="border-b border-gray-100 dark:border-slate-700/50 pb-4 mb-8">
        <div className="flex items-center gap-3">
          <div className="w-6 h-6 rounded-full bg-[#F97316] text-white flex items-center justify-center text-[12px] font-bold">1</div>
          <span className="font-semibold text-[15px] text-gray-900 dark:text-slate-100">Dados do Serviço</span>
        </div>
        <div className="mt-4 w-40 h-[2px] bg-[#F97316]"></div>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Left Column - Form */}
        <div className="lg:w-[60%] space-y-6 md:p-8 md:bg-gray-100 dark:md:bg-slate-800 md:rounded-3xl md:border md:border-gray-100 dark:md:border-slate-700/50 md:shadow-[0_2px_10px_rgb(0,0,0,0.02)]">
          
          <div className="space-y-2">
            <label className="text-[13px] font-semibold text-gray-700 dark:text-slate-200">Cliente</label>
            <div className="relative">
              <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 dark:text-slate-500 z-10 pointer-events-none">
                <User className="w-5 h-5" strokeWidth={2} />
              </div>
              <div className="relative w-full" ref={dropdownRef}>
                <input
                  type="text"
                  placeholder="Selecione ou digite para pesquisar..."
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setIsDropdownOpen(true);
                    if (selectedClient) setSelectedClient("");
                  }}
                  onFocus={() => setIsDropdownOpen(true)}
                  className="w-full h-[52px] pl-12 pr-12 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 font-medium text-[15px] text-gray-900 dark:text-slate-100 focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316]"
                />
                
                <div className="absolute right-4 top-1/2 -translate-y-1/2 flex items-center gap-2 text-gray-400 dark:text-slate-500 pointer-events-none z-10">
                  <ChevronDown className={`w-4 h-4 transition-transform ${isDropdownOpen ? 'rotate-180' : ''}`} strokeWidth={2.5} />
                </div>

                {isDropdownOpen && (
                  <div className="absolute z-20 w-full mt-2 max-h-60 overflow-y-auto bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded-xl shadow-lg">
                    {filteredClients.length > 0 ? (
                      filteredClients.map(c => (
                        <div 
                          key={c.cliente_id}
                          className="px-4 py-3 cursor-pointer hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-900 dark:text-slate-100 border-b border-gray-100 dark:border-slate-700/50 last:border-0 text-[15px]"
                          onClick={() => {
                            setSelectedClient(c.cliente_id);
                            setSearchQuery(c.cliente_nome);
                            setIsDropdownOpen(false);
                          }}
                        >
                          {c.cliente_nome}
                        </div>
                      ))
                    ) : (
                      <div className="px-4 py-3 text-gray-500 dark:text-slate-400 text-[15px]">Nenhum cliente encontrado</div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[13px] font-semibold text-gray-700 dark:text-slate-200">Produto ou serviço</label>
            <div className="relative">
              <input 
                type="text" 
                value={produto}
                onChange={e => setProduto(e.target.value)}
                placeholder="Ex: Cartões de visita"
                className="w-full h-[52px] pl-4 pr-12 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 font-medium text-[15px] text-gray-900 dark:text-slate-100 focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316]"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-gray-700 dark:text-slate-200">Quantidade</label>
              <input 
                type="number" 
                value={quantidade}
                onChange={e => setQuantidade(e.target.value)}
                className="w-full h-[52px] px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 font-medium text-[15px] text-gray-900 dark:text-slate-100 focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-gray-700 dark:text-slate-200">Valor total</label>
              <input 
                type="number"
                step="0.01" 
                value={valor}
                onChange={e => setValor(e.target.value)}
                placeholder="0.00"
                className="w-full h-[52px] px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 font-medium text-[15px] text-gray-900 dark:text-slate-100 focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-gray-700 dark:text-slate-200">Data entrega <span className="text-gray-400 dark:text-slate-500 font-normal">(opcional)</span></label>
              <div className="relative">
                <input 
                  type="date" 
                  value={data}
                  onChange={e => setData(e.target.value)}
                  className="w-full h-[52px] px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 font-medium text-[15px] text-gray-900 dark:text-slate-100 focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316]"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-[13px] font-semibold text-gray-700 dark:text-slate-200">Fornecedor <span className="text-gray-400 dark:text-slate-500 font-normal">(opcional)</span></label>
              <div className="relative">
                <input 
                  type="text" 
                  value={fornecedor}
                  onChange={e => setFornecedor(e.target.value)}
                  placeholder="Ex: Gráfica parceira"
                  className="w-full h-[52px] px-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 font-medium text-[15px] text-gray-900 dark:text-slate-100 focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316]"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2 relative">
            <label className="text-[13px] font-semibold text-gray-700 dark:text-slate-200">Observação <span className="text-gray-400 dark:text-slate-500 font-normal">(opcional)</span></label>
            <textarea 
              rows={4}
              value={obs}
              onChange={e => setObs(e.target.value)}
              placeholder="Notas internas..."
              className="w-full p-4 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 font-medium text-[15px] text-gray-900 dark:text-slate-100 focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] resize-none"
            ></textarea>
          </div>

          {/* Imagens */}
          <div className="pt-2">
            <h3 className="text-[14px] font-semibold text-gray-700 dark:text-slate-200 flex items-center gap-1.5 mb-4">
              Artes e anexos <Info className="w-4 h-4 text-gray-400 dark:text-slate-500" strokeWidth={2} />
            </h3>
            
            {images.length > 0 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 mb-4">
                {images.map((img, index) => (
                  <div key={index} className="relative group aspect-square rounded-2xl overflow-hidden border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 cursor-pointer" onClick={() => setPreviewImageUrl(URL.createObjectURL(img))}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={URL.createObjectURL(img)} alt="preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removeImage(index); }}
                      className="absolute top-1 right-1 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-md z-10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="flex gap-3 mt-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex-1 md:w-full py-3 rounded-xl border border-gray-300 dark:border-slate-700 font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                >
                  <ImageIcon className="w-5 h-5" /> Escolher Arquivo
                </button>
                <button
                  type="button"
                  onClick={() => cameraInputRef.current?.click()}
                  className="md:hidden flex-1 py-3 rounded-xl border border-gray-300 dark:border-slate-700 font-semibold text-gray-700 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors flex items-center justify-center gap-2"
                >
                  <Camera className="w-5 h-5" /> Tirar Foto
                </button>
              </div>
              <input 
                ref={fileInputRef} 
                type="file" 
                multiple 
                accept="image/*"
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="hidden" 
              />
              <input 
                ref={cameraInputRef} 
                type="file" 
                multiple 
                accept="image/*"
                capture="environment"
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="hidden" 
              />
          </div>

        </div>

        {/* Right Column - Summary Panel (Hidden on Mobile in this view, usually placed at bottom) */}
        <div className="lg:w-[40%] flex flex-col gap-6">
          <div className="bg-gray-100 dark:bg-slate-800 p-6 md:p-8 rounded-3xl border border-gray-100 dark:border-slate-700/50 shadow-[0_2px_10px_rgb(0,0,0,0.02)] sticky top-6">
            <h3 className="text-[18px] font-bold text-gray-900 dark:text-slate-100 mb-6">Resumo do serviço</h3>
            
            <div className="space-y-6">
              <div>
                <p className="text-[13px] font-semibold text-gray-500 dark:text-slate-400 mb-2">Cliente</p>
                <div className="flex items-start gap-3">
                  <div className="mt-1 text-gray-400 dark:text-slate-500">
                    <User className="w-5 h-5" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="font-bold text-gray-900 dark:text-slate-100 text-[15px]">
                      {clients.find(c => c.cliente_id === selectedClient)?.cliente_nome || 'Selecione um cliente'}
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <p className="text-[13px] font-semibold text-gray-500 dark:text-slate-400 mb-1">Produto ou serviço</p>
                <p className="font-bold text-gray-900 dark:text-slate-100 text-[15px]">{produto || '...'}</p>
              </div>

              <div className="pt-5 border-t border-gray-100 dark:border-slate-700/50 space-y-4">
                <div className="flex justify-between items-center text-[14px]">
                  <span className="text-gray-700 dark:text-slate-200 font-semibold">Quantidade</span>
                  <span className="font-bold text-gray-900 dark:text-slate-100">{quantidade}</span>
                </div>
                <div className="flex justify-between items-center text-[14px]">
                  <span className="text-gray-700 dark:text-slate-200 font-semibold">Valor</span>
                  <span className="font-bold text-gray-900 dark:text-slate-100">{formatCurrency(valor)}</span>
                </div>
              </div>

              <div className="pt-5 border-t border-gray-100 dark:border-slate-700/50 flex justify-between items-center">
                <span className="font-bold text-gray-900 dark:text-slate-100 text-[18px]">Total</span>
                <span className="font-bold text-[#F97316] text-[24px]">{formatCurrency(valor)}</span>
              </div>

              <button 
                onClick={handleSave}
                disabled={loading}
                className="w-full h-[52px] bg-[#F97316] hover:bg-[#EA580C] text-white font-bold text-[16px] rounded-xl flex items-center justify-center gap-2 transition-colors mt-6 shadow-sm disabled:opacity-50"
              >
                <Save className="w-5 h-5" strokeWidth={2.5} />
                {loading ? 'Salvando...' : 'Salvar serviço'}
              </button>
            </div>
          </div>
        </div>

      </div>
      
      {previewImageUrl && (
        <ImagePreviewModal
          isOpen={true}
          imageUrl={previewImageUrl}
          onClose={() => setPreviewImageUrl(null)}
        />
      )}
    </div>
  );
}

export default function ServicosPage() {
  return (
    <React.Suspense fallback={<div className="p-8 text-center text-gray-500">Carregando...</div>}>
      <ServicosContent />
    </React.Suspense>
  );
}
