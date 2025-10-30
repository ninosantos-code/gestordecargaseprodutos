import React, { useState, useMemo } from 'react';
import { SaleRecord } from '../types';
import { DollarSignIcon, FileDownIcon, ArrowUpDownIcon, ShoppingCartIcon, TagIcon } from './icons';

type SortDirection = 'asc' | 'desc';
type SortKey = keyof SaleRecord | 'itemCount';

interface SortConfig {
  key: SortKey;
  direction: SortDirection;
}

const SalesSpreadsheetView: React.FC<{ sales: SaleRecord[] }> = ({ sales }) => {
  const [sortConfig, setSortConfig] = useState<SortConfig | null>({ key: 'date', direction: 'desc' });

  const { totalRevenue, totalSales, averageTicket } = useMemo(() => {
    const revenue = sales.reduce((acc, s) => acc + s.total, 0);
    const count = sales.length;
    return {
      totalRevenue: revenue,
      totalSales: count,
      averageTicket: count > 0 ? revenue / count : 0,
    };
  }, [sales]);

  const sortedSales = useMemo(() => {
    let sortableSales = [...sales];
    if (sortConfig !== null) {
      sortableSales.sort((a, b) => {
        let aValue, bValue;

        if (sortConfig.key === 'itemCount') {
          aValue = a.items.reduce((sum, item) => sum + item.quantity, 0);
          bValue = b.items.reduce((sum, item) => sum + item.quantity, 0);
        } else {
          aValue = a[sortConfig.key as keyof SaleRecord];
          bValue = b[sortConfig.key as keyof SaleRecord];
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'asc' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'asc' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableSales;
  }, [sales, sortConfig]);

  const requestSort = (key: SortKey) => {
    let direction: SortDirection = 'asc';
    if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleExportCSV = () => {
    const headers = [
      "ID da Venda", "Data", "Itens", "Subtotal (R$)", "Desconto (R$)", "Total (R$)", "Valor Pago (R$)", "Troco (R$)"
    ];
    
    const rows = sortedSales.map(sale => {
      const itemsString = sale.items.map(item => `${item.quantity}x ${item.name}`).join('; ');
      return [
        sale.id,
        new Date(sale.date).toLocaleString('pt-BR'),
        `"${itemsString.replace(/"/g, '""')}"`,
        sale.subtotal.toFixed(2),
        sale.discount.toFixed(2),
        sale.total.toFixed(2),
        sale.amountPaid.toFixed(2),
        sale.change.toFixed(2)
      ].join(',');
    });
    
    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(','), ...rows].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "relatorio_vendas.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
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
            <DollarSignIcon className="w-7 h-7" />
            Planilha de Vendas (PDV)
          </h2>
          <button onClick={handleExportCSV} className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-green-600 text-white hover:bg-green-700 transition shadow-md">
            <FileDownIcon className="w-5 h-5" />
            Exportar para CSV
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 text-center">
            <div className="bg-green-100 dark:bg-green-900/30 p-4 rounded-xl">
                <p className="text-sm text-green-700 dark:text-green-300 flex items-center justify-center gap-2"><DollarSignIcon className="w-4 h-4" /> Total Vendido</p>
                <p className="text-2xl font-bold text-green-800 dark:text-green-200">{totalRevenue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            </div>
            <div className="bg-blue-100 dark:bg-blue-900/30 p-4 rounded-xl">
                <p className="text-sm text-blue-700 dark:text-blue-300 flex items-center justify-center gap-2"><ShoppingCartIcon className="w-4 h-4" /> Vendas Realizadas</p>
                <p className="text-2xl font-bold text-blue-800 dark:text-blue-200">{totalSales}</p>
            </div>
            <div className="bg-yellow-100 dark:bg-yellow-900/30 p-4 rounded-xl">
                <p className="text-sm text-yellow-700 dark:text-yellow-300 flex items-center justify-center gap-2"><TagIcon className="w-4 h-4" /> Ticket Médio</p>
                <p className="text-2xl font-bold text-yellow-800 dark:text-yellow-200">{averageTicket.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</p>
            </div>
        </div>
        
        <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-700">
                <thead className="bg-slate-50 dark:bg-slate-700/50">
                    <tr>
                        <SortableHeader columnKey="date" title="Data" />
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 dark:text-slate-300 uppercase tracking-wider">Itens</th>
                        <SortableHeader columnKey="itemCount" title="Qtd. Itens" />
                        <SortableHeader columnKey="subtotal" title="Subtotal" />
                        <SortableHeader columnKey="discount" title="Desconto" />
                        <SortableHeader columnKey="total" title="Total Final" />
                    </tr>
                </thead>
                <tbody className="bg-white dark:bg-slate-800 divide-y divide-slate-200 dark:divide-slate-700">
                    {sortedSales.map(sale => (
                        <tr key={sale.id} className="hover:bg-slate-50 dark:hover:bg-slate-700/50 transition-colors">
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{new Date(sale.date).toLocaleString('pt-BR')}</td>
                            <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-300 max-w-xs truncate" title={sale.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}>
                                {sale.items.map(i => `${i.quantity}x ${i.name}`).join(', ')}
                            </td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400 text-center">{sale.items.reduce((sum, item) => sum + item.quantity, 0)}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-slate-500 dark:text-slate-400">{sale.subtotal.toLocaleString('pt-BR', {style:'currency', currency:'BRL'})}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm text-red-600 dark:text-red-400">{sale.discount > 0 ? sale.discount.toLocaleString('pt-BR', {style:'currency', currency:'BRL'}) : '-'}</td>
                            <td className="px-4 py-3 whitespace-nowrap text-sm font-semibold text-slate-900 dark:text-slate-100">{sale.total.toLocaleString('pt-BR', {style:'currency', currency:'BRL'})}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
            {sortedSales.length === 0 && (
                <div className="text-center py-16 px-4">
                    <ShoppingCartIcon className="w-16 h-16 mx-auto text-slate-400" />
                    <p className="mt-4 text-slate-500 dark:text-slate-400">Nenhuma venda foi registrada ainda.</p>
                    <p className="text-sm text-slate-400">Vá para o Ponto de Venda para começar.</p>
                </div>
            )}
        </div>
      </div>
    </main>
  );
};

export default SalesSpreadsheetView;