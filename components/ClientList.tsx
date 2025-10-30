import React from 'react';
import { Client } from '../types';
import { UserIcon, SearchIcon } from './icons';

interface ClientListProps {
  clients: Client[];
  selectedClientId: string | null;
  onSelectClient: (id: string) => void;
  searchTerm: string;
  onSearchChange: (term: string) => void;
}

const ClientList: React.FC<ClientListProps> = ({ clients, selectedClientId, onSelectClient, searchTerm, onSearchChange }) => {
  return (
    <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-4 h-full flex flex-col">
      <h2 className="text-xl font-bold mb-4 px-2 text-slate-800 dark:text-white">Clientes</h2>
      
      <div className="relative mb-4 px-1">
        <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
        <input
          type="text"
          placeholder="Pesquisar cliente..."
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full bg-slate-100 dark:bg-slate-700 border border-transparent focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-lg pl-10 pr-4 py-2 transition"
        />
      </div>

      <div className="flex-grow overflow-y-auto">
        {clients.length > 0 ? (
          <ul className="space-y-2">
            {clients.map((client) => (
              <li key={client.id}>
                <button
                  onClick={() => onSelectClient(client.id)}
                  className={`w-full text-left flex items-center gap-3 p-3 rounded-lg transition-all duration-200 ${
                    selectedClientId === client.id
                      ? 'bg-blue-600 text-white shadow'
                      : 'hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <div className={`p-2 rounded-full ${selectedClientId === client.id ? 'bg-blue-500' : 'bg-slate-200 dark:bg-slate-600'}`}>
                      <UserIcon className={`w-5 h-5 ${selectedClientId === client.id ? 'text-white' : 'text-slate-600 dark:text-slate-300'}`} />
                  </div>
                  <span className="font-semibold">{client.name}</span>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-10 px-4">
            <SearchIcon className="w-12 h-12 mx-auto text-slate-400" />
            <p className="mt-4 text-slate-500 dark:text-slate-400">
              {searchTerm ? 'Nenhum cliente encontrado.' : 'Nenhum cliente cadastrado.'}
            </p>
            {!searchTerm && <p className="text-sm text-slate-400">Clique em "Adicionar Cliente" para começar.</p>}
          </div>
        )}
      </div>
    </div>
  );
};

export default ClientList;