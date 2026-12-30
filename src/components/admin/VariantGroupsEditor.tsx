import React from "react";
import type { ProductVariantGroup } from "../../types/product";

interface VariantGroupsEditorProps {
  groups: ProductVariantGroup[];
  onChange: React.Dispatch<React.SetStateAction<ProductVariantGroup[]>>;
}

const DEFAULT_SIZES = ["P", "M", "G", "GG"];

export function VariantGroupsEditor({
  groups,
  onChange,
}: VariantGroupsEditorProps) {
  const addGroup = () => {
    onChange((prev) => [
      ...prev,
      {
        color: "",
        images: [],
        sizes: DEFAULT_SIZES.map((size) => ({ size, stock: 0 })),
      },
    ]);
  };

  const removeGroup = (groupIdx: number) => {
    onChange((prev) => prev.filter((_, i) => i !== groupIdx));
  };

  const updateColorName = (groupIdx: number, color: string) => {
    onChange((prev) =>
      prev.map((g, i) => (i === groupIdx ? { ...g, color } : g))
    );
  };

  const handleUploadImages = async (
    groupIdx: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const validFiles = files.filter((file) => {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        alert(`"${file.name}" não é válido. Use JPG, PNG ou WEBP.`);
        return false;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert(`"${file.name}" excede 5MB.`);
        return false;
      }
      return true;
    });

    const readAsDataURL = (file: File) =>
      new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

    const previews = await Promise.all(validFiles.map(readAsDataURL));

    onChange((prev) =>
      prev.map((g, i) => {
        if (i !== groupIdx) return g;
        const hasCover = g.images.some((img) => img.isCover);
        const newEntries = validFiles.map((file, idx) => ({
          preview: previews[idx],
          file,
          isCover: !hasCover && idx === 0,
        }));
        return { ...g, images: [...g.images, ...newEntries] };
      })
    );

    e.target.value = "";
  };

  const setAsCover = (groupIdx: number, imgIdx: number) => {
    onChange((prev) =>
      prev.map((g, i) => {
        if (i !== groupIdx) return g;
        return {
          ...g,
          images: g.images.map((img, idx) => ({
            ...img,
            isCover: idx === imgIdx,
          })),
        };
      })
    );
  };

  const removeImage = (groupIdx: number, imgIdx: number) => {
    onChange((prev) =>
      prev.map((g, i) => {
        if (i !== groupIdx) return g;
        const filtered = g.images.filter((_, idx) => idx !== imgIdx);
        // Se removeu a capa, promove a primeira foto restante
        if (filtered.length > 0 && !filtered.some((img) => img.isCover)) {
          filtered[0] = { ...filtered[0], isCover: true };
        }
        return { ...g, images: filtered };
      })
    );
  };

  const updateSizeStock = (groupIdx: number, sizeIdx: number, stock: number) => {
    onChange((prev) =>
      prev.map((g, i) => {
        if (i !== groupIdx) return g;
        return {
          ...g,
          sizes: g.sizes.map((s, idx) =>
            idx === sizeIdx ? { ...s, stock: Math.max(0, stock) } : s
          ),
        };
      })
    );
  };

  const updateSizeLabel = (groupIdx: number, sizeIdx: number, size: string) => {
    onChange((prev) =>
      prev.map((g, i) => {
        if (i !== groupIdx) return g;
        return {
          ...g,
          sizes: g.sizes.map((s, idx) =>
            idx === sizeIdx ? { ...s, size: size.toUpperCase() } : s
          ),
        };
      })
    );
  };

  const addSize = (groupIdx: number) => {
    onChange((prev) =>
      prev.map((g, i) =>
        i === groupIdx
          ? { ...g, sizes: [...g.sizes, { size: "", stock: 0 }] }
          : g
      )
    );
  };

  const removeSize = (groupIdx: number, sizeIdx: number) => {
    onChange((prev) =>
      prev.map((g, i) =>
        i === groupIdx
          ? { ...g, sizes: g.sizes.filter((_, idx) => idx !== sizeIdx) }
          : g
      )
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <label className="font-mono text-xs uppercase font-bold">
          Variações por Cor / Modelo ({groups.length})
        </label>
        <button
          type="button"
          onClick={addGroup}
          className="bg-[#D90429] text-white px-4 py-2 font-mono text-xs uppercase font-bold hover:opacity-90 transition"
        >
          + Adicionar Cor / Modelo
        </button>
      </div>

      {groups.map((group, groupIdx) => (
        <div
          key={groupIdx}
          className="border border-current/20 p-5 space-y-5 bg-zinc-50 dark:bg-zinc-900/50"
        >
          {/* Cabeçalho da Cor */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex-1 min-w-50">
              <label className="block font-mono text-[11px] uppercase opacity-70 mb-1">
                Nome da Cor / Modelo
              </label>
              <input
                type="text"
                required
                placeholder="Ex.: Preto, Off-White, Vermelho..."
                value={group.color}
                onChange={(e) => updateColorName(groupIdx, e.target.value)}
                className="w-full px-3 py-2 bg-transparent border border-current/30 font-mono text-xs focus:border-[#D90429] outline-none"
              />
            </div>

            {groups.length > 1 && (
              <button
                type="button"
                onClick={() => removeGroup(groupIdx)}
                className="font-mono text-xs uppercase underline text-[#D90429] hover:opacity-80"
              >
                Remover cor
              </button>
            )}
          </div>

          {/* Fotos dessa Cor */}
          <div className="space-y-2">
            <div className="flex items-center gap-4">
              <label className="cursor-pointer inline-flex items-center gap-2 border border-[#D90429] text-[#D90429] px-4 py-1.5 font-mono text-[11px] uppercase font-bold hover:bg-[#D90429] hover:text-white transition">
                <span>+ Subir Fotos ({group.color || "esta cor"})</span>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/webp"
                  multiple
                  onChange={(e) => handleUploadImages(groupIdx, e)}
                  className="hidden"
                />
              </label>
              <span className="font-mono text-[10px] opacity-60">
                {group.images.length} foto(s)
              </span>
            </div>

            {group.images.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 md:grid-cols-6 gap-2.5 pt-1">
                {group.images.map((img, imgIdx) => (
                  <div
                    key={imgIdx}
                    className="relative group border border-current/20 aspect-square overflow-hidden bg-zinc-200 dark:bg-zinc-800"
                  >
                    <img
                      src={img.preview}
                      alt={`${group.color} ${imgIdx + 1}`}
                      className="w-full h-full object-cover"
                    />

                    {img.isCover && (
                      <span className="absolute top-1 left-1 bg-[#D90429] text-white font-mono text-[9px] uppercase font-bold px-1.5 py-0.5">
                        Capa
                      </span>
                    )}

                    <div className="absolute inset-0 bg-black/65 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-1.5 p-1">
                      {!img.isCover && (
                        <button
                          type="button"
                          onClick={() => setAsCover(groupIdx, imgIdx)}
                          className="bg-white text-black font-mono text-[9px] uppercase font-bold px-2 py-0.5 hover:opacity-90"
                        >
                          Capa
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => removeImage(groupIdx, imgIdx)}
                        className="bg-[#D90429] text-white font-mono text-[9px] uppercase font-bold px-2 py-0.5 hover:opacity-90"
                      >
                        Remover
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Estoque por Tamanho */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase opacity-70">
                Estoque por Tamanho
              </span>
              <button
                type="button"
                onClick={() => addSize(groupIdx)}
                className="font-mono text-[11px] uppercase underline hover:text-[#D90429]"
              >
                + Adicionar tamanho
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {group.sizes.map((s, sizeIdx) => (
                <div
                  key={sizeIdx}
                  className="flex items-center border border-current/25 bg-white dark:bg-black"
                >
                  <input
                    type="text"
                    placeholder="TAM"
                    value={s.size}
                    onChange={(e) =>
                      updateSizeLabel(groupIdx, sizeIdx, e.target.value)
                    }
                    className="w-16 px-2 py-1.5 bg-transparent font-mono text-xs font-bold uppercase border-r border-current/20 outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={s.stock}
                    onChange={(e) =>
                      updateSizeStock(groupIdx, sizeIdx, Number(e.target.value))
                    }
                    className="flex-1 w-full px-2 py-1.5 bg-transparent font-mono text-xs outline-none"
                    title="Quantidade em estoque"
                  />
                  {group.sizes.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeSize(groupIdx, sizeIdx)}
                      className="px-2 py-1.5 text-xs text-[#D90429] hover:opacity-70"
                      title="Remover tamanho"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}