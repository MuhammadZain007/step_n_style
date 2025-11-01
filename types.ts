export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}

export type NewReview = Omit<Review, 'id' | 'date'>;

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  category: string;
  stock: number;
  sizes: number[];
  reviews: Review[];
}

export interface CartItem extends Product {
  selectedSize: number;
  quantity: number;
}

export interface Order {
  id: string;
  customerEmail: string;
  items: CartItem[];
  totalPrice: number;
  shippingFee: number;
  paymentMethod: string;
  shippingInfo: Record<string, string>;
  date: string;
  status: 'Pending' | 'Confirmed';
}

export interface SiteSettings {
  facebookUrl: string;
  twitterUrl: string;
  instagramUrl: string;
  phone1: string;
  phone2: string;
  shippingFee: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
  accountName: string;
  accountNumber: string;
  enabled: boolean;
}

// For the direct user-to-admin chat
export interface ChatMessage {
  id: string;
  sender: 'user' | 'admin';
  text: string;
  timestamp: number;
}

export interface ChatSession {
  userEmail: string;
  messages: ChatMessage[];
  lastAdminReadTimestamp: number;
}