import React from 'react';
import { Client, Shipment } from '../types';
import { PackageIcon, TrashIcon, PlusIcon, MoneyIcon, CheckCircleIcon, TruckIcon, UserIcon, PhoneIcon, WhatsAppIcon, CalendarIcon, SparklesIcon } from './icons';

interface ClientDetailsProps {
  client: Client | null;
  onAddShipment: () => void;
  onDeleteClient: (clientId: string) => void;
  onDeleteShipment: (shipmentId: string) => void;
  onAddPayment: (shipmentId: string) => void;
  onTogglePickedUp: (shipmentId: string) => void;
  onOpenAIGeneratedMessageModal: () => void;
}

const ClientDetails: React.FC<ClientDetailsProps> = ({
  client,
  onAddShipment,
  onDeleteClient,
  onDeleteShipment,
  onAddPayment,
  onTogglePickedUp,
  onOpenAIGeneratedMessageModal,
}) => {
  if (!client) {
    return (
      <div className="flex flex-col items-center justify-center h-full bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-8 text-center">
        <UserIcon className="w-24 h-24 text-slate-400 dark:text-slate-500 mb-6" />
        <h2 className="text-2xl font-bold text-slate-700 dark:text-slate-200">Selecione um Cliente</h2>
        <p className="text-slate-500 dark:text-slate-400 mt-2">Escolha um cliente na lista à esquerda para ver seus detalhes e volumes.</p>
      </div>
    );
  }

  const totalCost = client.shipments.reduce((sum, s) => sum + s.cost, 0);
  const totalPaid = client.shipments.reduce((sum, s) => sum + s.payments.reduce((pSum, p) => pSum + p.amount, 0), 0);
  const totalDue = totalCost - totalPaid;

  const generateWhatsAppMessage = () => {
    let message = `Olá *${client.name}*, segue o resumo dos seus volumes:\n\n`;

    if (client.shipments.length === 0) {
      message += "Você não possui volumes cadastrados no momento.\n";
    } else {
      client.shipments.forEach(shipment => {
          const amountPaid = shipment.payments.reduce((sum, p) => sum + p.amount, 0);
          const amountDue = shipment.cost - amountPaid;
          const status = shipment.isPickedUp ? 'Retirado' : 'Aguardando Retirada';

          message += `📦 *${shipment.description}*\n`;
          message += `   - Valor: ${shipment.cost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}\n`;
          message += `   - Pago: ${amountPaid.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}\n`;
          message += `   - Pendente: ${amountDue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}\n`;
          if (shipment.paymentDeadline) {
             message += `   - Vencimento: ${new Date(shipment.paymentDeadline).toLocaleDateString('pt-BR')}\n`;
          }
          message += `   - Status: ${status}\n`;
          message += `--------------------\n\n`;
      });
    }

    message += `📊 *Resumo Financeiro Total:*\n`;
    message += `   - Valor Total: ${totalCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}\n`;
    message += `   - Total Pago: ${totalPaid.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}\n`;
    message += `   - *Total Pendente: ${totalDue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}*\n\n`;

    message += `Qualquer dúvida, estamos à disposição!`;

    return encodeURIComponent(message);
  };


  const renderShipment = (shipment: Shipment) => {
    const amountPaid = shipment.payments.reduce((sum, p) => sum + p.amount, 0);
    const amountDue = shipment.cost - amountPaid;
    const isPaid = amountDue <= 0.001;
    const today = new Date();
    today.setHours(23, 59, 59, 999); // Consider end of day for deadline comparison
    const isOverdue = !isPaid && shipment.paymentDeadline && new Date(shipment.paymentDeadline) < today;


    return (
      <div key={shipment.id} className={`bg-slate-50 dark:bg-slate-700/50 rounded-xl p-4 transition-shadow hover:shadow-md ${isOverdue ? 'ring-2 ring-red-500' : ''}`}>
        <div className="flex justify-between items-start">
            <div>
                <p className="font-bold text-slate-800 dark:text-slate-100">{shipment.description}</p>
                <p className="text-sm text-slate-500 dark:text-slate-400">{shipment.size} - Adicionado em {new Date(shipment.addedDate).toLocaleDateString()}</p>
                {shipment.paymentDeadline && (
                    <div className={`flex items-center gap-1.5 text-xs mt-1 ${isOverdue ? 'text-red-500 font-semibold' : 'text-slate-500 dark:text-slate-400'}`}>
                        <CalendarIcon className="w-3.5 h-3.5" />
                        <span>Vence em: {new Date(shipment.paymentDeadline).toLocaleDateString('pt-BR', { timeZone: 'UTC' })}</span>
                        {isOverdue && <span className="font-bold">(Vencido!)</span>}
                    </div>
                )}
            </div>
            <div className="text-right">
                <p className="text-lg font-bold text-slate-800 dark:text-slate-100">{shipment.cost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
                {isPaid ? (
                    <span className="text-xs font-semibold px-2 py-1 bg-green-200 text-green-800 dark:bg-green-900/50 dark:text-green-300 rounded-full">Pago</span>
                ) : (
                    <span className="text-xs font-semibold px-2 py-1 bg-red-200 text-red-800 dark:bg-red-900/50 dark:text-red-300 rounded-full">
                        {amountDue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} Pendente
                    </span>
                )}
            </div>
        </div>
        
        {shipment.payments.length > 0 && (
            <div className="mt-3 border-t border-slate-200 dark:border-slate-600 pt-3">
                <h4 className="text-sm font-semibold text-slate-600 dark:text-slate-300 mb-2">Histórico de Pagamentos:</h4>
                <ul className="space-y-1">
                    {shipment.payments.map(p => (
                        <li key={p.id} className="text-xs text-slate-500 dark:text-slate-400 flex justify-between">
                            <span>{new Date(p.date).toLocaleString()} - {p.paymentMethod}</span>
                            <span>{p.amount.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                        </li>
                    ))}
                </ul>
            </div>
        )}

        <div className="flex items-center justify-end gap-2 mt-4">
            <button
                onClick={() => onTogglePickedUp(shipment.id)}
                className={`flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                    shipment.isPickedUp 
                    ? 'bg-indigo-200 text-indigo-800 dark:bg-indigo-900/50 dark:text-indigo-300 hover:bg-indigo-300'
                    : 'bg-slate-200 text-slate-700 dark:bg-slate-600 dark:text-slate-200 hover:bg-slate-300'
                }`}
            >
                {shipment.isPickedUp ? <CheckCircleIcon className="w-4 h-4" /> : <TruckIcon className="w-4 h-4" />}
                {shipment.isPickedUp ? 'Retirado' : 'Marcar como Retirado'}
            </button>
            {!isPaid && (
                <button 
                    onClick={() => onAddPayment(shipment.id)}
                    className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md bg-green-200 text-green-800 dark:bg-green-900/50 dark:text-green-300 hover:bg-green-300 transition"
                >
                    <MoneyIcon className="w-4 h-4" />
                    Pagar
                </button>
            )}
            <button 
                onClick={() => onDeleteShipment(shipment.id)}
                className="flex items-center gap-2 px-3 py-1.5 text-xs font-semibold rounded-md bg-red-200 text-red-800 dark:bg-red-900/50 dark:text-red-300 hover:bg-red-300 transition"
            >
                <TrashIcon className="w-4 h-4" />
            </button>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6 h-full flex flex-col">
      <div className="flex justify-between items-start pb-4 border-b border-slate-200 dark:border-slate-700">
        <div>
          <h2 className="text-3xl font-bold text-slate-900 dark:text-white">{client.name}</h2>
          {client.phone && (() => {
            const cleanPhone = client.phone.replace(/\D/g, '');
            // Assumes BR country code if not present
            const whatsappPhone = cleanPhone.length > 11 && cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
            const encodedMessage = generateWhatsAppMessage();

            return (
              <div className="flex items-center gap-4 mt-2">
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <PhoneIcon className="w-4 h-4" /> {client.phone}
                </span>
                <div className="flex items-center">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="p-2 rounded-full text-slate-500 hover:bg-slate-200 hover:text-blue-600 dark:hover:bg-slate-700 dark:hover:text-blue-400 transition"
                    title={`Ligar para ${client.name}`}
                    aria-label={`Ligar para ${client.name}`}
                  >
                    <PhoneIcon className="w-5 h-5" />
                  </a>
                  <a
                    href={`https://wa.me/${whatsappPhone}?text=${encodedMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-full text-slate-500 hover:bg-slate-200 hover:text-green-600 dark:hover:bg-slate-700 dark:hover:text-green-400 transition"
                    title={`Enviar resumo para ${client.name} no WhatsApp`}
                    aria-label={`Enviar resumo para ${client.name} no WhatsApp`}
                  >
                    <WhatsAppIcon className="w-5 h-5" />
                  </a>
                  <button
                      onClick={onOpenAIGeneratedMessageModal}
                      className="p-2 rounded-full text-slate-500 hover:bg-slate-200 hover:text-purple-600 dark:hover:bg-slate-700 dark:hover:text-purple-400 transition"
                      title={`Gerar mensagem de cobrança com IA para ${client.name}`}
                      aria-label={`Gerar mensagem de cobrança com IA para ${client.name}`}
                    >
                      <SparklesIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            );
          })()}
        </div>
        <button
            onClick={() => onDeleteClient(client.id)}
            className="p-2 rounded-full text-slate-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/50 dark:hover:text-red-400 transition"
            title="Excluir Cliente"
        >
            <TrashIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-3 gap-4 my-6 text-center">
          <div className="bg-slate-100 dark:bg-slate-700/50 p-4 rounded-xl">
              <p className="text-sm text-slate-500 dark:text-slate-400">Total a Pagar</p>
              <p className="text-2xl font-bold text-slate-800 dark:text-white">{totalCost.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
          <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-xl">
              <p className="text-sm text-green-700 dark:text-green-300">Total Pago</p>
              <p className="text-2xl font-bold text-green-800 dark:text-green-200">{totalPaid.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
          <div className="bg-red-100 dark:bg-red-900/30 p-4 rounded-xl">
              <p className="text-sm text-red-700 dark:text-red-300">Total Pendente</p>
              <p className="text-2xl font-bold text-red-800 dark:text-red-200">{totalDue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
          </div>
      </div>

      <div className="flex justify-between items-center mb-4">
        <h3 className="text-xl font-bold text-slate-800 dark:text-slate-100">Volumes</h3>
        <button 
            onClick={onAddShipment} 
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition shadow-md"
        >
          <PlusIcon className="w-5 h-5" />
          Adicionar Volume
        </button>
      </div>

      <div className="flex-grow overflow-y-auto space-y-4 -mr-2 pr-2">
        {client.shipments.length > 0 ? (
          client.shipments.map(renderShipment)
        ) : (
          <div className="text-center py-10">
            <PackageIcon className="w-16 h-16 mx-auto text-slate-400 dark:text-slate-500" />
            <p className="mt-4 text-slate-500 dark:text-slate-400">Nenhum volume cadastrado para este cliente.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientDetails;