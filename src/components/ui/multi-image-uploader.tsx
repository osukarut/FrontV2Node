"use client";

import { useRef, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, Upload, X, GripVertical, ImagePlus } from "lucide-react";
import { toast } from "sonner";
import { SmartProductImage, resolveImageUrl, ProductImagePlaceholder } from "@/components/ui/image-uploader";
import { useAuthStore } from "@/store/auth-store";

const API_BASE = `${process.env.NEXT_PUBLIC_API_URL}`;

interface ProductImageItem {
    id?: number;
    image_url: string;
    sort_order: number;
    alt_text?: string;
    /** Flag temporal para nuevas que aún no tienen id del server */
    _isNew?: boolean;
}

interface MultiImageUploaderProps {
    productId?: number;
    images: ProductImageItem[];
    onChange: (images: ProductImageItem[]) => void;
    maxImages?: number;
}

export function MultiImageUploader({
    productId,
    images,
    onChange,
    maxImages = 10,
}: MultiImageUploaderProps) {
    const { token } = useAuthStore();
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const remaining = maxImages - images.length;
        if (remaining <= 0) {
            toast.error(`Máximo ${maxImages} imágenes por producto`);
            return;
        }

        const filesToUpload = Array.from(files).slice(0, remaining);
        setUploading(true);

        try {
            const newImages: ProductImageItem[] = [];

            for (const file of filesToUpload) {
                const form = new FormData();
                form.append("file", file);
                form.append("category", "products");

                const res = await fetch(`${API_BASE}/api/v1/uploads/`, {
                    method: "POST",
                    headers: { "Authorization": `Bearer ${token}` },
                    body: form,
                });

                if (!res.ok) {
                    const err = await res.json();
                    throw new Error(err.detail || "Error al subir");
                }

                const data = await res.json();
                const newImg: ProductImageItem = {
                    image_url: data.url,
                    sort_order: images.length + newImages.length,
                    _isNew: true,
                };

                // Si el producto ya existe, guardar en la BD
                if (productId) {
                    const saveRes = await fetch(`${API_BASE}/api/v1/inventory/${productId}/images`, {
                        method: "POST",
                        headers: { 
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },
                        body: JSON.stringify({
                            image_url: data.url,
                            sort_order: images.length + newImages.length,
                        }),
                    });
                    if (saveRes.ok) {
                        const saved = await saveRes.json();
                        newImg.id = saved.id;
                        newImg._isNew = false;
                    }
                }

                newImages.push(newImg);
            }

            onChange([...images, ...newImages]);
            toast.success(`${newImages.length} imagen(es) subida(s)`);
        } catch (err: any) {
            toast.error(err.message || "Error al subir imágenes");
        } finally {
            setUploading(false);
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    }, [images, maxImages, onChange, productId, token]);

    const handleRemove = useCallback(async (index: number) => {
        const img = images[index];

        // Si tiene id y producto, borrar del server
        if (img.id && productId) {
            try {
                await fetch(`${API_BASE}/api/v1/inventory/${productId}/images/${img.id}`, {
                    method: "DELETE",
                    headers: { "Authorization": `Bearer ${token}` },
                });
            } catch {
                // Ignorar error de server, borrar localmente igual
            }
        }

        const updated = images.filter((_, i) => i !== index).map((img, i) => ({
            ...img,
            sort_order: i,
        }));
        onChange(updated);
    }, [images, onChange, productId, token]);

    const moveImage = useCallback((from: number, to: number) => {
        if (to < 0 || to >= images.length) return;
        const updated = [...images];
        const [moved] = updated.splice(from, 1);
        updated.splice(to, 0, moved);
        const reordered = updated.map((img, i) => ({ ...img, sort_order: i }));
        onChange(reordered);

        // Si el producto ya existe, persistir orden
        if (productId && reordered.some(img => img.id)) {
            const imageIds = reordered.filter(img => img.id).map(img => img.id!);
            fetch(`${API_BASE}/api/v1/inventory/${productId}/images/reorder`, {
                method: "PUT",
                headers: { 
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ image_ids: imageIds }),
            }).catch(() => { });
        }
    }, [images, onChange, productId, token]);

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-700">
                    Imágenes ({images.length}/{maxImages})
                </span>
                {images.length > 0 && (
                    <span className="text-[10px] text-slate-400">
                        La primera imagen es la principal
                    </span>
                )}
            </div>

            {/* Grid de imágenes */}
            {images.length > 0 && (
                <div className="grid grid-cols-5 gap-2">
                    {images.map((img, i) => (
                        <div
                            key={img.id || `new-${i}`}
                            className={`relative group aspect-square rounded-lg overflow-hidden border-2 transition-all ${i === 0
                                    ? "border-primary ring-2 ring-primary/20"
                                    : "border-slate-200"
                                }`}
                        >
                            <SmartProductImage
                                imageUrl={img.image_url}
                                alt={`Imagen ${i + 1}`}
                                className="w-full h-full object-cover"
                            />

                            {/* Badge "Principal" */}
                            {i === 0 && (
                                <span className="absolute top-0.5 left-0.5 bg-primary text-white text-[8px] font-bold px-1 py-0.5 rounded-sm">
                                    Principal
                                </span>
                            )}

                            {/* Controls overlay */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-all">
                                {i > 0 && (
                                    <button
                                        type="button"
                                        onClick={() => moveImage(i, i - 1)}
                                        className="bg-white rounded-full p-1 text-slate-600 hover:text-primary text-[10px] shadow"
                                        title="Mover a la izquierda"
                                    >
                                        ←
                                    </button>
                                )}
                                <button
                                    type="button"
                                    onClick={() => handleRemove(i)}
                                    className="bg-white rounded-full p-1 shadow hover:bg-red-50"
                                    title="Eliminar"
                                >
                                    <X className="h-3 w-3 text-red-500" />
                                </button>
                                {i < images.length - 1 && (
                                    <button
                                        type="button"
                                        onClick={() => moveImage(i, i + 1)}
                                        className="bg-white rounded-full p-1 text-slate-600 hover:text-primary text-[10px] shadow"
                                        title="Mover a la derecha"
                                    >
                                        →
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Área de subida */}
            {images.length < maxImages && (
                <div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif"
                        multiple
                        className="hidden"
                        id="multi-image-upload"
                        onChange={handleFileChange}
                        disabled={uploading}
                    />
                    <label htmlFor="multi-image-upload">
                        <div className={`
                            border-2 border-dashed rounded-xl p-4 flex flex-col items-center gap-2
                            cursor-pointer transition-colors
                            ${uploading
                                ? "border-primary/40 bg-primary/5"
                                : "border-slate-200 hover:border-primary/40 hover:bg-primary/5"
                            }
                        `}>
                            {uploading ? (
                                <Loader2 className="h-6 w-6 text-primary animate-spin" />
                            ) : (
                                <ImagePlus className="h-6 w-6 text-slate-400" />
                            )}
                            <span className="text-xs text-slate-500 font-medium">
                                {uploading ? "Subiendo..." : "Agregar imágenes"}
                            </span>
                            <span className="text-[10px] text-slate-400">
                                JPG, PNG, WebP · Máx {maxImages - images.length} más
                            </span>
                        </div>
                    </label>
                </div>
            )}
        </div>
    );
}
