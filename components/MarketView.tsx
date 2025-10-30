import React, { useState, useMemo } from 'react';
import { MarketProduct, CartItem } from '../types';
import { TagIcon, ShoppingCartIcon, PlusIcon, TrashIcon, SearchIcon } from './icons';

interface MarketViewProps {
  products: MarketProduct[];
  cart: CartItem[];
  onAddToCart: (product: MarketProduct) => void;
  onUpdateCartQuantity: (productId: string, newQuantity: number) => void;
  onCheckout: () => void;
}

const ProductGrid: React.FC<{ products: MarketProduct[], onAddToCart: (product: MarketProduct) => void }> = ({ products, onAddToCart }) => (
  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
    {products.length > 0 ? products.map(product => (
      <button 
        key={product.id}
        onClick={() => onAddToCart(product)}
        className="bg-white dark:bg-slate-800 rounded-xl shadow-md hover:shadow-lg hover:scale-105 transition-all p-4 text-center"
      >
        <p className="font-bold text-slate-800 dark:text-slate-100 truncate">{product.name}</p>
        <p className="text-blue-600 dark:text-blue-400 font-semibold mt-1">
          {product.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
        </p>
      </button>
    )) : (
        <div className="col-span-full text-center py-10 px-4">
            <TagIcon className="w-12 h-12 mx-auto text-slate-400" />
            <p className="mt-4 text-slate-500 dark:text-slate-400">Nenhum produto cadastrado.</p>
            <p className="text-sm text-slate-400">Clique em "Adicionar Produto" para começar.</p>
        </div>
    )}
  </div>
);

const ShoppingCart: React.FC<{
  cart: CartItem[], 
  onUpdateCartQuantity: (productId: string, newQuantity: number) => void,
  onCheckout: () => void 
}> = ({ cart, onUpdateCartQuantity, onCheckout }) => {
  const subtotal = useMemo(() => cart.reduce((sum, item) => sum + item.price * item.quantity, 0), [cart]);

  return (
    <div className="bg-white dark:bg-slate-800/50 rounded-2xl shadow-lg p-4 h-full flex flex-col">
      <h3 className="text-xl font-bold mb-4 px-2 text-slate-800 dark:text-white">Carrinho</h3>
      <div className="flex-grow overflow-y-auto -mr-2 pr-2">
        {cart.length > 0 ? (
          <ul className="space-y-3">
            {cart.map(item => (
              <li key={item.productId} className="flex items-center gap-4 bg-slate-50 dark:bg-slate-700/50 p-2 rounded-lg">
                <div className="flex-grow">
                  <p className="font-semibold text-slate-800 dark:text-slate-100">{item.name}</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    {item.price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => onUpdateCartQuantity(item.productId, item.quantity - 1)} className="w-6 h-6 rounded-md bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 transition">-</button>
                  <span className="font-bold w-6 text-center">{item.quantity}</span>
                  <button onClick={() => onUpdateCartQuantity(item.productId, item.quantity + 1)} className="w-6 h-6 rounded-md bg-slate-200 dark:bg-slate-600 hover:bg-slate-300 dark:hover:bg-slate-500 transition">+</button>
                </div>
                <p className="font-semibold w-20 text-right">
                  {(item.price * item.quantity).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                </p>
                <button onClick={() => onUpdateCartQuantity(item.productId, 0)} className="p-1 text-slate-400 hover:text-red-500 transition">
                  <TrashIcon className="w-4 h-4" />
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <div className="text-center py-10 px-4 h-full flex flex-col justify-center items-center">
            <ShoppingCartIcon className="w-16 h-16 mx-auto text-slate-400 dark:text-slate-500" />
            <p className="mt-4 text-slate-500 dark:text-slate-400">Seu carrinho está vazio.</p>
            <p className="text-sm text-slate-400">Adicione produtos da lista ao lado.</p>
          </div>
        )}
      </div>
      {cart.length > 0 && (
        <div className="border-t border-slate-200 dark:border-slate-700 mt-4 pt-4">
          <div className="flex justify-between items-center mb-4 px-2">
            <span className="text-lg font-medium">Subtotal:</span>
            <span className="text-2xl font-bold text-slate-900 dark:text-white">
              {subtotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
            </span>
          </div>
          <button
            onClick={onCheckout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 text-lg font-semibold rounded-lg bg-green-600 text-white hover:bg-green-700 transition shadow-lg"
          >
            Finalizar Compra
          </button>
        </div>
      )}
    </div>
  );
};


const MarketView: React.FC<MarketViewProps> = ({ products, cart, onAddToCart, onUpdateCartQuantity, onCheckout }) => {
  const [productSearch, setProductSearch] = useState('');

  const filteredProducts = useMemo(() =>
    products.filter(p => p.name.toLowerCase().includes(productSearch.toLowerCase()))
  , [products, productSearch]);

  return (
    <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-120px)]">
        
        {/* Product List */}
        <div className="lg:col-span-2 bg-slate-100/50 dark:bg-slate-800/20 rounded-2xl p-4 flex flex-col">
           <div className="relative mb-4">
             <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
             <input
               type="text"
               placeholder="Pesquisar produto..."
               value={productSearch}
               onChange={(e) => setProductSearch(e.target.value)}
               className="w-full bg-white dark:bg-slate-700 border border-transparent focus:ring-2 focus:ring-blue-500 focus:border-blue-500 rounded-lg pl-10 pr-4 py-2 transition shadow-sm"
             />
           </div>
          <div className="flex-grow overflow-y-auto -mr-2 pr-2">
            <ProductGrid products={filteredProducts} onAddToCart={onAddToCart} />
          </div>
        </div>

        {/* Shopping Cart */}
        <div className="lg:col-span-1">
          <ShoppingCart cart={cart} onUpdateCartQuantity={onUpdateCartQuantity} onCheckout={onCheckout} />
        </div>

      </div>
    </main>
  );
};

export default MarketView;