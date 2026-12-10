import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { X, Loader2 } from 'lucide-react';
import { listArtes, type MockArte } from "@/lib/mockPrintDb";

interface AllArtsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImageClick: (url: string) => void;
}

export function AllArtsModal({ isOpen, onClose, onImageClick }: AllArtsModalProps) {
  const [artes, setArtes] = useState<MockArte[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
      queueMicrotask(() => {
        setLoading(true);
        try {
          setArtes(listArtes({ limit: 100 }));
        } catch (err) {
          console.error(err);
        } finally {
          setLoading(false);
        }
      });
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex flex-col justify-end sm:items-center sm:justify-center p-0 sm:p-6">
      <div 
        className="absolute inset-0 bg-gray-900/60 dark:bg-black/60 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="relative w-full max-w-5xl h-[85vh] sm:h-[80vh] flex flex-col bg-white dark:bg-slate-900 sm:rounded-[32px] rounded-t-[32px] shadow-2xl animate-in slide-in-from-bottom-4 sm:zoom-in-95 duration-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b border-gray-100 dark:border-slate-800">
          <div>
            <h2 className="text-[20px] font-bold text-gray-900 dark:text-slate-100">Todas as Artes</h2>
            <p className="text-[13px] text-gray-500 dark:text-slate-400 mt-1">Galeria completa de anexos e artes dos serviços.</p>
          </div>
          <button 
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-2xl bg-gray-100 dark:bg-slate-800 text-gray-500 dark:text-slate-400 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-slate-700">
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {loading ? (
              <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-400 dark:text-slate-500">
                <Loader2 className="w-8 h-8 animate-spin mb-4 text-[#F97316]" />
                <p>Carregando galeria...</p>
              </div>
            ) : artes.length === 0 ? (
              <div className="col-span-full text-center py-20 text-gray-400 dark:text-slate-500">
                Nenhuma arte encontrada.
              </div>
            ) : (
              artes.map((arte) => (
                <div 
                  key={arte.id} 
                  className="flex flex-col group cursor-pointer"
                  onClick={() => onImageClick(arte.storage_path)}
                >
                  <div className="aspect-[4/3] w-full rounded-2xl bg-gray-100 dark:bg-slate-800 mb-3 overflow-hidden border border-gray-100 dark:border-slate-700/50 shadow-sm relative">
                    <Image 
                      src={arte.storage_path} 
                      alt="Arte"
                      width={320}
                      height={240}
                      className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 dark:group-hover:bg-white/10 transition-colors pointer-events-none" />
                  </div>
                  <h4 className="font-semibold text-[13px] text-gray-700 dark:text-slate-200 line-clamp-1 group-hover:text-[#F97316] transition-colors">
                    {arte.ordem_servico?.produto_nome || 'Sem nome'}
                  </h4>
                  <p className="text-[12px] font-medium text-gray-400 dark:text-slate-500 line-clamp-1">
                    {arte.ordem_servico?.cliente_nome || 'Desconhecido'}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
