import { useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import { apiFetch } from "../../services/api";

interface AdminOrdersProps {
  onBack: () => void;
}

interface OrderItem {
  id?: number;
  product_name?: string;
  name?: string;
  color?: string;
  size?: string;
  quantity: number;
  unit_price?: number;
  price?: number;
}

interface AdminOrder {
  id: number;
  user_email?: string;
  customer_name?: string;
  total_amount?: number;
  total?: number;
  payment_method?: string;
  status: string;
  created_at?: string;
  items?: OrderItem[];
}

const ORDER_STATUSES = [
  "AGUARDANDO_PAGAMENTO",
  "PAGO",
  "ENVIADO",
  "ENTREGUE",
  "CANCELADO",
];

export function AdminOrders({ onBack }: AdminOrdersProps) {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const loadOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiFetch<AdminOrder[]>("/admin/orders");
      setOrders(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err?.message || "Não foi possível carregar os pedidos.");
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: number, newStatus: string) => {
    setUpdatingId(orderId);
    try {
      await apiFetch(`/admin/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );
    } catch (err: any) {
      alert(err?.message || "Erro ao atualizar status do pedido.");
    } finally {
      setUpdatingId(null);
    }
  };

  const formatCurrency = (value?: number) =>
    `R$ ${Number(value || 0).toFixed(2).replace(".", ",")}`;

  return (
    <section className="max-w-7xl mx-auto px-4 py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-current/15 pb-4">
        <h2
          className="text-3xl uppercase"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          Gestão de <span className="text-[#D90429]">Pedidos</span>
        </h2>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadOrders}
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
            <ArrowLeft size={14} /> Voltar ao Painel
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
          Carregando pedidos...
        </p>
      ) : orders.length === 0 ? (
        <p className="font-mono text-xs opacity-60 py-8">
          Nenhum pedido encontrado.
        </p>
      ) : (
        <div className="overflow-x-auto border border-current/15">
          <table className="w-full text-left font-mono text-xs">
            <thead className="bg-zinc-100 dark:bg-zinc-900 uppercase border-b border-current/15">
              <tr>
                <th className="p-3">#ID</th>
                <th className="p-3">Cliente</th>
                <th className="p-3">Itens</th>
                <th className="p-3">Total</th>
                <th className="p-3">Pagamento</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-current/10">
              {orders.map((order) => (
                <tr
                  key={order.id}
                  className="hover:bg-zinc-50 dark:hover:bg-zinc-900/40"
                >
                  <td className="p-3 font-bold">#{order.id}</td>
                  <td className="p-3">
                    <div className="font-bold">
                      {order.customer_name || "Cliente"}
                    </div>
                    {order.user_email && (
                      <div className="opacity-60 text-[11px]">
                        {order.user_email}
                      </div>
                    )}
                  </td>
                  <td className="p-3">
                    {order.items && order.items.length > 0 ? (
                      <ul className="space-y-1">
                        {order.items.map((item, idx) => (
                          <li key={item.id ?? idx} className="opacity-85">
                            {item.quantity}x{" "}
                            {item.product_name || item.name || "Produto"}
                            {item.color ? ` (${item.color}` : ""}
                            {item.size ? ` / ${item.size})` : item.color ? ")" : ""}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <span className="opacity-50">—</span>
                    )}
                  </td>
                  <td className="p-3 font-bold text-[#D90429]">
                    {formatCurrency(order.total_amount ?? order.total)}
                  </td>
                  <td className="p-3 uppercase">
                    {order.payment_method || "—"}
                  </td>
                  <td className="p-3">
                    <select
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                      className="px-2 py-1.5 bg-white dark:bg-zinc-900 border border-current/25 font-mono text-xs focus:outline-none focus:border-[#D90429] disabled:opacity-50"
                    >
                      {ORDER_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st.replace(/_/g, " ")}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}