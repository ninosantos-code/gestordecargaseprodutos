
import React from 'react';
import { MarketProduct } from '../types';
import { PlusIcon, TagIcon, TrashIcon } from './icons';

interface ProductDashboardProps {
  products: MarketProduct[];
  onAddProduct: () => void;
  onDeleteProduct: (productId: string) => void;
}

const ProductDashboard: React.FC<ProductDashboardProps> = ({ products, onAddProduct, onDeleteProduct }) => {
  return (
    <main className="max-w-4xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">Gerenciar Produtos</h2>
          <button
            onClick={onAddProduct}
            className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-lg bg-blue-600 text-white hover:bg-blue-700 transition shadow-md"
          >
            <PlusIcon className="w-5 h-5" />
            Adicionar Produto
          </button>
        </div>

        <div className="flow-root">
          {products.length > 0 ? (
            <ul className="-my-4 divide-y divide-slate-200 dark:divide-slate-700">
              {products.map((product) => (
                <li key={product.id} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{product.name}</p>
                    <p className="text-sm text-blue-600 dark:text-blue-400">
                      {product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                    </p>
                  </div>
                  <button
                    onClick={() => onDeleteProduct(product.id)}
                    className="p-2 rounded-full text-slate-400 hover:bg-red-100 hover:text-red-600 dark:hover:bg-red-900/50 dark:hover:text-red-400 transition"
                    title="Excluir Produto"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-center py-10 px-4">
              <TagIcon className="w-12 h-12 mx-auto text-slate-400" />
              <p className="mt-4 text-slate-500 dark:text-slate-400">Nenhum produto cadastrado.</p>
              <p className="text-sm text-slate-400">Clique em "Adicionar Produto" para começar.</p>
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default ProductDashboard;