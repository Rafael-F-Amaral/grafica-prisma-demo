import React, { useState, useRef, DragEvent, useEffect } from "react";
import { X, Calendar, Info, Package, MapPin, DollarSign, PenTool, ImageIcon, Trash2, Camera } from "lucide-react";
import { createOrdemServico, updateOrdemServico, uploadArteFile } from "@/lib/mockPrintDb";
import { ImagePreviewModal } from "./image-preview-modal";

interface NewServiceModalProps {
  clientId: string;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: {
    id?: string;
    produto_nome?: string;
    quantidade?: number;
    custo_producao?: number;
    valor_venda?: number;
    fornecedor?: string | null;
    data_entrega?: string | null;
    observacao?: string | null;
  };
}

export function NewServiceModal({ clientId, onClose, onSuccess, initialData }: NewServiceModalProps) {
  const [produto, setProduto] = useState("");
  const [quantidade, setQuantidade] = useState("1");
  const [custo, setCusto] = useState("0");
  const [valor, setValor] = useState("0");
  const [fornecedor, setFornecedor] = useState("");
  const [data, setData] = useState("");
  const [obs, setObs] = useState("");
  const [loading, setLoading] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  
  const [images, setImages] = useState<File[]>([]);
  const [createdServiceId, setCreatedServiceId] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (initialData) {
      queueMicrotask(() => {
        setProduto(initialData.produto_nome || "");
        setQuantidade(String(initialData.quantidade || "1"));
        setCusto(String((initialData.custo_producao || 0) * 100));
        setValor(String((initialData.valor_venda || 0) * 100));
        setFornecedor(initialData.fornecedor || "");
        if (initialData.data_entrega) {
          const d = new Date(initialData.data_entrega);
          setData(`${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth()+1).padStart(2, '0')}/${d.getFullYear()}`);
        } else {
          setData("");
        }
        setObs(initialData.observacao || "");
      });
    }
  }, [initialData]);

  const handleFilesSelected = (files: FileList | null) => {
    if (files && files.length > 0) {
      setImages(prev => [...prev, ...Array.from(files)]);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDraggingOver(false);
    handleFilesSelected(e.dataTransfer.files);
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const formatCurrency = (val: string) => {
    const num = parseFloat(val) || 0;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(num / 100);
  };

  const handleCurrencyChange = (setter: React.Dispatch<React.SetStateAction<string>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/\D/g, '');
    setter(val);
  };

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value.replace(/\D/g, '');
    if (val.length > 2) val = val.substring(0,2) + '/' + val.substring(2);
    if (val.length > 5) val = val.substring(0,5) + '/' + val.substring(5,9);
    setData(val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!produto || !valor) return alert("Preencha os campos obrigatórios");
    setLoading(true);

    try {
      const realValue = (parseFloat(valor) / 100).toFixed(2);
      const realCusto = (parseFloat(custo) / 100).toFixed(2);
      
      let finalDate = null;
      if (data && data.length === 10) {
        finalDate = new Date(data.split('/').reverse().join('-')).toISOString();
      }

      let serviceId = initialData?.id || createdServiceId;
      const payload = {
        cliente_id: clientId,
        produto_nome: produto,
        quantidade: parseInt(quantidade) || 1,
        valor_venda: parseFloat(realValue) || 0,
        custo_producao: parseFloat(realCusto) || 0,
        fornecedor: fornecedor || null,
        observacao: obs || null,
        data_entrega: finalDate
      };

      if (serviceId) {
        updateOrdemServico(serviceId, payload);
      } else {
        const serviceData = createOrdemServico(payload);
        serviceId = serviceData.id;
        setCreatedServiceId(serviceId);
      }

      if (images.length > 0 && serviceId) {
        for (const img of images) {
          await uploadArteFile(img, {
            cliente_id: clientId,
            servico_id: serviceId,
          });
        }
      }

      onSuccess();
      onClose();
    } catch (err: unknown) {
      console.error(err);
      alert("Erro ao salvar serviço");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl shadow-xl border border-gray-100 dark:border-slate-800 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center shrink-0">
          <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">{initialData ? 'Editar Serviço' : 'Novo Serviço'}</h2>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <form id="new-service-form" onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">Nome do Produto / Serviço *</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Package className="w-4 h-4" />
                </div>
                <input 
                  type="text" 
                  value={produto}
                  onChange={e => setProduto(e.target.value)}
                  placeholder="Ex: Bloco de Pedido 2 Vias"
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] text-gray-900 dark:text-slate-100"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">Quantidade *</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <PenTool className="w-4 h-4" />
                  </div>
                  <input 
                    type="number" 
                    min="1"
                    value={quantidade}
                    onChange={e => setQuantidade(e.target.value)}
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] text-gray-900 dark:text-slate-100"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 text-nowrap">Custo Produção (R$)</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <input 
                    type="text" 
                    value={formatCurrency(custo)}
                    onChange={handleCurrencyChange(setCusto)}
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm font-medium focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700 dark:text-slate-300 text-nowrap">Valor Venda (R$) *</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <DollarSign className="w-4 h-4" />
                  </div>
                  <input 
                    type="text" 
                    value={formatCurrency(valor)}
                    onChange={handleCurrencyChange(setValor)}
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm font-medium focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] text-gray-900 dark:text-slate-100"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">Fornecedor</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <input 
                    type="text" 
                    value={fornecedor}
                    onChange={e => setFornecedor(e.target.value)}
                    placeholder="Futura Imprints, etc"
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>
              
              <div className="space-y-1.5">
                <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">Data Entrega Prev.</label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <input 
                    type="text" 
                    value={data}
                    onChange={handleDateChange}
                    placeholder="DD/MM/AAAA"
                    className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] text-gray-900 dark:text-slate-100"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">Observações Internas</label>
              <div className="relative">
                <div className="absolute left-3 top-3 text-gray-400">
                  <Info className="w-4 h-4" />
                </div>
                <textarea 
                  value={obs}
                  onChange={e => setObs(e.target.value)}
                  placeholder="Detalhes do pedido, entrega, frete..."
                  rows={3}
                  className="w-full pl-10 pr-3 py-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] text-gray-900 dark:text-slate-100 resize-none"
                />
              </div>
            </div>

            {/* Imagens */}
            <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-slate-800">
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">Artes do Serviço (Opcional)</label>
              
              {images.length > 0 && (
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 mb-3">
                  {images.map((img, index) => (
                    <div key={index} className="relative group aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700 bg-gray-100 dark:bg-slate-800 cursor-pointer" onClick={() => setPreviewImageUrl(URL.createObjectURL(img))}>
                      <img src={URL.createObjectURL(img)} alt="preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); removeImage(index); }}
                        className="absolute top-1 right-1 p-1 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-md z-10"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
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
                accept="image/*" 
                capture="environment"
                onChange={(e) => handleFilesSelected(e.target.files)} 
                className="hidden" 
              />
            </div>
          </form>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 dark:border-slate-800 flex justify-end gap-3 shrink-0">
          <button 
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl font-medium text-gray-600 dark:text-slate-300 hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancelar
          </button>
          <button 
            type="submit"
            form="new-service-form"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl font-semibold bg-[#F97316] text-white hover:bg-[#EA580C] disabled:opacity-50 transition-colors flex items-center gap-2"
          >
            {loading ? "Salvando..." : (initialData ? "Salvar Alterações" : "Salvar Serviço")}
          </button>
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
