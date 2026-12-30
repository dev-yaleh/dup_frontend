import React, { useState } from "react";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import { useCart } from "../../contexts/CartContext";
import { useAuth } from "../../contexts/AuthContext";
import { apiFetch } from "../../services/api";

interface CheckoutProps {
  onBack: () => void;
  onSuccess: () => void;
  onRequireLogin: () => void;
}

type PaymentMethod = "PIX" | "CARTAO_DEBITO" | "CARTAO_CREDITO";

export function Checkout({ onBack, onSuccess, onRequireLogin }: CheckoutProps) {
  const { items, subtotal, clearCart } = useCart();
  const { user } = useAuth();

  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [zipCode, setZipCode] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("PIX");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrderId, setCreatedOrderId] = useState<number | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!user) {
      onRequireLogin();
      return;
    }

    if (items.length === 0) {
      setError("Sua bag está vazia.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        paymentMethod,
        shippingAddress: {
          street: street.trim(),
          city: city.trim(),
          state: state.trim().toUpperCase(),
          zipCode: zipCode.trim(),
        },
        items: items.map((item) => {
          const variants = (item.product as any).variants || [];
          const matchedVariant = variants.find(
            (v: any) => v.color === item.color && v.size === item.size
          );

          return {
            productId: item.product.id,
            variantId: matchedVariant?.id ?? variants[0]?.id ?? item.product.id,
            quantity: item.quantity,
          };
        }),
      };

      const res = await apiFetch<{ orderId?: number; id?: number }>("/orders", {
        method: "POST",
        body: JSON.stringify(payload),
      });

      clearCart();
      setCreatedOrderId(res.orderId ?? res.id ?? 0);
    } catch (err: any) {
      setError(err?.message || "Erro ao finalizar pedido. Tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  if (createdOrderId !== null) {
    return (
      <section className="max-w-xl mx-auto px-4 py-16 text-center space-y-5">
        <CheckCircle2 size={48} className="mx-auto text-[#D90429]" />
        <h2
          className="text-3xl uppercase"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          Pedido <span className="text-[#D90429]">Confirmado!</span>
        </h2>
        <p className="font-mono text-xs opacity-80">
          Seu pedido <strong>#{createdOrderId}</strong> foi registrado com status{" "}
          <strong>AGUARDANDO PAGAMENTO</strong>.
        </p>
        <button
          type="button"
          onClick={onSuccess}
          className="bg-[#D90429] text-white px-6 py-3 font-mono text-xs uppercase font-bold hover:opacity-90 transition cursor-pointer"
        >
          Voltar para a Loja
        </button>
      </section>
    );
  }

  return (
    <section className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      <div className="flex items-center justify-between border-b border-current/15 pb-4">
        <h2
          className="text-3xl uppercase"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          Finalizar <span className="text-[#D90429]">Pedido</span>
        </h2>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 font-mono text-xs uppercase hover:text-[#D90429] cursor-pointer"
        >
          <ArrowLeft size={14} /> Voltar
        </button>
      </div>

      {!user && (
        <div className="border border-[#D90429]/40 bg-[#D90429]/5 p-4 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs">
            Faça login como cliente para concluir o seu pedido.
          </p>
          <button
            type="button"
            onClick={onRequireLogin}
            className="bg-[#D90429] text-white px-4 py-2 font-mono text-xs uppercase font-bold cursor-pointer"
          >
            Entrar / Criar Conta
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Formulário de Endereço e Pagamento */}
        <form onSubmit={handleSubmit} className="lg:col-span-2 space-y-6">
          <div className="border border-current/15 p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase font-bold">
              Endereço de Entrega
            </h3>

            <div>
              <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                Rua e Número
              </label>
              <input
                type="text"
                required
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                placeholder="Av. Paulista, 1000 - Apto 12"
                className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-1">
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  CEP
                </label>
                <input
                  type="text"
                  required
                  value={zipCode}
                  onChange={(e) => setZipCode(e.target.value)}
                  placeholder="01310-100"
                  className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  Cidade
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="São Paulo"
                  className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
                />
              </div>

              <div className="sm:col-span-1">
                <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                  Estado (UF)
                </label>
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={state}
                  onChange={(e) => setState(e.target.value.toUpperCase())}
                  placeholder="SP"
                  className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none uppercase"
                />
              </div>
            </div>
          </div>

          <div className="border border-current/15 p-6 space-y-4">
            <h3 className="font-mono text-xs uppercase font-bold">
              Forma de Pagamento
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono text-xs">
              {(
                [
                  { id: "PIX", label: "PIX" },
                  { id: "CARTAO_CREDITO", label: "Crédito" },
                  { id: "CARTAO_DEBITO", label: "Débito" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setPaymentMethod(option.id)}
                  className={`py-3 border uppercase font-bold transition cursor-pointer ${
                    paymentMethod === option.id
                      ? "bg-[#D90429] border-[#D90429] text-white"
                      : "border-current/25 hover:border-[#D90429]"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="font-mono text-xs text-[#D90429] border border-[#D90429]/30 bg-[#D90429]/5 p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || items.length === 0}
            className="w-full bg-[#D90429] text-white py-3.5 font-mono text-xs uppercase font-bold hover:opacity-90 disabled:opacity-50 transition cursor-pointer"
          >
            {loading ? "Processando pedido..." : "Confirmar Pedido"}
          </button>
        </form>

        {/* Resumo da Bag */}
        <aside className="border border-current/15 p-6 space-y-4 h-fit bg-zinc-50 dark:bg-zinc-900/50">
          <h3 className="font-mono text-xs uppercase font-bold border-b border-current/15 pb-3">
            Resumo ({items.length} item(ns))
          </h3>

          <ul className="space-y-3 font-mono text-xs">
            {items.map((item, idx) => {
              const discount = item.product.discountPercent || 0;
              const unitPrice = item.product.price * (1 - discount / 100);
              return (
                <li
                  key={`${item.product.id}-${item.color}-${item.size}-${idx}`}
                  className="flex justify-between gap-2"
                >
                  <div>
                    <div className="font-bold uppercase">{item.product.name}</div>
                    <div className="opacity-60 text-[11px]">
                      {item.quantity}x • {item.color} / {item.size}
                    </div>
                  </div>
                  <span className="font-bold shrink-0">
                    R$ {(unitPrice * item.quantity).toFixed(2).replace(".", ",")}
                  </span>
                </li>
              );
            })}
          </ul>

          <div className="border-t border-current/15 pt-4 flex justify-between font-mono text-sm font-bold">
            <span>TOTAL</span>
            <span className="text-[#D90429]">
              R$ {subtotal.toFixed(2).replace(".", ",")}
            </span>
          </div>
        </aside>
      </div>
    </section>
  );
}