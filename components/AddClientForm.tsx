
import React, { useState } from 'react';
import Modal from './Modal';

interface AddClientFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddClient: (name: string, phone: string) => void;
}

const AddClientForm: React.FC<AddClientFormProps> = ({ isOpen, onClose, onAddClient }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim()) {
      onAddClient(name.trim(), phone.trim());
      setName('');
      setPhone('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Adicionar Novo Cliente">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="client-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Nome do Cliente
          </label>
          <input
            type="text"
            id="client-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="Ex: João da Silva"
            required
          />
        </div>
        <div>
          <label htmlFor="client-phone" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Telefone (Opcional)
          </label>
          <input
            type="tel"
            id="client-phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="(99) 99999-9999"
          />
        </div>
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition">
            Cancelar
          </button>
          <button type="submit" className="px-6 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700 font-semibold transition shadow-md hover:shadow-lg">
            Adicionar Cliente
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddClientForm;
