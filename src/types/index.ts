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

export interface ProductVariant {
  id: number;
  sku: string;
  color: string;
  size: string;
  stock: number;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  discountPercent?: number;
  discount_percent?: number;
  stock: number;
  categoryId?: number;
  category_id?: number;
  category_name?: string;
  colors: string[];
  sizes: string[];
  images: string[];
  variants?: ProductVariant[];
}

export interface CartItem {
  product: Product;
  variantId?: number;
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

export interface OrderItem {
  id?: number;
  product_id: number;
  variant_id?: number;
  product_name?: string;
  quantity: number;
  unit_price: number;
  color?: string;
  size?: string;
}

export interface Order {
  id: number;
  user_id: number;
  total_amount: number;
  payment_method: "PIX" | "CARTAO_CREDITO" | "CARTAO_DEBITO";
  status: OrderStatus;
  shipping_address: Record<string, string>;
  pix_code?: string | null;
  pix_qr_code?: string | null;
  pix_qr_code_base64?: string | null;
  created_at: string;
  items?: OrderItem[];
}

export interface ProductImageItem {
  url: string;
  thumbUrl?: string;
  color: string;
  isCover?: boolean;
}

export interface SizeStock {
  size: string;
  stock: number;
  sku?: string;
}

export interface ProductVariantGroup {
  color: string;
  images: Array<{
    preview: string;
    file?: File;
    existing?: ProductImageItem;
    isCover: boolean;
  }>;
  sizes: SizeStock[];
}