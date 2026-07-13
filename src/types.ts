export interface Product {
  id?: string;
  name: string;
  category: string;
  brand: string;
  sku: string;
  price: number;
  discountPrice?: number;
  stock: number;
  colors: string[];
  sizes: string[];
  description: string;
  images: string[]; // Base64 or online URLs
  rating: number;
  reviews?: Review[];
}

export interface Review {
  id: string;
  customerName: string;
  rating: number;
  comment: string;
  date: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  discountPrice?: number;
  color?: string;
  size?: string;
  quantity: number;
  image: string;
}

export interface Order {
  id?: string;
  invoiceId: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerEmail?: string;
  items: OrderItem[];
  totalAmount: number;
  status: "Pending" | "Confirmed" | "Paid" | "Processing" | "Shipped" | "Delivered" | "Cancelled";
  paymentMethod: "bKash" | "Nagad" | "Rocket" | "Cash on Delivery";
  paymentNumber?: string;
  transactionId?: string;
  paymentAmount?: number;
  screenshotUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessage {
  sender: "user" | "assistant";
  text: string;
  timestamp: string;
}

export interface ChatSession {
  id?: string;
  customerName?: string;
  customerPhone?: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}

export interface SystemSettings {
  id?: string;
  shopName: string;
  logoUrl?: string;
  address: string;
  googleMapUrl?: string;
  contactMobile: string;
  whatsappNumber: string;
  contactEmail: string;
  facebookUrl?: string;
  instagramUrl?: string;
  tiktokUrl?: string;
  youtubeUrl?: string;
  bkashWallet: string;
  nagadWallet: string;
  rocketWallet: string;
  paymentInstruction: string;
  themePreset: "Premium Gold" | "Royal Blue" | "Classic Charcoal" | "Emerald Luxury";
  bannerImage?: string;
  bannerTitle: string;
  bannerDescription: string;
  offerTitle: string;
  offerDescription: string;
  offerDiscount?: number;
  offerImage?: string;
  chatBotEnabled: boolean;
  chatBotInstructions: string;
  adminPassword?: string;
}
