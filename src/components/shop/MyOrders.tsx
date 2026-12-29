import { useEffect, useState } from "react";
import { ArrowLeft, Package } from "lucide-react";
import { apiFetch } from "../../services/api";
import type { Order } from "../../types";

interface MyOrdersProps {
  onBack: () => void;
}

const STATUS_STYLE: Record<string, string> = {
  AGUARDANDO_PAGAMENTO: "bg-amber-500/15 text-amber-500 border-amber-500/30",
  PAGO: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  EM_PREPARACAO: "bg-blue-500/15 text-blue-500 border-blue-500/30",
  SEPARANDO: "bg-blue-500/15 text-blue-500 border-blue-500/30",
  ENVIADO: "bg-purple-500/15 text-purple-500 border-purple-500/30",
  ENTREGUE: "bg-emerald-500/15 text-emerald-500 border-emerald-500/30",
  CANCELADO: "bg-[#D90429]/15 text-[#D90429] border-[#D90429]/30",
};

export function MyOrders({ onBack }: MyOrdersProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        setLoading(true);
        setError("");
        const data = await apiFetch<Order[]>("/orders/me");
        setOrders(data);
      } catch (err: any) {
        setError(err.message || "Erro ao carregar seus pedidos.");
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  return (
    <section className="max-w-4xl mx-auto px-4 py-12 space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 font-mono text-xs uppercase hover:text-[#D90429] cursor-pointer"
      >
        <ArrowLeft size={14} /> Voltar para a Loja
      </button>

      <div className="flex items-center gap-3">
        <Package className="text-[#D90429]" size={24} />
        <h2
          className="text-3xl uppercase tracking-wide"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          Meus <span className="text-[#D90429]">Pedidos</span>
        </h2>
      </div>

      {loading && (
        <p className="font-mono text-xs uppercase opacity-60">
          Carregando seus pedidos...
        </p>
      )}

      {error && (
        <p className="font-mono text-xs text-[#D90429] font-bold">{error}</p>
      )}

      {!loading && !error && orders.length === 0 && (
        <div className="border border-current/15 p-10 text-center space-y-2 bg-white dark:bg-zinc-900/40">
          <p className="font-mono text-xs uppercase opacity-70">
            Você ainda não fez nenhum pedido.
          </p>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="border border-current/15 p-5 bg-white dark:bg-zinc-900/40 space-y-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="font-mono text-xs">
                  <span className="font-bold">Pedido #{order.id}</span>
                  <span className="opacity-60 ml-3">
                    {new Date(order.created_at).toLocaleDateString("pt-BR")}
                  </span>
                </div>

                <span
                  className={`font-mono text-[10px] uppercase font-bold px-2.5 py-1 border ${
                    STATUS_STYLE[order.status] || "border-current/20"
                  }`}
                >
                  {order.status.replace(/_/g, " ")}
                </span>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-current/10 font-mono text-xs">
                <span className="opacity-70 uppercase">
                  Pagamento: {order.payment_method}
                </span>
                <span className="font-bold text-sm">
                  R$ {Number(order.total_amount).toFixed(2).replace(".", ",")}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}