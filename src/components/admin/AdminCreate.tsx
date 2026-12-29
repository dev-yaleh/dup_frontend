import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { ImageUploader } from "../../components/admin/ImageUploader";
import { apiFetch } from "../../services/api";
import type { Category, Product } from "../../types";

interface AdminCreateProps {
  categories: Category[];
  editingProduct: Product | null;
  onCancel: () => void;
  onSaved: () => void;
}

export function AdminCreate({
  categories,
  editingProduct,
  onCancel,
  onSaved,
}: AdminCreateProps) {
  const [name, setName] = useState(editingProduct?.name || "");
  const [description, setDescription] = useState(
    editingProduct?.description || ""
  );
  const [price, setPrice] = useState(String(editingProduct?.price ?? ""));
  const [discountPercent, setDiscountPercent] = useState(
    String(editingProduct?.discountPercent ?? 0)
  );
  const [stock, setStock] = useState(String(editingProduct?.stock ?? 0));
  const [categoryId, setCategoryId] = useState(
    String(editingProduct?.categoryId ?? "")
  );
  const [colorsText, setColorsText] = useState(
    editingProduct?.colors.join(", ") || "Preto, Branco"
  );
  const [sizesText, setSizesText] = useState(
    editingProduct?.sizes.join(", ") || "P, M, G, GG"
  );

  const [productImages, setProductImages] = useState<string[]>(
    editingProduct?.images || []
  );
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", price);
      formData.append("discountPercent", discountPercent);
      formData.append("stock", stock);
      if (categoryId) formData.append("categoryId", categoryId);

      const colors = colorsText
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean);
      const sizes = sizesText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);

      formData.append("colors", JSON.stringify(colors));
      formData.append("sizes", JSON.stringify(sizes));

      // Preserva fotos antigas na edição e envia os novos arquivos no campo "images"
      const existingUrls = productImages.filter((img) => !img.startsWith("data:"));
      formData.append("existingImages", JSON.stringify(existingUrls));

      imageFiles.forEach((file) => {
        formData.append("images", file);
      });

      await apiFetch(
        editingProduct ? `/products/${editingProduct.id}` : "/products",
        {
          method: editingProduct ? "PUT" : "POST",
          body: formData,
        }
      );

      onSaved();
    } catch (err: any) {
      alert(err.message || "Erro ao salvar produto.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="max-w-3xl mx-auto px-4 py-12 space-y-6">
      <button
        onClick={onCancel}
        className="inline-flex items-center gap-2 font-mono text-xs uppercase hover:text-[#D90429] cursor-pointer"
      >
        <ArrowLeft size={14} /> Voltar ao Dashboard
      </button>

      <h2
        className="text-3xl uppercase"
        style={{ fontFamily: "'Anton', sans-serif" }}
      >
        {editingProduct ? "Alterar" : "Cadastrar"}{" "}
        <span className="text-[#D90429]">Produto</span>
      </h2>

      <form onSubmit={handleSave} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              Nome
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-current/20 bg-transparent px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              Descrição
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border border-current/20 bg-transparent px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              Preço (R$)
            </label>
            <input
              type="number"
              step="0.01"
              required
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full border border-current/20 bg-transparent px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              Desconto (%)
            </label>
            <input
              type="number"
              min="0"
              max="99"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
              className="w-full border border-current/20 bg-transparent px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              Estoque
            </label>
            <input
              type="number"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full border border-current/20 bg-transparent px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              Categoria
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full border border-current/20 bg-white dark:bg-zinc-950 px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            >
              <option value="">Sem categoria</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              Cores (separadas por vírgula)
            </label>
            <input
              value={colorsText}
              onChange={(e) => setColorsText(e.target.value)}
              className="w-full border border-current/20 bg-transparent px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            />
          </div>

          <div>
            <label className="block font-mono text-xs uppercase font-bold mb-1">
              Tamanhos (separados por vírgula)
            </label>
            <input
              value={sizesText}
              onChange={(e) => setSizesText(e.target.value)}
              className="w-full border border-current/20 bg-transparent px-3 py-2.5 font-mono text-xs focus:outline-none focus:border-[#D90429]"
            />
          </div>
        </div>

        <ImageUploader
          productImages={productImages}
          setProductImages={setProductImages}
          setImageFiles={setImageFiles}
        />

        <button
          type="submit"
          disabled={saving}
          className="w-full bg-[#D90429] text-white font-mono text-xs uppercase font-bold py-3.5 hover:opacity-90 transition cursor-pointer disabled:opacity-50"
        >
          {saving ? "Salvando..." : editingProduct ? "Salvar Alterações" : "Cadastrar Produto"}
        </button>
      </form>
    </section>
  );
}