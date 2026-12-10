import React, { useState, useEffect } from 'react';
import { X, Calendar, DollarSign, PenTool, Image as ImageIcon, MapPin, Info, Tag, Trash2, UploadCloud, Camera } from 'lucide-react';
import {
  getOrdemServicoById,
  listArtes,
  uploadArteFile,
  deleteArte,
  type MockOrdemServico,
  type MockArte,
} from "@/lib/mockPrintDb";
import { ImagePreviewModal } from './image-preview-modal';
import Image from 'next/image';

interface ServiceDetailsModalProps {
  serviceId: string;
  onClose: () => void;
  onEdit?: (service: MockOrdemServico) => void;
}

export function ServiceDetailsModal({ serviceId, onClose, onEdit }: ServiceDetailsModalProps) {
  const [service, setService] = useState<MockOrdemServico | null>(null);
  const [artes, setArtes] = useState<MockArte[]>([]);
  const [loading, setLoading] = useState(true);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const cameraInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    async function fetchService() {
      try {
        const data = getOrdemServicoById(serviceId);
        setService(data);
        setArtes(listArtes({ servicoId: serviceId }));
      } catch (err) {
        console.error("fetchService failed:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchService();
  }, [serviceId]);

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !service) return;
    setUploadingPhoto(true);
    try {
      const artData = await uploadArteFile(files[0], {
        cliente_id: service.cliente_id,
        servico_id: serviceId,
      });
      setArtes(prev => [...prev, artData]);
    } catch (err: unknown) {
      console.error(err);
      alert("Erro ao enviar foto");
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleDeleteArte = async (arteId: string, _storagePath: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm("Tem certeza que deseja excluir esta imagem?")) return;
    
    try {
      deleteArte(arteId);
      setArtes(prev => prev.filter(a => a.id !== arteId));
    } catch (err: unknown) {
      console.error(err);
      alert("Erro ao excluir imagem");
    }
  };

  if (loading || !service) {
    return (
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl shadow-xl border border-gray-100 dark:border-slate-800 flex items-center justify-center h-[300px]">
          <span className="text-gray-400 font-medium animate-pulse">Carregando detalhes...</span>
        </div>
      </div>
    );
  }

  const dt = service.data_entrega ? new Date(service.data_entrega).toLocaleDateString('pt-BR') : 'Não informada';
  const valorVenda = (service.valor_venda || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const custo = (service.custo_producao || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <>
      <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
        <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-2xl shadow-xl border border-gray-100 dark:border-slate-800 overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center shrink-0 bg-gray-50/50 dark:bg-slate-800/50">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-[18px] font-bold text-gray-900 dark:text-slate-100">{service.produto_nome}</h2>
              {onEdit && (
                <button 
                  onClick={() => onEdit(service)}
                  className="px-3 py-1 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 text-gray-700 dark:text-slate-200 text-[12px] font-bold rounded-lg transition-colors flex items-center gap-1.5"
                >
                  <PenTool className="w-3.5 h-3.5" /> Editar
                </button>
              )}
            </div>
            <p className="text-[13px] font-medium text-gray-500 dark:text-slate-400 mt-1">
              Adicionado em {new Date(service.created_at).toLocaleDateString('pt-BR')}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        {/* Body */}
        <div className="p-6 overflow-y-auto space-y-8">
          
          {/* Main Info Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-700/50">
              <div className="flex items-center gap-2 text-gray-500 dark:text-slate-400 mb-1.5">
                <PenTool className="w-4 h-4" />
                <span className="text-[12px] font-semibold uppercase tracking-wider">Qtd</span>
              </div>
              <p className="text-[16px] font-bold text-gray-900 dark:text-slate-100">{service.quantidade} un.</p>
            </div>
            
            <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-700/50">
              <div className="flex items-center gap-2 text-gray-500 dark:text-slate-400 mb-1.5">
                <Calendar className="w-4 h-4" />
                <span className="text-[12px] font-semibold uppercase tracking-wider">Entrega</span>
              </div>
              <p className="text-[15px] font-bold text-gray-900 dark:text-slate-100">{dt}</p>
            </div>

            <div className="bg-gray-50 dark:bg-slate-800/50 p-4 rounded-2xl border border-gray-100 dark:border-slate-700/50">
              <div className="flex items-center gap-2 text-orange-500/70 mb-1.5">
                <Tag className="w-4 h-4" />
                <span className="text-[12px] font-semibold uppercase tracking-wider">Custo</span>
              </div>
              <p className="text-[15px] font-bold text-gray-900 dark:text-slate-100">{custo}</p>
            </div>

            <div className="bg-green-50 dark:bg-green-900/10 p-4 rounded-2xl border border-green-100 dark:border-green-800/20">
              <div className="flex items-center gap-2 text-green-600 dark:text-green-500 mb-1.5">
                <DollarSign className="w-4 h-4" />
                <span className="text-[12px] font-semibold uppercase tracking-wider">Venda</span>
              </div>
              <p className="text-[16px] font-bold text-green-700 dark:text-green-400">{valorVenda}</p>
            </div>
          </div>

          {/* Details Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Fornecedor */}
            <div className="space-y-3">
              <h4 className="text-[13px] font-bold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-400" />
                Fornecedor
              </h4>
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700/50">
                <p className="text-[14px] text-gray-700 dark:text-slate-300 font-medium">
                  {service.fornecedor || "Nenhum fornecedor informado."}
                </p>
              </div>
            </div>
            
            {/* Observações */}
            <div className="space-y-3">
              <h4 className="text-[13px] font-bold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <Info className="w-4 h-4 text-gray-400" />
                Observações
              </h4>
              <div className="p-4 rounded-2xl bg-gray-50 dark:bg-slate-800 border border-gray-100 dark:border-slate-700/50">
                <p className="text-[14px] text-gray-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
                  {service.observacao || "Nenhuma observação interna."}
                </p>
              </div>
            </div>
          </div>

          {/* Artes e Anexos */}
          <div className="space-y-3 pt-2">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2">
              <h4 className="text-[13px] font-bold text-gray-900 dark:text-slate-100 flex items-center gap-2">
                <ImageIcon className="w-4 h-4 text-gray-400" />
                Artes e Anexos
              </h4>
              <div className="flex gap-2">
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingPhoto}
                  className="px-4 py-2 bg-orange-50 dark:bg-[#F97316]/10 hover:bg-orange-100 dark:hover:bg-[#F97316]/20 text-[#F97316] text-[13px] font-bold rounded-xl transition-all flex items-center gap-2 disabled:opacity-50 border border-orange-200/50 dark:border-[#F97316]/20 shadow-sm"
                >
                  <UploadCloud className="w-4 h-4" /> 
                  {uploadingPhoto ? "Enviando..." : "Anexar Arquivo"}
                </button>
                <button
                  onClick={() => cameraInputRef.current?.click()}
                  disabled={uploadingPhoto}
                  className="md:hidden px-4 py-2 bg-orange-50 dark:bg-[#F97316]/10 hover:bg-orange-100 dark:hover:bg-[#F97316]/20 text-[#F97316] text-[13px] font-bold rounded-xl transition-all flex items-center gap-2 disabled:opacity-50 border border-orange-200/50 dark:border-[#F97316]/20 shadow-sm"
                >
                  <Camera className="w-4 h-4" /> 
                  {uploadingPhoto ? "Enviando..." : "Foto"}
                </button>
              </div>
            </div>
            
            <input type="file" ref={fileInputRef} accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e.target.files)} />
            <input type="file" ref={cameraInputRef} accept="image/*" capture="environment" className="hidden" onChange={(e) => handleFileUpload(e.target.files)} />
            
            {artes.length === 0 ? (
              <p className="text-[13px] text-gray-500">Nenhuma arte anexada a este serviço.</p>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {artes.map((arte) => (
                  <div key={arte.id} className="relative aspect-square rounded-2xl overflow-hidden border border-gray-200 dark:border-slate-700 group bg-gray-100 dark:bg-slate-800 cursor-pointer" onClick={() => setPreviewImageUrl(arte.storage_path)}>
                    <Image 
                      src={arte.storage_path} 
                      alt="Arte" 
                      width={400}
                      height={400}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <span className="px-3 py-1.5 bg-white/90 text-gray-900 text-[12px] font-bold rounded-lg shadow-sm backdrop-blur-sm">Ampliar</span>
                    </div>
                    <button 
                      onClick={(e) => handleDeleteArte(arte.id, arte.storage_path, e)}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 hover:bg-red-600 text-white rounded-full shadow-md z-10"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
          
        </div>
      </div>
      </div>

      <ImagePreviewModal
        isOpen={!!previewImageUrl}
        onClose={() => setPreviewImageUrl(null)}
        imageUrl={previewImageUrl}
      />
    </>
  );
}
