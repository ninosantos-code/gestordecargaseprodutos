import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from '@google/genai';
import Modal from './Modal';
import { Client } from '../types';
import { SparklesIcon, SpinnerIcon, WhatsAppIcon } from './icons';

interface AIGeneratedMessageModalProps {
  isOpen: boolean;
  onClose: () => void;
  client: Client | null;
}

const AIGeneratedMessageModal: React.FC<AIGeneratedMessageModalProps> = ({ isOpen, onClose, client }) => {
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && client) {
      const generateMessage = async () => {
        setIsLoading(true);
        setError('');
        setMessage('');

        try {
          const totalPaid = client.shipments.reduce((sum, s) => sum + s.payments.reduce((pSum, p) => pSum + p.amount, 0), 0);
          const totalCost = client.shipments.reduce((sum, s) => sum + s.cost, 0);
          const totalDue = totalCost - totalPaid;

          if (totalDue <= 0.001) {
            setMessage(`Olá, ${client.name}! Passando para confirmar que está tudo certo com seus pagamentos. Não há nenhum valor pendente no momento. Agradecemos a sua parceria!`);
            setIsLoading(false);
            return;
          }

          const pendingShipments = client.shipments
            .map(s => {
              const paid = s.payments.reduce((acc, p) => acc + p.amount, 0);
              const due = s.cost - paid;
              return { ...s, due };
            })
            .filter(s => s.due > 0.001);
            
          const pendingShipmentsList = pendingShipments.map(s => 
            `- ${s.description}: Pendente ${s.due.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}`
          ).join('\n');

          const prompt = `
            Você é um assistente virtual para uma empresa de logística chamada 'Gestão de Envios'. Sua tarefa é gerar uma mensagem amigável e profissional para ser enviada no WhatsApp para o cliente.

            O cliente se chama: ${client.name}.

            Ele tem um débito total de ${totalDue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}.

            Aqui está a lista de volumes com pagamentos pendentes:
            ${pendingShipmentsList}

            Gere uma mensagem de cobrança cordial. A mensagem deve:
            1. Começar com uma saudação amigável para ${client.name}.
            2. Informar o valor total pendente.
            3. Listar os itens que ainda não foram totalmente pagos.
            4. Finalizar de forma educada, se colocando à disposição para qualquer dúvida.

            Seja breve e direto, ideal para uma mensagem de WhatsApp. Não use formatação markdown como asteriscos (*).
          `;

          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
          });

          setMessage(response.text);

        } catch (err) {
          console.error("Failed to generate message:", err);
          setError("Não foi possível gerar a mensagem. Verifique sua conexão ou a chave da API.");
        } finally {
          setIsLoading(false);
        }
      };

      generateMessage();
    }
  }, [isOpen, client]);

  const handleSend = () => {
    if (!client || !client.phone || !message) return;
    
    const cleanPhone = client.phone.replace(/\D/g, '');
    const whatsappPhone = cleanPhone.length > 11 && cleanPhone.startsWith('55') ? cleanPhone : `55${cleanPhone}`;
    const encodedMessage = encodeURIComponent(message);
    
    window.open(`https://wa.me/${whatsappPhone}?text=${encodedMessage}`, '_blank');
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Mensagem Gerada por IA">
      <div className="space-y-4">
        <div className="min-h-[200px] bg-slate-100 dark:bg-slate-700/50 p-4 rounded-lg">
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <SpinnerIcon className="w-8 h-8 text-blue-500 mb-4" />
              <p className="text-slate-600 dark:text-slate-300">Gerando mensagem inteligente...</p>
            </div>
          )}
          {error && <p className="text-red-500 text-center">{error}</p>}
          {!isLoading && !error && (
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full h-48 bg-transparent border-0 focus:ring-0 resize-none text-slate-800 dark:text-slate-200 p-0"
              placeholder="A mensagem gerada aparecerá aqui..."
            />
          )}
        </div>
        <p className="text-xs text-center text-slate-500 dark:text-slate-400 flex items-center justify-center gap-1">
          <SparklesIcon className="w-3 h-3" />
          <span>Mensagem gerada com IA. Revise antes de enviar.</span>
        </p>
        <div className="flex justify-end gap-4 pt-4">
          <button type="button" onClick={onClose} className="px-6 py-2 rounded-lg text-slate-700 dark:text-slate-200 bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 font-semibold transition">
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSend}
            disabled={isLoading || !!error || !message}
            className="px-6 py-2 rounded-lg text-white bg-green-600 hover:bg-green-700 font-semibold transition shadow-md hover:shadow-lg disabled:bg-slate-400 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <WhatsAppIcon className="w-5 h-5" />
            Enviar no WhatsApp
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default AIGeneratedMessageModal;
