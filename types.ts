export enum ShipmentSize {
  Pequeno = 'Pequeno',
  Medio = 'Medio',
  Grande = 'Grande',
  Especial = 'Especial',
}

export enum PaymentMethod {
  Pix = 'PIX',
  Dinheiro = 'Dinheiro',
  CartaoCredito = 'Cartão de Crédito',
  CartaoDebito = 'Cartão de Débito',
}

export interface Payment {
  id: string;
  date: string; // ISO string
  amount: number;
  paymentMethod: PaymentMethod;
}

export interface Shipment {
  id: string;
  description: string;
  size: ShipmentSize;
  cost: number;
  addedDate: string; // ISO string
  payments: Payment[];
  isPickedUp: boolean;
  paymentDeadline?: string; // ISO string
}

export interface Client {
  id: string;
  name: string;
  phone?: string;
  shipments: Shipment[];
  isActive: boolean;
}

export interface MarketProduct {
  id: string;
  name: string;
  price: number;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
}

export interface SaleRecord {
    id: string;
    date: string; // ISO string
    items: CartItem[];
    subtotal: number;
    discount: number;
    total: number;
    amountPaid: number;
    change: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
}