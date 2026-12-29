import { useState } from "react";
import type { Category, Product } from "../../types";
import { useCart } from "../../contexts/CartContext";

interface ProductListProps {
  products: Product[];
  categories: Category[];
  onSelectProduct: (product: Product) => void;
}

export function ProductList({
  products,
  categories,
  onSelectProduct,
}: ProductListProps) {
  const { addItem } = useCart();
  const [activeCategory, setActiveCategory] = useState<number | "ALL">("ALL");
  const [selectedColors, setSelectedColors] = useState<Record<number, string>>({});
  const [selectedSizes, setSelectedSizes] = useState<Record<number, string>>({});

  const filtered =
    activeCategory === "ALL"
      ? products
      : products.filter((p) => p.categoryId === activeCategory);

  const handleQuickAdd = (product: Product) => {
    const color = selectedColors[product.id] || product.colors[0] || "Padrão";
    const size = selectedSizes[product.id] || product.sizes[0] || "U";
    addItem(product, color, size);
  };

  return (
    <section id="drops" className="max-w-7xl mx-auto px-4 py-14 space-y-8">
      {/* Atalhos de categoria (Chips) */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => setActiveCategory("ALL")}
          className={`font-mono text-xs uppercase px-4 py-2 border transition cursor-pointer ${
            activeCategory === "ALL"
              ? "bg-[#D90429] border-[#D90429] text-white font-bold"
              : "border-current/20 hover:border-[#D90429]"
          }`}
        >
          ALL
        </button>
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`font-mono text-xs uppercase px-4 py-2 border transition cursor-pointer ${
              activeCategory === cat.id
                ? "bg-[#D90429] border-[#D90429] text-white font-bold"
                : "border-current/20 hover:border-[#D90429]"
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* Grade de produtos */}
      {filtered.length === 0 ? (
        <p className="font-mono text-xs opacity-60 py-12 text-center">
          Nenhum produto cadastrado nesta categoria ainda.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((product) => {
            const discount = product.discountPercent || 0;
            const finalPrice = product.price * (1 - discount / 100);
            const activeColor =
              selectedColors[product.id] || product.colors[0] || "";
            const activeSize =
              selectedSizes[product.id] || product.sizes[0] || "";

            return (
              <div
                key={product.id}
                className="border border-current/15 flex flex-col justify-between bg-white dark:bg-zinc-900/50"
              >
                {/* Imagem (clicar abre modal de detalhes) */}
                <div
                  onClick={() => onSelectProduct(product)}
                  className="aspect-square bg-zinc-100 dark:bg-zinc-800 overflow-hidden cursor-pointer relative group"
                >
                  {product.images[0] ? (
                    <img
                      src={product.images[0]}
                      alt={product.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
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

                {/* Informações + escolha rápida */}
                <div className="p-4 space-y-3">
                  <div>
                    <h3
                      className="font-bold text-base uppercase tracking-tight"
                      style={{ fontFamily: "'Syne', sans-serif" }}
                    >
                      {product.name}
                    </h3>
                    <div className="flex items-center gap-2 font-mono text-sm mt-1">
                      <span className="font-bold">
                        R$ {finalPrice.toFixed(2)}
                      </span>
                      {discount > 0 && (
                        <span className="line-through text-xs opacity-50">
                          R$ {product.price.toFixed(2)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Seleção rápida de cores */}
                  {product.colors.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {product.colors.map((color) => (
                        <button
                          key={color}
                          onClick={() =>
                            setSelectedColors((prev) => ({
                              ...prev,
                              [product.id]: color,
                            }))
                          }
                          className={`font-mono text-[10px] uppercase px-2 py-1 border cursor-pointer ${
                            activeColor === color
                              ? "border-[#D90429] text-[#D90429] font-bold"
                              : "border-current/20 opacity-70"
                          }`}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Seleção rápida de tamanhos */}
                  {product.sizes.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {product.sizes.map((size) => (
                        <button
                          key={size}
                          onClick={() =>
                            setSelectedSizes((prev) => ({
                              ...prev,
                              [product.id]: size,
                            }))
                          }
                          className={`font-mono text-[10px] uppercase px-2.5 py-1 border cursor-pointer ${
                            activeSize === size
                              ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-950 font-bold"
                              : "border-current/20 opacity-70"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  )}

                  <button
                    onClick={() => handleQuickAdd(product)}
                    className="w-full mt-2 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-mono text-xs uppercase font-bold py-2.5 hover:bg-[#D90429] hover:text-white dark:hover:bg-[#D90429] dark:hover:text-white transition cursor-pointer"
                  >
                    + ADD TO BAG
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}