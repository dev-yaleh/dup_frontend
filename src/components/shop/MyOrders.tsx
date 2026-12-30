import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw, Package } from "lucide-react";
import { apiFetch } from "../../services/api";

interface MyOrdersProps {
  onBack: () => void;
}

interface CustomerOrder {
  id: number;
  total_amount?: number;
  total?: number;
  payment_method?: string;
  status: string;
  shipping_address?: string | Record<string, any>;
  created_at?: string;
}

export function MyOrders({ onBack }: MyOrdersProps) {
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadMyOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<CustomerOrder[]>("/orders/me");
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(
        err?.message || "Não foi possível carregar seus pedidos no momento."
      );
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMyOrders();
  }, []);

  const formatCurrency = (value?: number) =>
    `R$ ${Number(value || 0).toFixed(2).replace(".", ",")}`;

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    return new Date(dateStr).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const formatAddress = (addr?: string | Record<string, any>) => {
    if (!addr) return "—";
    try {
      const parsed = typeof addr === "string" ? JSON.parse(addr) : addr;
      return [parsed.street, parsed.city, parsed.state, parsed.zipCode]
        .filter(Boolean)
        .join(" • ");
    } catch {
      return String(addr);
    }
  };

  return (
    <section className="max-w-5xl mx-auto px-4 py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/15 pb-4">
        <h2
          className="text-3xl uppercase"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          Meus <span className="text-[#D90429]">Pedidos</span>
        </h2>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadMyOrders}
            disabled={loading}
            className="inline-flex items-center gap-2 border border-current/25 px-4 py-2 font-mono text-xs uppercase font-bold hover:border-[#D90429] disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Atualizar
          </button>

          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 border border-current/25 px-4 py-2 font-mono text-xs uppercase font-bold hover:border-[#D90429] cursor-pointer"
          >
            <ArrowLeft size={14} /> Voltar à Loja
          </button>
        </div>
      </div>

      {error && (
        <p className="font-mono text-xs text-[#D90429] border border-[#D90429]/30 bg-[#D90429]/5 p-3">
          {error}
        </p>
      )}

      {loading ? (
        <p className="font-mono text-xs opacity-60 py-8">
          Carregando seus pedidos...
        </p>
      ) : orders.length === 0 ? (
        <div className="border border-current/15 p-12 text-center space-y-3 bg-zinc-50 dark:bg-zinc-900/40">
          <Package size={32} className="mx-auto opacity-40" />
          <p className="font-mono text-xs opacity-70">
            Você ainda não realizou nenhum pedido.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="bg-[#D90429] text-white px-5 py-2.5 font-mono text-xs uppercase font-bold hover:opacity-90 cursor-pointer"
          >
            Explorar Drops
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="border border-current/15 p-5 bg-zinc-50 dark:bg-zinc-900/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-mono text-xs"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="font-bold text-sm">
                    Pedido #{order.id}
                  </span>
                  <span className="px-2 py-0.5 bg-[#D90429] text-white text-[10px] font-bold uppercase">
                    {order.status.replace(/_/g, " ")}
                  </span>
                </div>

                <p className="opacity-70">
                  Data: {formatDate(order.created_at)} • Pagamento:{" "}
                  {order.payment_method || "—"}
                </p>

                <p className="opacity-60 text-[11px]">
                  Entrega: {formatAddress(order.shipping_address)}
                </p>
              </div>

              <div className="sm:text-right">
                <p className="opacity-60 text-[10px] uppercase">Total</p>
                <p className="text-lg font-bold text-[#D90429]">
                  {formatCurrency(order.total_amount ?? order.total)}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}