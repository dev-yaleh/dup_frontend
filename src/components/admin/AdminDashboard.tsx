import { useState } from "react";
import { Plus, Package, Search, Edit, Trash2, Tag } from "lucide-react";
import { apiFetch } from "../../services/api";
import type { Category, Product } from "../../types";

interface AdminDashboardProps {
  products: Product[];
  categories: Category[];
  onCreateNew: () => void;
  onEdit: (product: Product) => void;
  onDelete: (id: number) => void;
  onGoOrders: () => void;
  onCategoryCreated: () => void;
}

export function AdminDashboard({
  products,
  categories,
  onCreateNew,
  onEdit,
  onDelete,
  onGoOrders,
  onCategoryCreated,
}: AdminDashboardProps) {
  const [search, setSearch] = useState("");
  const [showCatForm, setShowCatForm] = useState(false);
  const [catName, setCatName] = useState("");
  const [catLoading, setCatLoading] = useState(false);

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!catName.trim()) return;
    setCatLoading(true);
    try {
      await apiFetch("/categories", {
        method: "POST",
        body: JSON.stringify({ name: catName.trim() }),
      });
      setCatName("");
      setShowCatForm(false);
      onCategoryCreated();
    } catch (err: any) {
      alert(err.message || "Erro ao cadastrar categoria.");
    } finally {
      setCatLoading(false);
    }
  };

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
      {/* Cabeçalho + Ações ADM */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2
          className="text-3xl uppercase"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          Gestão de <span className="text-[#D90429]">Produtos</span>
        </h2>

        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setShowCatForm((prev) => !prev)}
            className="inline-flex items-center gap-2 border border-current/25 px-4 py-2.5 font-mono text-xs uppercase font-bold hover:border-[#D90429] cursor-pointer"
          >
            <Tag size={14} /> Nova Categoria
          </button>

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

      {/* Formulário rápido de Nova Categoria */}
      {showCatForm && (
        <form
          onSubmit={handleCreateCategory}
          className="border border-current/15 p-4 bg-zinc-50 dark:bg-zinc-900/60 flex flex-wrap items-end gap-3"
        >
          <div className="flex-1 min-w-55">
            <label className="block font-mono text-[11px] uppercase font-bold mb-1">
              Nome da Categoria
            </label>
            <input
              required
              value={catName}
              onChange={(e) => setCatName(e.target.value)}
              placeholder="Ex.: Jaquetas Varsity"
              className="w-full border border-current/20 bg-transparent px-3 py-2 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            />
          </div>
          <button
            type="submit"
            disabled={catLoading}
            className="bg-[#D90429] text-white font-mono text-xs uppercase font-bold px-5 py-2.5 hover:opacity-90 cursor-pointer disabled:opacity-50"
          >
            {catLoading ? "Salvando..." : "Cadastrar Categoria"}
          </button>
          <button
            type="button"
            onClick={() => setShowCatForm(false)}
            className="border border-current/20 font-mono text-xs uppercase px-4 py-2.5 hover:border-[#D90429] cursor-pointer"
          >
            Cancelar
          </button>

          {categories.length > 0 && (
            <div className="w-full pt-2 flex flex-wrap gap-1.5">
              {categories.map((cat) => (
                <span
                  key={cat.id}
                  className="font-mono text-[10px] uppercase px-2 py-1 border border-current/15 opacity-75"
                >
                  {cat.name}
                </span>
              ))}
            </div>
          )}
        </form>
      )}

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