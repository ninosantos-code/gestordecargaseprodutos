import React from 'react';
import Modal from './Modal';
import { AlertTriangleIcon } from './icons';

interface ConfirmationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: React.ReactNode;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <div className="text-center">
        <AlertTriangleIcon className="w-16 h-16 mx-auto text-red-500 mb-4" />
        <div className="text-slate-600 dark:text-slate-300 mb-8">{message}</div>
        <div className="flex justify-center gap-4">
          <button onClick={onClose} className="px-8 py-2 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition">
            Cancelar
          </button>
          <button onClick={onConfirm} className="px-8 py-2 rounded-lg text-white bg-red-600 hover:bg-red-700 font-semibold transition shadow-md hover:shadow-lg">
            Excluir
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;
