import { useState, useEffect } from "react";
import { X, ShoppingBag } from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import type { Product } from "../../types";

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const { addItem } = useCart();
  const [activeImage, setActiveImage] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");

  useEffect(() => {
    if (product) {
      setActiveImage(0);
      setSelectedColor(product.colors[0] || "Padrão");
      setSelectedSize(product.sizes[0] || "U");
    }
  }, [product]);

  if (!product) return null;

  const discount = product.discountPercent || 0;
  const finalPrice = product.price * (1 - discount / 100);
  const currentImg = product.images[activeImage] || product.images[0];

  const handleAdd = () => {
    addItem(product, selectedColor, selectedSize);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Fundo escuro */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      />

      {/* Modal */}
      <div className="relative z-10 w-full max-w-4xl bg-white dark:bg-zinc-950 border border-current/20 grid grid-cols-1 md:grid-cols-2 max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          aria-label="Fechar detalhes"
          className="absolute top-3 right-3 z-20 p-2 bg-white/80 dark:bg-zinc-900/80 hover:text-[#D90429] transition cursor-pointer"
        >
          <X size={20} />
        </button>

        {/* Coluna da Galeria */}
        <div className="bg-zinc-100 dark:bg-zinc-900 flex flex-col">
          <div className="aspect-square w-full overflow-hidden relative">
            {currentImg ? (
              <img
                src={currentImg}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-mono text-xs opacity-40">
                SEM FOTO
              </div>
            )}

            {discount > 0 && (
              <span className="absolute top-3 left-3 bg-[#D90429] text-white font-mono text-[10px] font-bold px-2 py-0.5">
                -{discount}%
              </span>
            )}
          </div>

          {/* Miniaturas */}
          {product.images.length > 1 && (
            <div className="flex gap-2 p-3 overflow-x-auto border-t border-current/10">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`w-16 h-16 shrink-0 border-2 overflow-hidden cursor-pointer transition ${
                    activeImage === idx
                      ? "border-[#D90429]"
                      : "border-transparent opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={img}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Coluna de Informações */}
        <div className="p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div>
              <h2
                className="text-2xl sm:text-3xl uppercase leading-tight"
                style={{ fontFamily: "'Anton', sans-serif" }}
              >
                {product.name}
              </h2>
              <div className="flex items-center gap-3 font-mono mt-2">
                <span className="text-lg font-bold">
                  R$ {finalPrice.toFixed(2)}
                </span>
                {discount > 0 && (
                  <span className="line-through text-xs opacity-50">
                    R$ {product.price.toFixed(2)}
                  </span>
                )}
              </div>
            </div>

            {product.description && (
              <p
                className="text-xs sm:text-sm opacity-75 leading-relaxed"
                style={{ fontFamily: "'Syne', sans-serif" }}
              >
                {product.description}
              </p>
            )}

            {/* Seleção de Cores */}
            {product.colors.length > 0 && (
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase font-bold opacity-70">
                  Cor: <span className="opacity-100">{selectedColor}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setSelectedColor(color)}
                      className={`font-mono text-xs uppercase px-3 py-1.5 border cursor-pointer transition ${
                        selectedColor === color
                          ? "border-[#D90429] text-[#D90429] font-bold"
                          : "border-current/20 opacity-70 hover:opacity-100"
                      }`}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Seleção de Tamanhos */}
            {product.sizes.length > 0 && (
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase font-bold opacity-70">
                  Tamanho: <span className="opacity-100">{selectedSize}</span>
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`font-mono text-xs uppercase px-3.5 py-1.5 border cursor-pointer transition ${
                        selectedSize === size
                          ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-bold"
                          : "border-current/20 opacity-70 hover:opacity-100"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="font-mono text-[11px] opacity-50">
              Estoque disponível: {product.stock} un.
            </p>
          </div>

          <button
            type="button"
            onClick={handleAdd}
            className="w-full inline-flex items-center justify-center gap-2 bg-[#D90429] text-white font-mono text-xs uppercase font-bold py-4 hover:opacity-90 transition cursor-pointer"
          >
            <ShoppingBag size={16} /> + Add to Bag
          </button>
        </div>
      </div>
    </div>
  );
}