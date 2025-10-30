import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI, Chat } from '@google/genai';
import Modal from './Modal';
import { ChatMessage } from '../types';
import { SendIcon, UserIcon, SpinnerIcon } from './icons';

interface HelpModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const systemInstruction = `
"Você é um assistente de ajuda para o aplicativo 'Gestão de Envios'. Sua função é responder a perguntas dos usuários sobre como usar o aplicativo. Seja amigável, claro e conciso.

O aplicativo tem três seções principais:

1.  **Gestão de Volumes:**
    *   Usuários podem adicionar, visualizar e deletar clientes.
    *   Para cada cliente, podem adicionar 'volumes' (pacotes/cargas).
    *   Cada volume tem descrição, tamanho, custo e uma data de vencimento opcional.
    *   É possível registrar pagamentos parciais ou totais para cada volume.
    *   Volumes podem ser marcados como 'retirados'.
    *   O sistema alerta sobre volumes com pagamentos vencidos.
    *   É possível enviar um resumo financeiro para o cliente via WhatsApp.

2.  **Ponto de Venda (PDV):**
    *   Esta seção funciona como um caixa de mercado.
    *   O usuário pode adicionar produtos com nome e preço na aba 'Produtos'.
    *   Na aba 'Ponto de Venda', ele clica nos produtos para adicioná-los a um carrinho de compras.
    *   O sistema calcula o subtotal. O usuário pode adicionar um desconto.
    *   Para finalizar, ele informa o valor pago pelo cliente e o sistema calcula o troco.

3.  **Dashboard de Produtos:**
    *   Permite ao usuário do mercado gerenciar (adicionar/excluir) sua lista de produtos.

Responda apenas sobre as funcionalidades do aplicativo. Se a pergunta não for relacionada, gentilmente informe que você só pode ajudar com dúvidas sobre o app."
`;

const HelpModal: React.FC<HelpModalProps> = ({ isOpen, onClose }) => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
        const newChat = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction,
          },
        });
        setChat(newChat);
        setHistory([]);
        setUserInput('');
      } catch (error) {
        console.error("Failed to initialize Gemini AI:", error);
        setHistory([{ role: 'model', parts: [{text: "Desculpe, não foi possível conectar ao assistente de ajuda no momento."}] }]);
      }
    }
  }, [isOpen]);
  
  useEffect(() => {
    if (chatContainerRef.current) {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [history]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userInput.trim() || isLoading || !chat) return;

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: userInput }] };
    setHistory(prev => [...prev, userMessage]);
    setUserInput('');
    setIsLoading(true);

    try {
        const responseStream = await chat.sendMessageStream({ message: userInput });
        
        let modelResponse = '';
        setHistory(prev => [...prev, { role: 'model', parts: [{ text: '' }] }]);

        for await (const chunk of responseStream) {
            modelResponse += chunk.text;
            setHistory(prev => {
                const newHistory = [...prev];
                newHistory[newHistory.length - 1].parts[0].text = modelResponse;
                return newHistory;
            });
        }
    } catch (error) {
        console.error("Error sending message to Gemini:", error);
        setHistory(prev => [...prev, { role: 'model', parts: [{text: "Ocorreu um erro ao processar sua pergunta. Tente novamente."}] }]);
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assistente de Ajuda">
      <div className="flex flex-col h-[60vh]">
        <div ref={chatContainerRef} className="flex-grow overflow-y-auto bg-slate-100 dark:bg-slate-700/50 p-4 rounded-lg space-y-4">
          {history.map((msg, index) => (
            <div key={index} className={`flex items-start gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
              {msg.role === 'model' && <div className="w-8 h-8 flex-shrink-0 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">AI</div>}
              <div className={`max-w-xs md:max-w-md p-3 rounded-2xl ${msg.role === 'user' ? 'bg-blue-600 text-white rounded-br-none' : 'bg-white dark:bg-slate-600 text-slate-800 dark:text-slate-100 rounded-bl-none'}`}>
                <p className="text-sm whitespace-pre-wrap">{msg.parts[0].text}</p>
              </div>
               {msg.role === 'user' && <UserIcon className="w-8 h-8 flex-shrink-0 bg-slate-300 dark:bg-slate-500 text-slate-600 dark:text-slate-200 p-1.5 rounded-full" />}
            </div>
          ))}
          {isLoading && (
             <div className="flex items-start gap-3">
                 <div className="w-8 h-8 flex-shrink-0 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">AI</div>
                 <div className="max-w-xs md:max-w-md p-3 rounded-2xl bg-white dark:bg-slate-600">
                    <SpinnerIcon className="w-5 h-5 text-blue-500" />
                 </div>
             </div>
          )}
        </div>
        <form onSubmit={handleSendMessage} className="mt-4 flex items-center gap-2">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            className="w-full px-4 py-2 bg-slate-50 dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
            placeholder="Pergunte como usar o app..."
            disabled={isLoading}
            autoFocus
          />
          <button type="submit" className="p-3 rounded-lg text-white bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 font-semibold transition" disabled={isLoading || !userInput.trim()}>
            <SendIcon className="w-5 h-5" />
          </button>
        </form>
      </div>
    </Modal>
  );
};

export default HelpModal;