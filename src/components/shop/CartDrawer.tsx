import { X, Plus, Minus, Trash2 } from "lucide-react";
import { useCart } from "../../contexts/CartContext";

interface CartDrawerProps {
  onCheckout: () => void;
}

export function CartDrawer({ onCheckout }: CartDrawerProps) {
  const {
    items,
    isOpen,
    subtotal,
    closeCart,
    updateQuantity,
    removeItem,
  } = useCart();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Fundo escuro */}
      <div
        onClick={closeCart}
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
      />

      {/* Painel lateral */}
      <aside className="relative z-10 w-full max-w-md bg-white dark:bg-zinc-950 h-full flex flex-col border-l border-current/15">
        <div className="p-4 border-b border-current/15 flex items-center justify-between">
          <h2
            className="text-xl uppercase tracking-wider"
            style={{ fontFamily: "'Anton', sans-serif" }}
          >
            Your Bag
          </h2>
          <button
            onClick={closeCart}
            aria-label="Fechar sacola"
            className="p-2 hover:text-[#D90429] cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Lista de itens */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {items.length === 0 ? (
            <p className="font-mono text-xs opacity-60 text-center py-12">
              Sua sacola está vazia.
            </p>
          ) : (
            items.map((item) => {
              const discount = item.product.discountPercent || 0;
              const unitPrice = item.product.price * (1 - discount / 100);
              const key = `${item.product.id}-${item.color}-${item.size}`;

              return (
                <div
                  key={key}
                  className="flex gap-3 border-b border-current/10 pb-4"
                >
                  <div className="w-20 h-20 bg-zinc-100 dark:bg-zinc-900 shrink-0 overflow-hidden">
                    {item.product.images[0] ? (
                      <img
                        src={item.product.images[0]}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center font-mono text-[10px] opacity-40">
                        SEM FOTO
                      </div>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <h4
                        className="font-bold text-sm uppercase"
                        style={{ fontFamily: "'Syne', sans-serif" }}
                      >
                        {item.product.name}
                      </h4>
                      <p className="font-mono text-[11px] opacity-60 uppercase">
                        {item.color} • {item.size}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-2">
                      <div className="flex items-center border border-current/20">
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.color,
                              item.size,
                              item.quantity - 1
                            )
                          }
                          className="p-1 hover:text-[#D90429] cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="px-2.5 font-mono text-xs">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(
                              item.product.id,
                              item.color,
                              item.size,
                              item.quantity + 1
                            )
                          }
                          className="p-1 hover:text-[#D90429] cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs font-bold">
                          R$ {(unitPrice * item.quantity).toFixed(2)}
                        </span>
                        <button
                          onClick={() =>
                            removeItem(item.product.id, item.color, item.size)
                          }
                          className="opacity-50 hover:opacity-100 hover:text-[#D90429] cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Rodapé do carrinho */}
        {items.length > 0 && (
          <div className="p-4 border-t border-current/15 space-y-3">
            <div className="flex items-center justify-between font-mono text-sm font-bold">
              <span>SUBTOTAL</span>
              <span>R$ {subtotal.toFixed(2)}</span>
            </div>
            <button
              onClick={() => {
                closeCart();
                onCheckout();
              }}
              className="w-full bg-[#D90429] text-white font-mono text-xs uppercase font-bold py-3.5 hover:opacity-90 transition cursor-pointer"
            >
              Finalizar Pedido →
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}