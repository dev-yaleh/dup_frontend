export interface ProductImageItem {
  url: string;
  thumbUrl?: string;
  color: string;
  isCover?: boolean;
}

export interface ProductVariantItem {
  id?: number;
  sku?: string;
  color: string;
  size: string;
  stock: number;
}

export interface SizeStock {
  size: string;
  stock: number;
  sku?: string;
}

export interface ProductVariantGroup {
  color: string;
  images: Array<{
    preview: string;     // DataURL (novo arquivo) ou URL salva (edição)
    file?: File;         // presente apenas para fotos novas
    existing?: ProductImageItem; // presente apenas para fotos já salvas no backend
    isCover: boolean;
  }>;
  sizes: SizeStock[];
}