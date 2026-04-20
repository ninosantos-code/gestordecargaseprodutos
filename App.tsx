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
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => !!localStorage.getItem('loggedInUser'));
  const [authError, setAuthError] = useState('');

  const [activeView, setActiveView] = useState<View>('shipments');

  const [clients, setClients] = useState<Client[]>([]);
  const [products, setProducts] = useState<MarketProduct[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [sales, setSales] = useState<SaleRecord[]>([]);

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [clientSearchTerm, setClientSearchTerm] = useState('');

  const [isAddClientModalOpen, setIsAddClientModalOpen] = useState(false);
  const [isAddShipmentModalOpen, setIsAddShipmentModalOpen] = useState(false);
  const [isAddPaymentModalOpen, setIsAddPaymentModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
  const [isHelpModalOpen, setIsHelpModalOpen] = useState(false);
  const [isAIGeneratedMessageModalOpen, setIsAIGeneratedMessageModalOpen] = useState(false);

  const [shipmentToPay, setShipmentToPay] = useState<Shipment | null>(null);
  const [confirmationAction, setConfirmationAction] = useState<{ type: string; payload: any } | null>(null);
  const [clientForAIMessage, setClientForAIMessage] = useState<Client | null>(null);

  useEffect(() => {
    try {
      const savedClients = localStorage.getItem('clients');
      if (savedClients) setClients(JSON.parse(savedClients));

      const savedProducts = localStorage.getItem('products');
      if (savedProducts) setProducts(JSON.parse(savedProducts));

      const savedSales = localStorage.getItem('sales');
      if (savedSales) setSales(JSON.parse(savedSales));
    } catch (error) {
      console.error('Failed to parse data from localStorage', error);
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

  const filteredClients = useMemo(
    () => clients.filter(client => client.isActive && client.name.toLowerCase().includes(clientSearchTerm.toLowerCase())),
    [clients, clientSearchTerm],
  );

  const selectedClient = useMemo(() => clients.find(c => c.id === selectedClientId), [clients, selectedClientId]);

  const totalShipmentVolume = useMemo(
    () => clients.reduce((sum, client) => sum + client.shipments.length, 0),
    [clients],
  );

  const totalPending = useMemo(
    () =>
      clients.reduce((sum, client) => {
        const cost = client.shipments.reduce((acc, shipment) => acc + shipment.cost, 0);
        const paid = client.shipments.reduce(
          (acc, shipment) => acc + shipment.payments.reduce((paymentAcc, payment) => paymentAcc + payment.amount, 0),
          0,
        );
        return sum + (cost - paid);
      }, 0),
    [clients],
  );

  const totalSalesValue = useMemo(() => sales.reduce((acc, sale) => acc + sale.total, 0), [sales]);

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

  const handleGoogleCredentialLogin = (credential: string) => {
    try {
      const payloadBase64 = credential.split('.')[1];
      if (!payloadBase64) throw new Error('Google credential inválida');

      const normalizedPayload = payloadBase64.replace(/-/g, '+').replace(/_/g, '/');
      const paddedPayload = normalizedPayload.padEnd(normalizedPayload.length + ((4 - (normalizedPayload.length % 4)) % 4), '=');
      const payload = JSON.parse(atob(paddedPayload));

      const loggedUser = payload.name || payload.email || 'Google User';
      localStorage.setItem('loggedInUser', loggedUser);
      setIsAuthenticated(true);
      setAuthError('');
    } catch (error) {
      console.error('Falha no login com Google', error);
      setAuthError('Não foi possível autenticar com o Google.');
    }
  };

  const handleSocialLogin = (provider: 'google' | 'apple') => {
    if (provider === 'google') return;
    localStorage.setItem('loggedInUser', `${provider} User`);
    setIsAuthenticated(true);
    setAuthError('');
  };

  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    setIsAuthenticated(false);
  };

  const handleAddClient = (name: string, phone: string) => {
    const newClient: Client = { id: crypto.randomUUID(), name, phone, shipments: [], isActive: true };
    setClients(prev => [...prev, newClient]);
    setSelectedClientId(newClient.id);
  };

  const handleDeleteClient = (clientId: string) => {
    setConfirmationAction({ type: 'DELETE_CLIENT', payload: clientId });
    setIsConfirmationModalOpen(true);
  };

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
    setClients(prev =>
      prev.map(c =>
        c.id === selectedClientId
          ? {
              ...c,
              shipments: [...c.shipments, newShipment].sort(
                (a, b) => new Date(b.addedDate).getTime() - new Date(a.addedDate).getTime(),
              ),
            }
          : c,
      ),
    );
  };

  const handleDeleteShipment = (shipmentId: string) => {
    if (!selectedClientId) return;
    setConfirmationAction({ type: 'DELETE_SHIPMENT', payload: { clientId: selectedClientId, shipmentId } });
    setIsConfirmationModalOpen(true);
  };

  const handleTogglePickedUp = (shipmentId: string) => {
    if (!selectedClientId) return;
    setClients(prev =>
      prev.map(c =>
        c.id === selectedClientId
          ? {
              ...c,
              shipments: c.shipments.map(s => (s.id === shipmentId ? { ...s, isPickedUp: !s.isPickedUp } : s)),
            }
          : c,
      ),
    );
  };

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
    setClients(prev =>
      prev.map(c =>
        c.id === selectedClientId
          ? {
              ...c,
              shipments: c.shipments.map(s => (s.id === shipmentToPay.id ? { ...s, payments: [...s.payments, newPayment] } : s)),
            }
          : c,
      ),
    );
  };

  const handleConfirmAction = () => {
    if (!confirmationAction) return;
    const { type, payload } = confirmationAction;
    if (type === 'DELETE_CLIENT') {
      setClients(prev => prev.map(c => (c.id === payload ? { ...c, isActive: false } : c)));
      if (selectedClientId === payload) setSelectedClientId(null);
    } else if (type === 'DELETE_SHIPMENT') {
      setClients(prev =>
        prev.map(c =>
          c.id === payload.clientId
            ? {
                ...c,
                shipments: c.shipments.filter(s => s.id !== payload.shipmentId),
              }
            : c,
        ),
      );
    }
    setIsConfirmationModalOpen(false);
    setConfirmationAction(null);
  };

  const handleAddProduct = (name: string, price: number) => {
    const newProduct: MarketProduct = { id: crypto.randomUUID(), name, price };
    setProducts(prev => [...prev, newProduct]);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
  };

  const handleAddToCart = (product: MarketProduct) => {
    setCart(prev => {
      const existingItem = prev.find(item => item.productId === product.id);
      if (existingItem) {
        return prev.map(item =>
          item.productId === product.id ? { ...item, quantity: item.quantity + 1 } : item,
        );
      }
      return [...prev, { productId: product.id, name: product.name, price: product.price, quantity: 1 }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart(prev => prev.filter(item => item.productId !== productId));
    } else {
      setCart(prev => prev.map(item => (item.productId === productId ? { ...item, quantity: newQuantity } : item)));
    }
  };

  const handleCheckout = () => {
    if (cart.length > 0) {
      setIsCheckoutModalOpen(true);
    }
  };

  const handleFinalizeSale = (subtotal: number, discount: number, total: number, amountPaid: number, change: number) => {
    const newSale: SaleRecord = {
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      items: cart,
      subtotal,
      discount,
      total,
      amountPaid,
      change,
    };
    setSales(prev => [...prev, newSale]);
    setCart([]);
    setIsCheckoutModalOpen(false);
  };

  const handleOpenAIGeneratedMessageModal = () => {
    if (selectedClient) {
      setClientForAIMessage(selectedClient);
      setIsAIGeneratedMessageModalOpen(true);
    }
  };

  if (!isAuthenticated) {
    return (
      <Login
        onLogin={handleLogin}
        onRegister={handleRegister}
        onSocialLogin={handleSocialLogin}
        onGoogleCredentialLogin={handleGoogleCredentialLogin}
        error={authError}
      />
    );
  }

  const navButtons: Array<{ label: string; view: View }> = [
    { label: 'Volumes', view: 'shipments' },
    { label: 'Planilha Volumes', view: 'shipmentSpreadsheet' },
    { label: 'Planilha Vendas', view: 'salesSpreadsheet' },
    { label: 'Ponto de Venda', view: 'market' },
    { label: 'Produtos', view: 'dashboard' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-blue-100 text-slate-800">
      <header className="sticky top-0 z-40 border-b border-white/40 bg-white/75 backdrop-blur-xl shadow-sm">
        <nav className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">Controle operacional</p>
              <h1 className="text-2xl font-black text-slate-900">Gestão de Envios</h1>
            </div>
            <button
              onClick={handleLogout}
              className="w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 md:w-auto"
            >
              Sair
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {navButtons.map(button => (
              <button
                key={button.view}
                onClick={() => setActiveView(button.view)}
                className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                  activeView === button.view
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/25'
                    : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-100'
                }`}
              >
                {button.label}
              </button>
            ))}
          </div>
        </nav>
      </header>

      {activeView === 'shipments' && (
        <main className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
          <section className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-white/85 p-4 shadow-sm ring-1 ring-slate-200/70">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Clientes ativos</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{filteredClients.length}</p>
            </div>
            <div className="rounded-2xl bg-white/85 p-4 shadow-sm ring-1 ring-slate-200/70">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Volumes cadastrados</p>
              <p className="mt-1 text-3xl font-bold text-slate-900">{totalShipmentVolume}</p>
            </div>
            <div className="rounded-2xl bg-white/85 p-4 shadow-sm ring-1 ring-slate-200/70">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Saldo pendente</p>
              <p className="mt-1 text-3xl font-bold text-red-600">
                {totalPending.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </p>
            </div>
          </section>

          <section className="grid grid-cols-1 gap-6 lg:grid-cols-3 lg:items-stretch">
            <div className="flex min-h-[420px] flex-col lg:col-span-1">
              <ClientList
                clients={filteredClients}
                selectedClientId={selectedClientId}
                onSelectClient={setSelectedClientId}
                searchTerm={clientSearchTerm}
                onSearchChange={setClientSearchTerm}
              />
              <button
                onClick={() => setIsAddClientModalOpen(true)}
                className="mt-4 w-full rounded-xl bg-blue-600 px-4 py-3 font-bold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700"
              >
                Adicionar Cliente
              </button>
            </div>
            <div className="min-h-[420px] lg:col-span-2">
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
          </section>
        </main>
      )}

      {activeView === 'shipmentSpreadsheet' && <ShipmentSpreadsheetView clients={clients} />}
      {activeView === 'salesSpreadsheet' && <SalesSpreadsheetView sales={sales} />}
      {activeView === 'market' && (
        <MarketView products={products} cart={cart} onAddToCart={handleAddToCart} onUpdateCartQuantity={handleUpdateCartQuantity} onCheckout={handleCheckout} />
      )}
      {activeView === 'dashboard' && <ProductDashboard products={products} onAddProduct={() => setIsAddProductModalOpen(true)} onDeleteProduct={handleDeleteProduct} />}

      <div className="pointer-events-none fixed bottom-6 left-1/2 hidden -translate-x-1/2 rounded-full bg-slate-900 px-6 py-2 text-xs font-semibold text-white shadow-xl md:block">
        Vendas acumuladas: {totalSalesValue.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
      </div>

      <button
        onClick={() => setIsHelpModalOpen(true)}
        className="fixed bottom-6 right-6 z-50 rounded-full bg-blue-600 p-4 text-white shadow-lg shadow-blue-700/30 transition hover:scale-105 hover:bg-blue-700"
        aria-label="Ajuda"
      >
        <HelpCircleIcon className="h-6 w-6" />
      </button>

      <AddClientForm isOpen={isAddClientModalOpen} onClose={() => setIsAddClientModalOpen(false)} onAddClient={handleAddClient} />
      {selectedClient && (
        <AddShipmentForm
          isOpen={isAddShipmentModalOpen}
          onClose={() => setIsAddShipmentModalOpen(false)}
          onAddShipment={handleAddShipment}
          clientName={selectedClient.name}
        />
      )}
      {selectedClient && shipmentToPay && (
        <AddPaymentForm
          isOpen={isAddPaymentModalOpen}
          onClose={() => {
            setIsAddPaymentModalOpen(false);
            setShipmentToPay(null);
          }}
          onAddPayment={handleAddPayment}
          shipment={shipmentToPay}
          clientName={selectedClient.name}
        />
      )}
      <AddProductForm isOpen={isAddProductModalOpen} onClose={() => setIsAddProductModalOpen(false)} onAddProduct={handleAddProduct} />
      <CheckoutForm isOpen={isCheckoutModalOpen} onClose={() => setIsCheckoutModalOpen(false)} cart={cart} onFinalizeSale={handleFinalizeSale} />
      <HelpModal isOpen={isHelpModalOpen} onClose={() => setIsHelpModalOpen(false)} />
      <AIGeneratedMessageModal
        isOpen={isAIGeneratedMessageModalOpen}
        onClose={() => setIsAIGeneratedMessageModalOpen(false)}
        client={clientForAIMessage}
      />
      <ConfirmationModal
        isOpen={isConfirmationModalOpen}
        onClose={() => setIsConfirmationModalOpen(false)}
        onConfirm={handleConfirmAction}
        title="Confirmar Ação"
        message={
          confirmationAction?.type === 'DELETE_CLIENT'
            ? 'Tem certeza que deseja arquivar este cliente? Ele não aparecerá na lista principal, mas seus dados serão mantidos para relatórios.'
            : 'Tem certeza que deseja excluir este volume? Esta ação não pode ser desfeita.'
        }
      />
    </div>
  );
};

export default App;
