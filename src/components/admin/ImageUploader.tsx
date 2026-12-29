import React from "react";

interface ImageUploaderProps {
  productImages: string[];
  setProductImages: React.Dispatch<React.SetStateAction<string[]>>;
  setImageFiles: React.Dispatch<React.SetStateAction<File[]>>;
}

export function ImageUploader({
  productImages,
  setProductImages,
  setImageFiles,
}: ImageUploaderProps) {
  const handleMultipleImagesUpload = async (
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

    if (validFiles.length === 0) return;

    const readAsDataURL = (file: File) =>
      new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () => resolve(reader.result as string);
        reader.readAsDataURL(file);
      });

    const previews = await Promise.all(validFiles.map(readAsDataURL));

    setImageFiles((prev) => [...prev, ...validFiles]);
    setProductImages((prev) => [...prev, ...previews]);
    e.target.value = "";
  };

  const handleRemoveImage = (index: number) => {
    setProductImages((prev) => prev.filter((_, i) => i !== index));
    setImageFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSetAsCover = (index: number) => {
    setProductImages((prev) => [
      prev[index],
      ...prev.filter((_, i) => i !== index),
    ]);
    setImageFiles((prev) => {
      if (prev.length <= index) return prev;
      return [prev[index], ...prev.filter((_, i) => i !== index)];
    });
  };

  return (
    <div className="space-y-3">
      <label className="block font-mono text-xs uppercase font-bold">
        Fotos do Produto ({productImages.length})
      </label>

      <div className="flex flex-wrap items-center gap-4">
        <label className="cursor-pointer inline-flex items-center gap-2 bg-[#D90429] text-white px-5 py-2.5 font-mono text-xs uppercase font-bold hover:opacity-90 transition">
          <span>+ Subir Fotos</span>
          <input
            type="file"
            accept="image/png, image/jpeg, image/webp"
            multiple
            onChange={handleMultipleImagesUpload}
            className="hidden"
          />
        </label>

        {productImages.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setProductImages([]);
              setImageFiles([]);
            }}
            className="font-mono text-xs uppercase underline text-[#D90429] cursor-pointer"
          >
            Remover todas
          </button>
        )}
      </div>

      {productImages.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 mt-3">
          {productImages.map((imgSrc, index) => (
            <div
              key={index}
              className="relative group border border-current/20 aspect-square overflow-hidden bg-zinc-100 dark:bg-zinc-900"
            >
              <img
                src={imgSrc}
                alt={`Foto ${index + 1}`}
                className="w-full h-full object-cover"
              />

              {index === 0 && (
                <span className="absolute top-1.5 left-1.5 bg-[#D90429] text-white font-mono text-[10px] uppercase font-bold px-1.5 py-0.5">
                  Capa
                </span>
              )}

              <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition flex flex-col items-center justify-center gap-2 p-2">
                {index !== 0 && (
                  <button
                    type="button"
                    onClick={() => handleSetAsCover(index)}
                    className="bg-white text-black font-mono text-[10px] uppercase font-bold px-2 py-1 hover:opacity-90 cursor-pointer"
                  >
                    Tornar Capa
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleRemoveImage(index)}
                  className="bg-[#D90429] text-white font-mono text-[10px] uppercase font-bold px-2 py-1 hover:opacity-90 cursor-pointer"
                >
                  Remover
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="font-mono text-[11px] opacity-60">
          Selecione uma ou várias imagens ao mesmo tempo (JPG, PNG ou WEBP, máx.
          5MB cada).
        </p>
      )}
    </div>
  );
}