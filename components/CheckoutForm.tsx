import React, { useState, useMemo, useEffect } from 'react';
import Modal from './Modal';
import { CartItem } from '../types';

interface CheckoutFormProps {
  isOpen: boolean;
  onClose: () => void;
  cart: CartItem[];
  onFinalizeSale: (subtotal: number, discount: number, total: number, amountPaid: number, change: number) => void;
}

const CheckoutForm: React.FC<CheckoutFormProps> = ({ isOpen, onClose, cart, onFinalizeSale }) => {
  const [discount, setDiscount] = useState('');
  const [amountPaid, setAmountPaid] = useState('');

  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);
  
  const total = useMemo(() => {
    const discountValue = parseFloat(discount) || 0;
    return Math.max(0, subtotal - discountValue);
  }, [subtotal, discount]);

  const change = useMemo(() => {
    const paidValue = parseFloat(amountPaid) || 0;
    return paidValue - total;
  }, [amountPaid, total]);

  useEffect(() => {
    if (isOpen) {
      setDiscount('');
      setAmountPaid('');
    }
  }, [isOpen]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const paidValue = parseFloat(amountPaid) || 0;
    if (paidValue >= total) {
      onFinalizeSale(subtotal, parseFloat(discount) || 0, total, paidValue, change);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Finalizar Venda">
      <div className="space-y-4">
        <div className="bg-slate-100 dark:bg-slate-700/50 p-4 rounded-lg text-center">
            <p className="text-sm text-slate-500 dark:text-slate-400">Total da Compra</p>
            <p className="text-4xl font-bold text-blue-600 dark:text-blue-400">{total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            {subtotal !== total && (
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    (Subtotal: {subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })})
                </p>
            )}
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="discount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Desconto (R$) (Opcional)
            </label>
            <input
              type="number"
              id="discount"
              value={discount}
              onChange={(e) => setDiscount(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              placeholder="Ex: 5.00"
              step="0.01"
              min="0"
            />
          </div>
          <div>
            <label htmlFor="amount-paid" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Valor Pago pelo Cliente (R$)
            </label>
            <input
              type="number"
              id="amount-paid"
              value={amountPaid}
              onChange={(e) => setAmountPaid(e.target.value)}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
              placeholder="Digite o valor recebido"
              required
              step="0.01"
              min={total.toFixed(2)}
              autoFocus
            />
          </div>

          {amountPaid && change >= 0 && (
            <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-lg text-center">
                <p className="text-sm text-green-700 dark:text-green-300">Troco a ser devolvido</p>
                <p className="text-3xl font-bold text-green-800 dark:text-green-200">
                    {change.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
            </div>
          )}
          
          <div className="flex justify-end gap-4 pt-4">
            <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition">
              Cancelar
            </button>
            <button type="submit" className="px-6 py-2 rounded-lg text-white bg-green-600 hover:bg-green-700 font-semibold transition shadow-md hover:shadow-lg">
              Confirmar Venda
            </button>
          </div>
        </form>
      </div>
    </Modal>
  );
};

export default CheckoutForm;