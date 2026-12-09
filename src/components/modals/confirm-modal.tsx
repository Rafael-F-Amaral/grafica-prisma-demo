import React, { useState } from 'react';
import { AlertTriangle } from 'lucide-react';

interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void | Promise<void>;
  onCancel: () => void;
  isDestructive?: boolean;
}

export function ConfirmModal({
  isOpen,
  title,
  description,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  onConfirm,
  onCancel,
  isDestructive = true
}: ConfirmModalProps) {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await onConfirm();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-slate-900 rounded-3xl w-full max-w-sm shadow-xl border border-gray-100 dark:border-slate-800 p-6 flex flex-col items-center text-center animate-in zoom-in-95 duration-200">
        
        <div className={`w-12 h-12 rounded-full mb-4 flex items-center justify-center ${isDestructive ? 'bg-red-50 text-red-500 dark:bg-red-500/10' : 'bg-orange-50 text-[#F97316] dark:bg-[#F97316]/10'}`}>
          <AlertTriangle className="w-6 h-6" />
        </div>

        <h2 className="text-lg font-bold text-gray-900 dark:text-slate-100 mb-2">
          {title}
        </h2>
        
        <p className="text-[15px] text-gray-500 dark:text-slate-400 mb-6">
          {description}
        </p>

        <div className="flex items-center gap-3 w-full">
          <button
            onClick={onCancel}
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl font-semibold text-gray-700 dark:text-slate-200 bg-gray-100 dark:bg-slate-800 hover:bg-gray-200 dark:hover:bg-slate-700 transition-colors disabled:opacity-50"
          >
            {cancelText}
          </button>
          
          <button
            onClick={handleConfirm}
            disabled={loading}
            className={`flex-1 px-4 py-2.5 rounded-xl font-semibold text-white transition-colors disabled:opacity-50 flex items-center justify-center ${
              isDestructive 
                ? 'bg-red-500 hover:bg-red-600' 
                : 'bg-[#F97316] hover:bg-[#EA580C]'
            }`}
          >
            {loading ? "Aguarde..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
