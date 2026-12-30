import React, { useState } from "react";
import { apiFetch } from "../../services/api";
import type { Category, Product, ProductImageItem, ProductVariantGroup } from "../../types";
import { VariantGroupsEditor } from "./VariantGroupsEditor";

interface AdminProductFormProps {
  categories: Category[];
  editingProduct?: Product | null;
  onSaved: () => void;
  onCancel: () => void;
}

function buildInitialGroups(product?: Product | null): ProductVariantGroup[] {
  if (!product) {
    return [
      {
        color: "",
        images: [],
        sizes: [
          { size: "P", stock: 0 },
          { size: "M", stock: 0 },
          { size: "G", stock: 0 },
          { size: "GG", stock: 0 },
        ],
      },
    ];
  }

  const colorMap = new Map<string, ProductVariantGroup>();

  for (const v of (product as any).variants || []) {
    if (!colorMap.has(v.color)) {
      colorMap.set(v.color, { color: v.color, images: [], sizes: [] });
    }
    colorMap.get(v.color)!.sizes.push({
      size: v.size,
      stock: Number(v.stock || 0),
      sku: v.sku,
    });
  }

  for (const img of (product as any).images || []) {
    const color = typeof img === "string" ? "Padrão" : img.color || "Padrão";
    if (!colorMap.has(color)) {
      colorMap.set(color, { color, images: [], sizes: [] });
    }
    const url = typeof img === "string" ? img : img.url;
    colorMap.get(color)!.images.push({
      preview: url,
      existing: typeof img === "string" ? { url, color } : img,
      isCover: typeof img === "string" ? false : Boolean(img.isCover),
    });
  }

  return Array.from(colorMap.values());
}

export function AdminProductForm({
  categories,
  editingProduct,
  onSaved,
  onCancel,
}: AdminProductFormProps) {
  const [name, setName] = useState(editingProduct?.name || "");
  const [description, setDescription] = useState(editingProduct?.description || "");
  const [price, setPrice] = useState(String(editingProduct?.price || ""));
  const [discountPercent, setDiscountPercent] = useState(
    String((editingProduct as any)?.discount_percent || 0)
  );
  const [categoryId, setCategoryId] = useState(
    editingProduct?.category_id ? String(editingProduct.category_id) : ""
  );
  const [variantGroups, setVariantGroups] = useState<ProductVariantGroup[]>(() =>
    buildInitialGroups(editingProduct)
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("description", description);
      formData.append("price", String(price));
      formData.append("discountPercent", String(discountPercent || 0));
      if (categoryId) formData.append("categoryId", String(categoryId));

      // 1. Achata os cards de cor/tamanho em SKUs para `product_variants`
      const variantsPayload = variantGroups.flatMap((group) =>
        group.sizes
          .filter((s) => s.size.trim().length > 0)
          .map((s) => ({
            color: group.color.trim(),
            size: s.size.trim().toUpperCase(),
            stock: Number(s.stock || 0),
            sku: s.sku,
          }))
      );
      formData.append("variants", JSON.stringify(variantsPayload));

      // 2. Separa fotos já salvas de fotos novas
      const existingImages: ProductImageItem[] = [];
      const imageMeta: Array<{ color: string; isCover: boolean }> = [];

      variantGroups.forEach((group) => {
        group.images.forEach((img) => {
          if (img.file) {
            formData.append("images", img.file);
            imageMeta.push({ color: group.color.trim(), isCover: img.isCover });
          } else if (img.existing) {
            existingImages.push({
              ...img.existing,
              color: group.color.trim(),
              isCover: img.isCover,
            });
          }
        });
      });

      formData.append("existingImages", JSON.stringify(existingImages));
      formData.append("imageMeta", JSON.stringify(imageMeta));

      const endpoint = editingProduct
        ? `/products/${editingProduct.id}`
        : "/products";

      await apiFetch(endpoint, {
        method: editingProduct ? "PUT" : "POST",
        body: formData,
      });

      onSaved();
    } catch (err: any) {
      setError(err?.message || "Erro ao salvar produto.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSaveProduct} className="max-w-4xl mx-auto px-4 py-10 space-y-6">
      <div className="flex items-center justify-between">
        <h2
          className="text-3xl uppercase"
          style={{ fontFamily: "'Anton', sans-serif" }}
        >
          {editingProduct ? "Editar" : "Novo"}{" "}
          <span className="text-[#D90429]">Produto</span>
        </h2>
        <button
          type="button"
          onClick={onCancel}
          className="font-mono text-xs uppercase underline hover:text-[#D90429]"
        >
          Cancelar
        </button>
      </div>

      {error && (
        <div className="p-3 border border-[#D90429] text-[#D90429] font-mono text-xs">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
            Nome
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
            Categoria
          </label>
          <select
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="w-full px-3 py-2 bg-white dark:bg-zinc-900 border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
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
          <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
            Preço (R$)
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            required
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
          />
        </div>

        <div>
          <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
            Desconto (%)
          </label>
          <input
            type="number"
            min="0"
            max="100"
            value={discountPercent}
            onChange={(e) => setDiscountPercent(e.target.value)}
            className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
          />
        </div>
      </div>

      <div>
        <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
          Descrição
        </label>
        <textarea
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
        />
      </div>

      {/* Cards de Cor / Fotos / Estoque por Tamanho */}
      <VariantGroupsEditor groups={variantGroups} onChange={setVariantGroups} />

      <div className="pt-4">
        <button
          type="submit"
          disabled={saving}
          className="bg-[#D90429] text-white px-8 py-3 font-mono text-xs uppercase font-bold hover:opacity-90 disabled:opacity-50 transition"
        >
          {saving
            ? "Salvando..."
            : editingProduct
            ? "Atualizar Produto"
            : "Cadastrar Produto"}
        </button>
      </div>
    </form>
  );
}