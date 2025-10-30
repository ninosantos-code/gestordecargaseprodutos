import React, { useState, useMemo } from 'react';
import { Client } from '../types';
import { SheetIcon, FileDownIcon, ArrowUpDownIcon, MoneyIcon, ReceiptIcon, AlertTriangleIcon } from './icons';

type SortDirection = 'asc' | 'desc';
type SortKey = keyof FlatShipment;

interface SortConfig {
  key: SortKey;
  direction: SortDirection;
}

interface FlatShipment {
  clientId: string;
  clientName: string;
  clientStatus: 'Ativo' | 'Arquivado';
  shipmentId: string;
  description: string;
  addedDate: string;
  paymentDeadline?: string;
  cost: number;
  paid: number;
  due: number;
  paymentStatus: 'Pago' | 'Pendente' | 'Vencido';
  pickupStatus: 'Retirado' | 'Aguardando';
}

const ShipmentSpreadsheetView: React.FC<{ clients: Client[] }> = ({ clients }) => {
  const [filters, setFilters] = useState({ paymentStatus: '', pickupStatus: '', clientStatus: '' });
  const [sortConfig, setSortConfig] = useState<SortConfig | null>({ key: 'addedDate', direction: 'desc' });

  const flatShipments = useMemo<FlatShipment[]>(() => {
    return clients.flatMap(client =>
      client.shipments.map(shipment => {
        const paid = shipment.payments.reduce((acc, p) => acc + p.amount, 0);
        const due = shipment.cost - paid;
        const isPaid = due <= 0.001;
        const today = new Date();
        today.setHours(23, 59, 59, 999);
        const isOverdue = !isPaid && shipment.paymentDeadline && new Date(shipment.paymentDeadline) < today;

        let paymentStatus: FlatShipment['paymentStatus'];
        if (isPaid) paymentStatus = 'Pago';
        else if (isOverdue) paymentStatus = 'Vencido';
        else paymentStatus = 'Pendente';

        return {
          clientId: client.id,
          clientName: client.name,
          clientStatus: client.isActive ? 'Ativo' : 'Arquivado',
          shipmentId: shipment.id,
          description: shipment.description,
          addedDate: shipment.addedDate,
          paymentDeadline: shipment.paymentDeadline,
          cost: shipment.cost,
          paid: paid,
          due: due,
          paymentStatus: paymentStatus,
          pickupStatus: shipment.isPickedUp ? 'Retirado' : 'Aguardando',
        };
      })
    );
  }, [clients]);

  const { totalRevenue, totalBilled, totalDue } = useMemo(() => {
    return flatShipments.reduce((acc, s) => {
        acc.totalRevenue += s.paid;
        acc.totalBilled += s.cost;
        acc.totalDue += s.due;
        return acc;
    }, { totalRevenue: 0, totalBilled: 0, totalDue: 0 });
  }, [flatShipments]);

  const filteredAndSortedShipments = useMemo(() => {
    let result = flatShipments.filter(item => {
      const paymentMatch = !filters.paymentStatus || item.paymentStatus === filters.paymentStatus;
      const pickupMatch = !filters.pickupStatus || item.pickupStatus === filters.pickupStatus;
      const clientMatch = !filters.clientStatus || item.clientStatus === filters.clientStatus;
      return paymentMatch && pickupMatch && clientMatch;
    });

    if (sortConfig !== null) {
      result.sort((a, b) => {
        const aValue = a[sortConfig.key];
        const bValue = b[sortConfig.key];

        if (aValue === undefined || bValue === undefined) return 0;

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }

    return result;
  }, [flatShipments, filters, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleExportCSV = () => {
    const headers = [
      "Cliente", "Status Cliente", "Descrição do Volume", "Data de Adição", "Prazo de Pagamento", "Custo (R$)", "Pago (R$)", "Pendente (R$)", "Status Pagamento", "Status Retirada"
    ];
    
    const rows = filteredAndSortedShipments.map(item => [
      `"${item.clientName.replace(/"/g, '""')}"`,
      item.clientStatus,
      `"${item.description.replace(/"/g, '""')}"`,
      new Date(item.addedDate).toLocaleDateString('pt-BR'),
      item.paymentDeadline ? new Date(item.paymentDeadline).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'N/A',
      item.cost.toFixed(2),
      item.paid.toFixed(2),
      item.due.toFixed(2),
      item.paymentStatus,
      item.pickupStatus
    ].join(','));
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "relatorio_volumes.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const StatusBadge: React.FC<{ status: FlatShipment[keyof FlatShipment] }> = ({ status }) => {
    const styles: Record<string, string> = {
        'Pago': 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300',
        'Pendente': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300',
        'Vencido': 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300',
        'Retirado': 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300',
        'Aguardando': 'bg-slate-200 text-slate-800 dark:bg-slate-600 dark:text-slate-200',
        'Ativo': 'bg-cyan-100 text-cyan-800 dark:bg-cyan-900/50 dark:text-cyan-300',
        'Arquivado': 'bg-gray-200 text-gray-800 dark:bg-gray-600 dark:text-gray-300',
    };
    return <span className={`px-2 py-1 text-xs font-semibold rounded-full ${styles[status as string]}`}>{status}</span>;
  };

  const SortableHeader: React.FC<{ columnKey: SortKey; title: string }> = ({ columnKey, title }) => (
    <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider cursor-pointer" onClick={() => requestSort(columnKey)}>
        <div className="flex items-center gap-2">
            {title}
            {sortConfig?.key === columnKey ? (sortConfig.direction === 'asc' ? '▲' : '▼') : <ArrowUpDownIcon className="w-4 h-4 opacity-30" />}
        </div>
    </th>
  );

  return (
    <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white flex items-center gap-3">
            <SheetIcon className="w-7 h-7" />
            Planilha de Volumes e Finanças
          </h2>
          <button onClick={handleExportCSV} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-green-600 text-white hover:bg-green-700 transition shadow-md">
            <FileDownIcon className="w-5 h-5" />
            Exportar para CSV
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 text-center">
            <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-xl">
                <p className="text-sm text-green-700 dark:text-green-300 flex items-center justify-center gap-2"><MoneyIcon className="w-4 h-4" /> Receita Total</p>
                <p className="text-2xl font-bold text-green-800 dark:text-green-200">{totalRevenue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            </div>
            <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-xl">
                <p className="text-sm text-blue-700 dark:text-blue-300 flex items-center justify-center gap-2"><ReceiptIcon className="w-4 h-4" /> Total Faturado</p>
                <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">{totalBilled.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            </div>
            <div className="bg-red-100 dark:bg-red-900/30 p-4 rounded-xl">
                <p className="text-sm text-red-700 dark:text-red-300 flex items-center justify-center gap-2"><AlertTriangleIcon className="w-4 h-4" /> Total Pendente</p>
                <p className="text-2xl font-bold text-red-800 dark:text-red-200">{totalDue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            </div>
        </div>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-4">
            <div>
                <label htmlFor="clientStatusFilter" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Filtrar por Cliente</label>
                <select id="clientStatusFilter" value={filters.clientStatus} onChange={e => setFilters(f => ({...f, clientStatus: e.target.value}))} className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 transition">
                    <option value="">Todos</option>
                    <option value="Ativo">Ativo</option>
                    <option value="Arquivado">Arquivado</option>
                </select>
            </div>
            <div>
                <label htmlFor="paymentStatusFilter" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Filtrar por Pagamento</label>
                <select id="paymentStatusFilter" value={filters.paymentStatus} onChange={e => setFilters(f => ({...f, paymentStatus: e.target.value}))} className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 transition">
                    <option value="">Todos</option>
                    <option value="Pago">Pago</option>
                    <option value="Pendente">Pendente</option>
                    <option value="Vencido">Vencido</option>
                </select>
            </div>
            <div>
                <label htmlFor="pickupStatusFilter" className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Filtrar por Retirada</label>
                <select id="pickupStatusFilter" value={filters.pickupStatus} onChange={e => setFilters(f => ({...f, pickupStatus: e.target.value}))} className="w-full px-4 py-2 bg-slate-100 dark:bg-slate-700 border-transparent rounded-lg focus:ring-2 focus:ring-blue-500 transition">
                    <option value="">Todos</option>
                    <option value="Retirado">Retirado</option>
                    <option value="Aguardando">Aguardando</option>
                </select>
            </div>
        </div>
        
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                <thead className="bg-slate-50 dark:bg-slate-700/50">
                    <tr>
                        <SortableHeader columnKey="clientName" title="Cliente" />
                        <SortableHeader columnKey="clientStatus" title="Status Cliente" />
                        <SortableHeader columnKey="description" title="Descrição" />
                        <SortableHeader columnKey="addedDate" title="Data Adição" />
                        <SortableHeader columnKey="paymentDeadline" title="Prazo Pag." />
                        <SortableHeader columnKey="cost" title="Custo" />
                        <SortableHeader columnKey="paid" title="Pago" />
                        <SortableHeader columnKey="due" title="Pendente" />
                        <SortableHeader columnKey="paymentStatus" title="Status Pag." />
                        <SortableHeader columnKey="pickupStatus" title="Status Retirada" />
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                    {filteredAndSortedShipments.map(item => (
                        <tr key={item.shipmentId} className={`hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors ${item.clientStatus === 'Arquivado' ? 'opacity-60' : ''}`}>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-slate-900 dark:text-slate-100">{item.clientName}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm"><StatusBadge status={item.clientStatus} /></td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-600 dark:text-slate-300">{item.description}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(item.addedDate).toLocaleDateString('pt-BR')}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{item.paymentDeadline ? new Date(item.paymentDeadline).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'N/A'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{item.cost.toLocaleString('pt-BR', {style:'currency', currency:'BRL'})}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-green-600 dark:text-green-400">{item.paid.toLocaleString('pt-BR', {style:'currency', currency:'BRL'})}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-red-600 dark:text-red-400">{item.due.toLocaleString('pt-BR', {style:'currency', currency:'BRL'})}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm"><StatusBadge status={item.paymentStatus} /></td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm"><StatusBadge status={item.pickupStatus} /></td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {filteredAndSortedShipments.length === 0 && (
                <div className="text-center py-10 px-4">
                    <p className="text-slate-500 dark:text-slate-400">Nenhum volume encontrado com os filtros selecionados.</p>
                </div>
            )}
        </div>
      </div>
    </main>
  );
};

export default ShipmentSpreadsheetView;