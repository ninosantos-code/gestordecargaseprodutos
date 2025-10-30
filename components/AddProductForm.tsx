import React, { useState } from 'react';
import Modal from './Modal';

interface AddProductFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddProduct: (name: string, price: number) => void;
}

const AddProductForm: React.FC<AddProductFormProps> = ({ isOpen, onClose, onAddProduct }) => {
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const priceValue = parseFloat(price);
    if (name.trim() && !isNaN(priceValue) && priceValue >= 0) {
      onAddProduct(name.trim(), priceValue);
      setName('');
      setPrice('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Adicionar Novo Produto">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="product-name" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Nome do Produto
          </label>
          <input
            type="text"
            id="product-name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="Ex: Refrigerante 2L"
            required
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="product-price" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Preço (R$)
          </label>
          <input
            type="number"
            id="product-price"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="Ex: 10.50"
            required
            step="0.01"
            min="0"
          />
        </div>
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition">
            Cancelar
          </button>
          <button type="submit" className="px-6 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700 font-semibold transition shadow-md hover:shadow-lg">
            Adicionar Produto
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddProductForm;