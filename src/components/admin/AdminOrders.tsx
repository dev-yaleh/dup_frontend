import { useEffect, useState } from "react";
import { ArrowLeft, Search } from "lucide-react";
import { apiFetch } from "../../services/api";
import type { Order, OrderStatus } from "../../types";

interface AdminOrdersProps {
  onBack: () => void;
}

const STATUS_OPTIONS: OrderStatus[] = [
  "AGUARDANDO_PAGAMENTO",
  "PAGO",
  "EM_PREPARACAO",
  "ENVIADO",
  "ENTREGUE",
  "CANCELADO",
];

export function AdminOrders({ onBack }: AdminOrdersProps) {
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState("");

  const loadOrders = () => {
    apiFetch<Order[]>("/admin/orders")
      .then(setOrders)
      .catch(() => setOrders([]));
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    try {
      await apiFetch(`/admin/orders/${orderId}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    } catch (err: any) {
      alert(err.message || "Erro ao atualizar status.");
    }
  };

  const filtered = orders.filter((o) => {
    const q = search.toLowerCase();
    return (
      String(o.id).includes(q) ||
      o.status.toLowerCase().includes(q) ||
      o.payment_method.toLowerCase().includes(q)
    );
  });

  return (
    <section className="max-w-7xl mx-auto px-4 py-12 space-y-6">
      <button
        onClick={onBack}
        className="inline-flex items-center gap-2 font-mono text-xs uppercase hover:text-[#D90429] cursor-pointer"
      >
        <ArrowLeft size={14} /> Voltar ao Dashboard
      </button>

      <h2
        className="text-3xl uppercase"
        style={{ fontFamily: "'Anton', sans-serif" }}
      >
        Gestão de <span className="text-[#D90429]">Pedidos</span>
      </h2>

      <div className="relative max-w-md">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por ID, status ou pagamento..."
          className="w-full border border-current/20 bg-transparent pl-9 pr-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
        />
      </div>

      <div className="overflow-x-auto border border-current/15">
        <table className="w-full text-left font-mono text-xs">
          <thead className="bg-zinc-100 dark:bg-zinc-900 uppercase border-b border-current/15">
            <tr>
              <th className="p-3">#ID</th>
              <th className="p-3">Pagamento</th>
              <th className="p-3">Total</th>
              <th className="p-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((order) => (
              <tr key={order.id} className="border-b border-current/10">
                <td className="p-3 font-bold">#{order.id}</td>
                <td className="p-3">{order.payment_method}</td>
                <td className="p-3">
                  R$ {Number(order.total_amount).toFixed(2)}
                </td>
                <td className="p-3">
                  <select
                    value={order.status}
                    onChange={(e) =>
                      handleStatusChange(order.id, e.target.value as OrderStatus)
                    }
                    className="border border-current/20 bg-white dark:bg-zinc-950 px-2 py-1 font-mono text-xs"
                  >
                    {STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={4} className="p-8 text-center opacity-60">
                  Nenhum pedido encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}