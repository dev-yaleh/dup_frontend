import { useState } from "react";
import { ArrowLeft, CheckCircle2, Copy } from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import { apiFetch } from "../../services/api";

interface CheckoutProps {
  onBack: () => void;
}

type PaymentMethod = "PIX" | "CARTAO_CREDITO" | "CARTAO_DEBITO";

interface OrderResponse {
  orderId: number;
  totalAmount: number;
  status: string;
  pixCode?: string | null;
}

export function Checkout({ onBack }: CheckoutProps) {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("PIX");
  const [street, setStreet] = useState("");
  const [number, setNumber] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderResult, setOrderResult] = useState<OrderResponse | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyPix = () => {
    if (!orderResult?.pixCode) return;
    navigator.clipboard.writeText(orderResult.pixCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!user) {
      setError("Faça login como cliente antes de finalizar o pedido.");
      return;
    }

    if (items.length === 0) {
      setError("Sua sacola está vazia.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        paymentMethod,
        shippingAddress: {
          street,
          number,
          neighborhood,
          city,
          state,
          zipCode,
        },
        items: items.map((item) => ({
          productId: item.product.id,
          color: item.color,
          size: item.size,
          quantity: item.quantity,
        })),
      };

      const data = await apiFetch<OrderResponse>("/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      setOrderResult(data);
      clearCart();
    } catch (err: any) {
      setError(err.message || "Erro ao finalizar o pedido.");
    } finally {
      setSubmitting(false);
    }
  };

  // Tela de confirmação após criar o pedido
  if (orderResult) {
    return (
      <section className="max-w-xl mx-auto px-4 py-16 space-y-6">
        <div className="border border-current/15 p-8 space-y-5 bg-white dark:bg-zinc-900/50 text-center">
          <CheckCircle2 className="mx-auto text-[#D90429]" size={44} />
          <h2
            className="text-3xl uppercase"
            style={{ fontFamily: "'Anton', sans-serif" }}
          >
            Pedido <span className="text-[#D90429]">#{orderResult.orderId}</span> Confirmado
          </h2>
          <p className="font-mono text-xs opacity-75">
            Status: <strong>{orderResult.status}</strong> • Total:{" "}
            <strong>R$ {Number(orderResult.totalAmount).toFixed(2)}</strong>
          </p>

          {orderResult.pixCode && (
            <div className="space-y-3 pt-4 border-t border-current/10 text-left">
              <p className="font-mono text-xs uppercase font-bold">
                Pix Copia e Cola
              </p>
              <div className="flex gap-2">
                <input
                  readOnly
                  value={orderResult.pixCode}
                  className="flex-1 border border-current/20 bg-zinc-100 dark:bg-zinc-950 px-3 py-2 font-mono text-[11px]"
                />
                <button
                  type="button"
                  onClick={handleCopyPix}
                  className="inline-flex items-center gap-1.5 bg-[#D90429] text-white font-mono text-xs uppercase font-bold px-4 py-2 hover:opacity-90 cursor-pointer"
                >
                  <Copy size={14} /> {copied ? "Copiado!" : "Copiar"}
                </button>
              </div>
            </div>
          )}

          <button
            onClick={onBack}
            className="w-full mt-4 bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 font-mono text-xs uppercase font-bold py-3 hover:bg-[#D90429] hover:text-white dark:hover:bg-[#D90429] dark:hover:text-white transition cursor-pointer"
          >
            Voltar para a Loja
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 font-mono text-xs uppercase hover:text-[#D90429] cursor-pointer"
      >
        <ArrowLeft size={14} /> Voltar para a Vitrine
      </button>

      <h2
        className="text-3xl sm:text-4xl uppercase"
        style={{ fontFamily: "'Anton', sans-serif" }}
      >
        Finalizar <span className="text-[#D90429]">Pedido</span>
      </h2>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulário */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          <div className="border border-current/15 p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase font-bold">
              1. Endereço de Entrega
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  Rua / Avenida
                </label>
                <input
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="w-full border border-current/20 bg-transparent px-3 py-2 font-mono text-xs focus:outline-none focus:border-[#D90429]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  Número
                </label>
                <input
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  className="w-full border border-current/20 bg-transparent px-3 py-2 font-mono text-xs focus:outline-none focus:border-[#D90429]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  Bairro
                </label>
                <input
                  required
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  className="w-full border border-current/20 bg-transparent px-3 py-2 font-mono text-xs focus:outline-none focus:border-[#D90429]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  Cidade
                </label>
                <input
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full border border-current/20 bg-transparent px-3 py-2 font-mono text-xs focus:outline-none focus:border-[#D90429]"
                />
              </div>

              <div>
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  UF / Estado
                </label>
                <input
                  required
                  maxLength={2}
                  value={state}
                  onChange={(e) => setState(e.target.value.toUpperCase())}
                  placeholder="SP"
                  className="w-full border border-current/20 bg-transparent px-3 py-2 font-mono text-xs focus:outline-none focus:border-[#D90429]"
                />
              </div>

              <div className="sm:col-span-3">
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  CEP
                </label>
                <input
                  required
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  placeholder="00000-000"
                  className="w-full border border-current/20 bg-transparent px-3 py-2 font-mono text-xs focus:outline-none focus:border-[#D90429]"
                />
              </div>
            </div>
          </div>

          <div className="border border-current/15 p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase font-bold">
              2. Forma de Pagamento
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(
                [
                  { id: "PIX", label: "PIX" },
                  { id: "CARTAO_CREDITO", label: "Cartão Crédito" },
                  { id: "CARTAO_DEBITO", label: "Cartão Débito" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPaymentMethod(option.id)}
                  className={`border py-3 font-mono text-xs uppercase font-bold transition cursor-pointer ${
                    paymentMethod === option.id
                      ? "border-[#D90429] bg-[#D90429] text-white"
                      : "border-current/20 hover:border-[#D90429]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="font-mono text-xs text-[#D90429] font-bold">{error}</p>
          )}

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className="w-full bg-[#D90429] text-white font-mono text-xs uppercase font-bold py-4 hover:opacity-90 transition cursor-pointer disabled:opacity-50"
          >
            {submitting ? "Processando Pedido..." : `Confirmar Pedido (R$ ${subtotal.toFixed(2)})`}
          </button>
        </form>

        {/* Resumo da Bag */}
        <aside className="border border-current/15 p-6 space-y-4 h-fit">
          <h3 className="font-mono text-xs uppercase font-bold">
            Resumo da Sacola ({items.length})
          </h3>

          <div className="space-y-3 border-b border-current/10 pb-4">
            {items.map((item) => {
              const discount = item.product.discountPercent || 0;
              const unitPrice = item.product.price * (1 - discount / 100);
              return (
                <div
                  key={`${item.product.id}-${item.color}-${item.size}`}
                  className="flex justify-between gap-2 font-mono text-xs"
                >
                  <div>
                    <p className="font-bold uppercase">{item.product.name}</p>
                    <p className="text-[10px] opacity-60">
                      {item.quantity}x • {item.color} • {item.size}
                    </p>
                  </div>
                  <span className="shrink-0">
                    R$ {(unitPrice * item.quantity).toFixed(2)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex justify-between font-mono text-sm font-bold">
            <span>TOTAL</span>
            <span>R$ {subtotal.toFixed(2)}</span>
          </div>
        </aside>
      </div>
    </section>
  );
}