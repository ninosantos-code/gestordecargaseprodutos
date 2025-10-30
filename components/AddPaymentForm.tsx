import React, { useState, useMemo, useEffect } from 'react';
import Modal from './Modal';
import { PaymentMethod, Shipment } from '../types';

interface AddPaymentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddPayment: (amount: number, paymentMethod: PaymentMethod) => void;
  shipment: Shipment | null;
  clientName: string;
}

const AddPaymentForm: React.FC<AddPaymentFormProps> = ({ isOpen, onClose, onAddPayment, shipment, clientName }) => {
  const [amount, setAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>(PaymentMethod.Pix);

  const { amountPaid, amountDue } = useMemo(() => {
    if (!shipment) return { amountPaid: 0, amountDue: 0 };
    const paid = shipment.payments.reduce((sum, p) => sum + p.amount, 0);
    return {
      amountPaid: paid,
      amountDue: shipment.cost - paid,
    };
  }, [shipment]);

  useEffect(() => {
    if (isOpen) {
        // Reset form when modal opens
        setAmount('');
        setPaymentMethod(PaymentMethod.Pix);
    }
  }, [isOpen]);

  if (!shipment) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const paymentAmount = parseFloat(amount);
    if (!isNaN(paymentAmount) && paymentAmount > 0 && paymentAmount <= amountDue + 0.001) { // Add tolerance for float point
      onAddPayment(paymentAmount, paymentMethod);
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Registrar Pagamento`}>
      <div className="mb-4">
          <p className="text-sm text-slate-500 dark:text-slate-400">Cliente: <span className="font-semibold text-slate-700 dark:text-slate-200">{clientName}</span></p>
          <p className="text-sm text-slate-500 dark:text-slate-400">Item: <span className="font-semibold text-slate-700 dark:text-slate-200">{shipment.description}</span></p>
      </div>

      <div className="grid grid-cols-3 gap-4 text-center mb-6">
          <div className="bg-slate-100 dark:bg-slate-700/50 p-3 rounded-lg">
              <p className="text-xs text-slate-500 dark:text-slate-400">Valor Total</p>
              <p className="text-lg font-bold text-slate-800 dark:text-white">{shipment.cost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
          <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-lg">
              <p className="text-xs text-green-700 dark:text-green-300">Total Pago</p>
              <p className="text-lg font-bold text-green-800 dark:text-green-200">{amountPaid.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
          <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-lg">
              <p className="text-xs text-red-700 dark:text-red-300">Pendente</p>
              <p className="text-lg font-bold text-red-800 dark:text-red-200">{amountDue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
      </div>
      
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="payment-amount" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Valor a Pagar (R$)
          </label>
          <input
            type="number"
            id="payment-amount"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder={`Máx: ${amountDue.toFixed(2)}`}
            required
            step="0.01"
            max={amountDue.toFixed(2)}
            min="0.01"
            autoFocus
          />
        </div>
        <div>
          <label htmlFor="payment-method" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Forma de Pagamento
          </label>
          <select
            id="payment-method"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          >
            {Object.values(PaymentMethod).map((method) => (
              <option key={method} value={method}>{method}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition">
            Cancelar
          </button>
          <button type="submit" className="px-6 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700 font-semibold transition shadow-md hover:shadow-lg">
            Registrar Pagamento
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddPaymentForm;
