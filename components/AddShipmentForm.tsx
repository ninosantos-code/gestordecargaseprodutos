import React, { useState, useMemo } from 'react';
import Modal from './Modal';
import { ShipmentSize } from '../types';
import { SHIPMENT_COSTS } from '../constants';

interface AddShipmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onAddShipment: (description: string, size: ShipmentSize, cost: number, paymentDeadline?: string) => void;
  clientName: string;
}

const AddShipmentForm: React.FC<AddShipmentFormProps> = ({ isOpen, onClose, onAddShipment, clientName }) => {
  const [description, setDescription] = useState('');
  const [size, setSize] = useState<ShipmentSize>(ShipmentSize.Pequeno);
  const [customCost, setCustomCost] = useState('');
  const [deadline, setDeadline] = useState('');

  const cost = useMemo(() => {
    if (size === ShipmentSize.Especial && customCost) {
      return parseFloat(customCost) || 0;
    }
    return SHIPMENT_COSTS[size];
  }, [size, customCost]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim()) {
      onAddShipment(description.trim(), size, cost, deadline || undefined);
      setDescription('');
      setSize(ShipmentSize.Pequeno);
      setCustomCost('');
      setDeadline('');
      onClose();
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Adicionar Volume para ${clientName}`}>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="shipment-description" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
            Descrição do Item
          </label>
          <input
            type="text"
            id="shipment-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="Ex: Caixa de ferramentas"
            required
          />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="shipment-size" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Tamanho do Volume
            </label>
            <select
              id="shipment-size"
              value={size}
              onChange={(e) => setSize(e.target.value as ShipmentSize)}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            >
              {Object.values(ShipmentSize).map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="shipment-deadline" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
              Prazo de Pagamento (Opcional)
            </label>
            <input
              type="date"
              id="shipment-deadline"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            />
          </div>
        </div>
        
        {size === ShipmentSize.Especial && (
           <div>
             <label htmlFor="custom-cost" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">
               Custo Personalizado (R$)
             </label>
             <input
               type="number"
               id="custom-cost"
               value={customCost}
               onChange={(e) => setCustomCost(e.target.value)}
               className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
               placeholder="Digite o valor"
               required
             />
           </div>
        )}
        <div className="text-center p-4 bg-slate-100 dark:bg-slate-700 rounded-lg">
            <span className="text-lg font-medium text-slate-600 dark:text-slate-300">Custo do Frete: </span>
            <span className="text-xl font-bold text-blue-600 dark:text-blue-400">
                {cost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
        </div>
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition">
            Cancelar
          </button>
          <button type="submit" className="px-6 py-2 rounded-lg text-white bg-blue-600 hover:bg-blue-700 font-semibold transition shadow-md hover:shadow-lg">
            Adicionar Volume
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default AddShipmentForm;