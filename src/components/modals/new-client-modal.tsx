"use client";

import React, { useState, useRef, DragEvent, useEffect } from "react";
import { X, User, Phone, Mail, Building, Image as ImageIcon, Trash2, Camera } from "lucide-react";
import { createCliente, updateCliente, uploadArteFile } from "@/lib/mockPrintDb";
import { ImagePreviewModal } from "./image-preview-modal";

interface NewClientModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  initialData?: {
    id?: string;
    cliente_id?: string;
    cliente_nome?: string;
    nome_fantasia?: string;
    telefone?: string | null;
    email?: string | null;
    is_empresa?: boolean;
  };
}

export function NewClientModal({ isOpen, onClose, onSuccess, initialData }: NewClientModalProps) {
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [isEmpresa, setIsEmpresa] = useState(false);
  const [loading, setLoading] = useState(false);
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);
  
  // Image Upload State
  const [images, setImages] = useState<File[]>([]);
  const [createdClientId, setCreatedClientId] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    queueMicrotask(() => {
      if (initialData && isOpen) {
        setNome(initialData.cliente_nome || initialData.nome_fantasia || "");
        setTelefone(initialData.telefone || "");
        setEmail(initialData.email || "");
        setIsEmpresa(initialData.is_empresa || false);
      } else if (isOpen) {
        setNome("");
        setTelefone("");
        setEmail("");
        setIsEmpresa(false);
      }
      setImages([]);
    });
  }, [initialData, isOpen]);

  if (!isOpen) return null;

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome) return alert("O nome do cliente é obrigatório");
    
    setLoading(true);
    try {
      let clientId = initialData?.id || initialData?.cliente_id || createdClientId;
      
      const payload = {
        nome_fantasia: nome,
        telefone: telefone || null,
        email: email || null,
        is_empresa: isEmpresa
      };

      if (clientId) {
        updateCliente(clientId, payload);
      } else {
        const clientData = createCliente(payload);
        clientId = clientData.id;
        setCreatedClientId(clientId);
      }

      if (images.length > 0 && clientId) {
        for (const file of images) {
          await uploadArteFile(file, { cliente_id: clientId });
        }
      }

      // Limpar form
      setNome("");
      setTelefone("");
      setEmail("");
      setIsEmpresa(false);
      setImages([]);
      
      onSuccess();
      onClose();
    } catch (err: unknown) {
      console.error(err);
      alert("Erro ao cadastrar cliente");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-lg shadow-xl border border-gray-100 dark:border-slate-800 overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center shrink-0">
          <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100">{initialData ? 'Editar Cliente' : 'Novo Cliente'}</h2>
          <button 
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-slate-300 rounded-full hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="p-6 overflow-y-auto">
          <form id="new-client-form" onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">Nome / Empresa *</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <User className="w-4 h-4" />
                </div>
                <input 
                  type="text" 
                  value={nome}
                  onChange={e => setNome(e.target.value)}
                  placeholder="Ex: Açougue do Renato"
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] text-gray-900 dark:text-slate-100"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">Telefone</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Phone className="w-4 h-4" />
                </div>
                <input 
                  type="text" 
                  value={telefone}
                  onChange={e => setTelefone(e.target.value)}
                  placeholder="(19) 90000-0000"
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] text-gray-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">E-mail</label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                  <Mail className="w-4 h-4" />
                </div>
                <input 
                  type="email" 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="contato@empresa.com"
                  className="w-full h-11 pl-10 pr-3 rounded-xl border border-gray-200 dark:border-slate-700 bg-gray-50 dark:bg-slate-800 text-sm focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[#F97316] text-gray-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2 pb-2">
              <input 
                type="checkbox" 
                id="isEmpresa"
                checked={isEmpresa}
                onChange={e => setIsEmpresa(e.target.checked)}
                className="w-4 h-4 text-[#F97316] border-gray-300 rounded focus:ring-[#F97316]"
              />
              <label htmlFor="isEmpresa" className="text-sm font-medium text-gray-700 dark:text-slate-300 flex items-center gap-1.5">
                <Building className="w-4 h-4 text-gray-400" />
                Este cliente é uma empresa (CNPJ)
              </label>
            </div>

            {/* Imagens */}
            <div className="space-y-2 pt-2 border-t border-gray-100 dark:border-slate-800">
              <label className="text-sm font-semibold text-gray-700 dark:text-slate-300">Imagens (Artes antigas / Backup)</label>
              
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
            form="new-client-form"
            disabled={loading}
            className="px-5 py-2.5 rounded-xl font-semibold bg-[#F97316] text-white hover:bg-[#EA580C] disabled:opacity-50 transition-colors"
          >
            {loading ? "Salvando..." : (initialData ? "Salvar Alterações" : "Salvar Cliente")}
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
