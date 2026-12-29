export type UserRole = "ADMIN" | "USER";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  discountPercent?: number;
  stock: number;
  categoryId?: number;
  colors: string[];
  sizes: string[];
  images: string[];
}

export interface CartItem {
  product: Product;
  color: string;
  size: string;
  quantity: number;
}

export type OrderStatus =
  | "AGUARDANDO_PAGAMENTO"
  | "PAGO"
  | "EM_PREPARACAO"
  | "ENVIADO"
  | "ENTREGUE"
  | "CANCELADO";

export interface Order {
  id: number;
  user_id: number;
  total_amount: number;
  payment_method: "PIX" | "CARTAO_CREDITO" | "CARTAO_DEBITO";
  status: OrderStatus;
  shipping_address: Record<string, string>;
  pix_code?: string | null;
  created_at: string;
}