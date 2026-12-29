import { useState } from "react";
import { Plus, Package, Search, Edit, Trash2 } from "lucide-react";
import type { Product } from "../../types";

interface AdminDashboardProps {
  products: Product[];
  onCreateNew: () => void;
  onEdit: (product: Product) => void;
  onDelete: (id: number) => void;
  onGoOrders: () => void;
}

export function AdminDashboard({
  products,
  onCreateNew,
  onEdit,
  onDelete,
  onGoOrders,
}: AdminDashboardProps) {
  const [search, setSearch] = useState("");

  const filtered = [...products]
    .sort((a, b) => a.name.localeCompare(b.name))
    .filter((p) => {
      const q = search.toLowerCase();
      return (
        p.name.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        String(p.price).includes(q) ||
        p.colors.some((c) => c.toLowerCase().includes(q)) ||
        p.sizes.some((s) => s.toLowerCase().includes(q))
      );
    });

  return (
    <section className="max-w-7xl mx-auto px-4 py-12 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2
          className="text-3xl uppercase"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          Gestão de <span className="text-[#D90429]">Produtos</span>
        </h2>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={onGoOrders}
            className="inline-flex items-center gap-2 border border-current/25 px-4 py-2.5 font-mono text-xs uppercase font-bold hover:border-[#D90429] cursor-pointer"
          >
            <Package size={14} /> Pedidos
          </button>
          <button
            onClick={onCreateNew}
            className="inline-flex items-center gap-2 bg-[#D90429] text-white px-4 py-2.5 font-mono text-xs uppercase font-bold hover:opacity-90 cursor-pointer"
          >
            <Plus size={14} /> Novo Produto
          </button>
        </div>
      </div>

      {/* Pesquisa global */}
      <div className="relative max-w-md">
        <Search
          size={16}
          className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50"
        />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Buscar por nome, cor, tamanho, preço..."
          className="w-full border border-current/20 bg-transparent pl-9 pr-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
        />
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto border border-current/15">
        <table className="w-full text-left font-mono text-xs">
          <thead className="bg-zinc-100 dark:bg-zinc-900 uppercase border-b border-current/15">
            <tr>
              <th className="p-3">Foto</th>
              <th className="p-3">Produto</th>
              <th className="p-3">Preço</th>
              <th className="p-3">Estoque</th>
              <th className="p-3 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((product) => (
              <tr
                key={product.id}
                className="border-b border-current/10 hover:bg-zinc-50 dark:hover:bg-zinc-900/40"
              >
                <td className="p-3">
                  <div className="w-12 h-12 bg-zinc-200 dark:bg-zinc-800 overflow-hidden">
                    {product.images[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : null}
                  </div>
                </td>
                <td className="p-3 font-bold uppercase">{product.name}</td>
                <td className="p-3">R$ {Number(product.price).toFixed(2)}</td>
                <td className="p-3">{product.stock}</td>
                <td className="p-3 text-right space-x-2">
                  <button
                    onClick={() => onEdit(product)}
                    className="inline-flex items-center gap-1 border border-current/20 px-2.5 py-1 hover:border-[#D90429] cursor-pointer"
                  >
                    <Edit size={12} /> Alterar
                  </button>
                  <button
                    onClick={() => onDelete(product.id)}
                    className="inline-flex items-center gap-1 bg-[#D90429] text-white px-2.5 py-1 hover:opacity-90 cursor-pointer"
                  >
                    <Trash2 size={12} /> Excluir
                  </button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center opacity-60">
                  Nenhum produto encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}