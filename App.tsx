import React, { useState, useEffect, useMemo } from 'react';
import { Client, Shipment, ShipmentSize, PaymentMethod, MarketProduct, CartItem, SaleRecord } from './types';
import Login from './components/Login';
import ClientList from './components/ClientList';
import ClientDetails from './components/ClientDetails';
import AddClientForm from './components/AddClientForm';
import AddShipmentForm from './components/AddShipmentForm';
import AddPaymentForm from './components/AddPaymentForm';
import ConfirmationModal from './components/ConfirmationModal';
import MarketView from './components/MarketView';
import ProductDashboard from './components/CreatorDashboard';
import ShipmentSpreadsheetView from './components/SpreadsheetView';
import SalesSpreadsheetView from './components/SalesSpreadsheetView';
import AddProductForm from './components/AddProductForm';
import CheckoutForm from './components/CheckoutForm';
import HelpModal from './components/HelpModal';
import AIGeneratedMessageModal from './components/AIGeneratedMessageModal';
import { HelpCircleIcon } from './components/icons';

type View = 'shipments' | 'market' | 'dashboard' | 'shipmentSpreadsheet' | 'salesSpreadsheet';

const App: React.FC = () => {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !!localStorage.getItem('loggedInUser'));
  const [authError, setAuthError] = useState('');

  // App View State
  const [activeView, setActiveView] = useState<View>('shipments');

  // Data State
  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<MarketProduct[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);

  // UI State
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientSearchTerm, setClientSearchTerm] = useState('');
  
  // Modal State
  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
  const [isAddShipmentModalOpen, setIsAddShipmentModalOpen] = useState(false);
  const [isAddPaymentModalOpen, setIsAddPaymentModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isAIGeneratedMessageModalOpen, setIsAIGeneratedMessageModalOpen] = useState(false);
  
  // State for Modals that need context
  const [shipmentToPay, setShipmentToPay] = useState<Shipment | null>(null);
  const [confirmationAction, setConfirmationAction] = useState<{ type: string; payload: any } | null>(null);
  const [clientForAIMessage, setClientForAIMessage] = useState<Client | null>(null);
  
  // Data persistence
  useEffect(() => {
    try {
        const savedClients = localStorage.getItem('clients');
        if (savedClients) setClients(JSON.parse(savedClients));
        
        const savedProducts = localStorage.getItem('products');
        if (savedProducts) setProducts(JSON.parse(savedProducts));
        
        const savedSales = localStorage.getItem('sales');
        if (savedSales) setSales(JSON.parse(savedSales));
    } catch (error) {
        console.error("Failed to parse data from localStorage", error);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('clients', JSON.stringify(clients));
  }, [clients]);

  useEffect(() => {
    localStorage.setItem('products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('sales', JSON.stringify(sales));
  }, [sales]);


  // Derived State
  const filteredClients = useMemo(() =>
    clients.filter(client =>
      client.isActive && client.name.toLowerCase().includes(clientSearchTerm.toLowerCase())
    ), [clients, clientSearchTerm]);

  const selectedClient = useMemo(() =>
    clients.find(c => c.id === selectedClientId), [clients, selectedClientId]);

  // Auth Handlers
  const handleLogin = (user: string, pass: string) => {
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (users[user] && users[user] === pass) {
      localStorage.setItem('loggedInUser', user);
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('Usuário ou senha inválidos.');
    }
  };

  const handleRegister = (user: string, pass: string) => {
    const users = JSON.parse(localStorage.getItem('users') || '{}');
    if (users[user]) {
      setAuthError('Usuário já existe.');
    } else {
      users[user] = pass;
      localStorage.setItem('users', JSON.stringify(users));
      handleLogin(user, pass);
    }
  };

  const handleSocialLogin = (provider: 'google' | 'apple') => {
    // In a real app, this would involve an OAuth flow.
    // Here, we'll just simulate a successful login.
    localStorage.setItem('loggedInUser', `${provider} User`);
    setIsAuthenticated(true);
    setAuthError('');
  };

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    setIsAuthenticated(false);
  };
  
  // Client Handlers
  const handleAddClient = (name: string, phone: string) => {
    const newClient: Client = { id: crypto.randomUUID(), name, phone, shipments: [], isActive: true };
    setClients(prev => [...prev, newClient]);
    setSelectedClientId(newClient.id);
  };

  const handleDeleteClient = (clientId: string) => {
    setConfirmationAction({ type: 'DELETE_CLIENT', payload: clientId });
    setIsConfirmationModalOpen(true);
  };
  
  // Shipment Handlers
  const handleAddShipment = (description: string, size: ShipmentSize, cost: number, paymentDeadline?: string) => {
    if (!selectedClientId) return;
    const newShipment: Shipment = {
      id: crypto.randomUUID(),
      description,
      size,
      cost,
      paymentDeadline,
      addedDate: new Date().toISOString(),
      isPickedUp: false,
      payments: [],
    };
    setClients(prev => prev.map(c => c.id === selectedClientId ? { ...c, shipments: [...c.shipments, newShipment].sort((a,b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime()) } : c));
  };
  
  const handleDeleteShipment = (shipmentId: string) => {
      if (!selectedClientId) return;
      setConfirmationAction({ type: 'DELETE_SHIPMENT', payload: { clientId: selectedClientId, shipmentId } });
      setIsConfirmationModalOpen(true);
  };
  
  const handleTogglePickedUp = (shipmentId: string) => {
    if (!selectedClientId) return;
    setClients(prev => prev.map(c => c.id === selectedClientId ? {
        ...c,
        shipments: c.shipments.map(s => s.id === shipmentId ? { ...s, isPickedUp: !s.isPickedUp } : s)
    } : c))
  }

  // Payment Handlers
  const handleOpenAddPaymentModal = (shipmentId: string) => {
      const shipment = selectedClient?.shipments.find(s => s.id === shipmentId);
      if (shipment) {
          setShipmentToPay(shipment);
          setIsAddPaymentModalOpen(true);
      }
  };
  
  const handleAddPayment = (amount: number, paymentMethod: PaymentMethod) => {
      if (!selectedClientId || !shipmentToPay) return;
      const newPayment = { id: crypto.randomUUID(), date: new Date().toISOString(), amount, paymentMethod };
      setClients(prev => prev.map(c => c.id === selectedClientId ? {
          ...c,
          shipments: c.shipments.map(s => s.id === shipmentToPay.id ? { ...s, payments: [...s.payments, newPayment] } : s)
      } : c));
  }
  
  // Confirmation Handler
  const handleConfirmAction = () => {
    if (!confirmationAction) return;
    const { type, payload } = confirmationAction;
    if (type === 'DELETE_CLIENT') {
        // Soft delete: set isActive to false instead of removing
        setClients(prev => prev.map(c => c.id === payload ? { ...c, isActive: false } : c));
        if(selectedClientId === payload) setSelectedClientId(null);
    } else if (type === 'DELETE_SHIPMENT') {
        setClients(prev => prev.map(c => c.id === payload.clientId ? {
            ...c, shipments: c.shipments.filter(s => s.id !== payload.shipmentId)
        } : c));
    }
    setIsConfirmationModalOpen(false);
    setConfirmationAction(null);
  };

  // Market Handlers
  const handleAddProduct = (name: string, price: number) => {
      const newProduct: MarketProduct = { id: crypto.randomUUID(), name, price };
      setProducts(prev => [...prev, newProduct]);
  }
  const handleDeleteProduct = (productId: string) => {
      setProducts(prev => prev.filter(p => p.id !== productId));
  }
  const handleAddToCart = (product: MarketProduct) => {
      setCart(prev => {
          const existingItem = prev.find(item => item.productId === product.id);
          if (existingItem) {
              return prev.map(item => item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item);
          }
          return [...prev, { productId: product.id, name: product.name, price: product.price, quantity: 1 }];
      });
  }
  const handleUpdateCartQuantity = (productId: string, newQuantity: number) => {
      if (newQuantity <= 0) {
          setCart(prev => prev.filter(item => item.productId !== productId));
      } else {
          setCart(prev => prev.map(item => item.productId === productId ? { ...item, quantity: newQuantity } : item));
      }
  }
  const handleCheckout = () => {
      if(cart.length > 0) {
        setIsCheckoutModalOpen(true);
      }
  }
  const handleFinalizeSale = (subtotal: number, discount: number, total: number, amountPaid: number, change: number) => {
    const newSale: SaleRecord = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        items: cart,
        subtotal,
        discount,
        total,
        amountPaid,
        change
    };
    setSales(prev => [...prev, newSale]);
    setCart([]);
    setIsCheckoutModalOpen(false);
  }

  // AI Message Handler
  const handleOpenAIGeneratedMessageModal = () => {
    if (selectedClient) {
        setClientForAIMessage(selectedClient);
        setIsAIGeneratedMessageModalOpen(true);
    }
  };

  if (!isAuthenticated) {
    return <Login onLogin={handleLogin} onRegister={handleRegister} onSocialLogin={handleSocialLogin} error={authError} />;
  }

  return (
    <div className="bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 min-h-screen font-sans">
        <header className="bg-white dark:bg-slate-800/50 backdrop-blur-sm shadow-md sticky top-0 z-40">
            <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    <div className="flex items-center gap-4">
                        <h1 className="text-xl font-bold text-blue-600 dark:text-blue-400">Gestão de Envios</h1>
                        <div className="hidden md:block">
                            <div className="ml-10 flex items-baseline space-x-4">
                                <button onClick={() => setActiveView('shipments')} className={`${activeView === 'shipments' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'} px-3 py-2 rounded-md text-sm font-medium transition`}>Volumes</button>
                                <button onClick={() => setActiveView('shipmentSpreadsheet')} className={`${activeView === 'shipmentSpreadsheet' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'} px-3 py-2 rounded-md text-sm font-medium transition`}>Planilha Volumes</button>
                                <button onClick={() => setActiveView('salesSpreadsheet')} className={`${activeView === 'salesSpreadsheet' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'} px-3 py-2 rounded-md text-sm font-medium transition`}>Planilha Vendas</button>
                                <button onClick={() => setActiveView('market')} className={`${activeView === 'market' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'} px-3 py-2 rounded-md text-sm font-medium transition`}>Ponto de Venda</button>
                                <button onClick={() => setActiveView('dashboard')} className={`${activeView === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'} px-3 py-2 rounded-md text-sm font-medium transition`}>Produtos</button>
                            </div>
                        </div>
                    </div>
                    <button onClick={handleLogout} className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-red-500 hover:bg-red-600 transition">Sair</button>
                </div>
            </nav>
        </header>

        {activeView === 'shipments' && (
            <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-120px)]">
                    <div className="lg:col-span-1 flex flex-col">
                        <ClientList
                            clients={filteredClients}
                            selectedClientId={selectedClientId}
                            onSelectClient={setSelectedClientId}
                            searchTerm={clientSearchTerm}
                            onSearchChange={setClientSearchTerm}
                        />
                        <button onClick={() => setIsAddClientModalOpen(true)} className="mt-4 w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 transition shadow-lg">
                            Adicionar Cliente
                        </button>
                    </div>
                    <div className="lg:col-span-2">
                        <ClientDetails
                            client={selectedClient}
                            onAddShipment={() => setIsAddShipmentModalOpen(true)}
                            onDeleteClient={handleDeleteClient}
                            onDeleteShipment={handleDeleteShipment}
                            onAddPayment={handleOpenAddPaymentModal}
                            onTogglePickedUp={handleTogglePickedUp}
                            onOpenAIGeneratedMessageModal={handleOpenAIGeneratedMessageModal}
                        />
                    </div>
                </div>
            </main>
        )}
        
        {activeView === 'shipmentSpreadsheet' && <ShipmentSpreadsheetView clients={clients} />}
        {activeView === 'salesSpreadsheet' && <SalesSpreadsheetView sales={sales} />}
        {activeView === 'market' && <MarketView products={products} cart={cart} onAddToCart={handleAddToCart} onUpdateCartQuantity={handleUpdateCartQuantity} onCheckout={handleCheckout} />}
        {activeView === 'dashboard' && <ProductDashboard products={products} onAddProduct={() => setIsAddProductModalOpen(true)} onDeleteProduct={handleDeleteProduct} />}

        {/* FAB Help Button */}
        <button
          onClick={() => setIsHelpModalOpen(true)}
          className="fixed bottom-6 right-6 bg-blue-600 text-white p-4 rounded-full shadow-lg hover:bg-blue-700 transition transform hover:scale-110 z-50"
          aria-label="Ajuda"
        >
          <HelpCircleIcon className="w-6 h-6" />
        </button>


        {/* Modals */}
        <AddClientForm isOpen={isAddClientModalOpen} onClose={() => setIsAddClientModalOpen(false)} onAddClient={handleAddClient} />
        {selectedClient && (
            <AddShipmentForm isOpen={isAddShipmentModalOpen} onClose={() => setIsAddShipmentModalOpen(false)} onAddShipment={handleAddShipment} clientName={selectedClient.name} />
        )}
        {selectedClient && shipmentToPay && (
            <AddPaymentForm isOpen={isAddPaymentModalOpen} onClose={() => {setIsAddPaymentModalOpen(false); setShipmentToPay(null);}} onAddPayment={handleAddPayment} shipment={shipmentToPay} clientName={selectedClient.name} />
        )}
        <AddProductForm isOpen={isAddProductModalOpen} onClose={() => setIsAddProductModalOpen(false)} onAddProduct={handleAddProduct} />
        <CheckoutForm isOpen={isCheckoutModalOpen} onClose={() => setIsCheckoutModalOpen(false)} cart={cart} onFinalizeSale={handleFinalizeSale} />
        <HelpModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
        <AIGeneratedMessageModal isOpen={isAIGeneratedMessageModalOpen} onClose={() => setIsAIGeneratedMessageModalOpen(false)} client={clientForAIMessage} />
        <ConfirmationModal 
            isOpen={isConfirmationModalOpen}
            onClose={() => setIsConfirmationModalOpen(false)}
            onConfirm={handleConfirmAction}
            title={`Confirmar Ação`}
            message={
                confirmationAction?.type === 'DELETE_CLIENT'
                ? 'Tem certeza que deseja arquivar este cliente? Ele não aparecerá na lista principal, mas seus dados serão mantidos para relatórios.'
                : 'Tem certeza que deseja excluir este volume? Esta ação não pode ser desfeita.'
            }
        />
    </div>
  );
}

export default App;