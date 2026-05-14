"use client";

import { useRef, useState, useCallback, useId } from "react";
import Image from "next/image";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Upload, Link2, X, ImageOff } from "lucide-react";
import { toast } from "sonner";

// ─── SVG Placeholder para productos sin imagen ────────────────────────────────
export function ProductImagePlaceholder({ className = "h-full w-full" }: { className?: string }) {
    return (
        <svg
            className={className}
            viewBox="0 0 200 200"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Sin imagen"
        >
            <rect width="200" height="200" fill="#F8FAFC" />
            <rect x="0" y="0" width="200" height="200" stroke="#E2E8F0" strokeWidth="2" fill="none" />
            {/* Caja exterior */}
            <rect x="40" y="50" width="120" height="100" rx="10" stroke="#CBD5E1" strokeWidth="4" fill="#F1F5F9" />
            {/* Cruz médica estilizada */}
            <rect x="90" y="68" width="20" height="64" rx="5" fill="#94A3B8" />
            <rect x="68" y="90" width="64" height="20" rx="5" fill="#94A3B8" />
            {/* Texto */}
            <text x="100" y="175" fontFamily="system-ui, sans-serif" fontSize="11" fill="#94A3B8" textAnchor="middle">
                Sin imagen
            </text>
        </svg>
    );
}

// ─── Resolución de la URL de imagen ──────────────────────────────────────────
const API_BASE = `${process.env.NEXT_PUBLIC_API_URL}`;

export function resolveImageUrl(imageUrl?: string | null): string | null {
    if (!imageUrl || imageUrl === "null" || imageUrl === "undefined") return null;
    
    // 1. Validación dinámica para URLs externas inválidas
    if (imageUrl.startsWith("http")) {
        try {
            const urlObj = new URL(imageUrl);
            const allowedDomains = [
                "api.tiendaenlineabiosani.com", "placehold.co", "images.unsplash.com",
                "picsum.photos", "logolook.net", "http2.mlstatic.com", "localhost", "127.0.0.1"
            ];
            if (!allowedDomains.includes(urlObj.hostname)) return null;
            return imageUrl;
        } catch (e) {
            return null; // URL malformada
        }
    }

    // Limpiar espacios y normalizar base URL (quitar slash final si existe)
    let base = API_BASE.trim();
    if (base.endsWith("/")) base = base.slice(0, -1);

    // Si ya empieza con http o https, es externa
    if (imageUrl.startsWith("http")) return imageUrl;
    
    // Si empieza con /content, prepend la base sin slash extra
    if (imageUrl.startsWith("/content/")) {
        return `${base}${imageUrl}`;
    }
    
    // Si es una ruta relativa conocida (productos, carrusel, etc)
    const knownPaths = ["products/", "carousel/", "logos/", "users/", "home-features/", "media/"];
    if (knownPaths.some(p => imageUrl.startsWith(p))) {
        return `${base}/content/${imageUrl}`;
    }
    
    // Fallback: si no empieza con / pero es relativa, asumimos content
    if (!imageUrl.startsWith("/")) {
        return `${base}/content/${imageUrl}`;
    }

    // Si empieza con / pero no es /content, prepend base
    return `${base}${imageUrl}`;
}

// ─── Componente principal ImageUploader ──────────────────────────────────────
interface ImageUploaderProps {
    /** URL actual de la imagen (puede ser /content/... o externa) */
    currentImageUrl?: string | null;
    /** Categoría donde se guardará la imagen: products, carousel, logos, users */
    category?: "products" | "carousel" | "logos" | "users";
    /** Callback cuando la imagen cambia (nueva URL) */
    onImageChange: (url: string) => void;
    /** Texto label opcional */
    label?: string;
}

type UploadMode = "file" | "url";

export function ImageUploader({
    currentImageUrl,
    category = "products",
    onImageChange,
    label = "Imagen del Producto"
}: ImageUploaderProps) {
    const [mode, setMode] = useState<UploadMode>("file");
    const [previewUrl, setPreviewUrl] = useState<string | null>(
        resolveImageUrl(currentImageUrl)
    );
    const [urlInput, setUrlInput] = useState(currentImageUrl || "");
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const uniqueId = useId();

    // Sube el archivo al servidor
    const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // Preview local inmediata
        const localUrl = URL.createObjectURL(file);
        setPreviewUrl(localUrl);
        setUploading(true);

        const { token } = useAuthStore.getState();

        try {
            const form = new FormData();
            form.append("category", category); // El orden importa para Multer
            form.append("file", file);

            const res = await fetch(`${API_BASE}/api/v1/uploads/`, {
                method: "POST",
                headers: {
                    "Authorization": `Bearer ${token}`
                },
                body: form,
            });

            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || "Error al subir imagen");
            }

            const data = await res.json();
            // La URL pública es relativa (/content/products/uuid.jpg)
            const fullUrl = `${API_BASE}${data.url}`;
            setPreviewUrl(fullUrl);
            // Guardamos la URL relativa para la BD
            onImageChange(data.url);
            toast.success("Imagen subida correctamente");
        } catch (err: any) {
            toast.error(err.message || "Error al subir imagen");
            setPreviewUrl(resolveImageUrl(currentImageUrl)); // revertir
        } finally {
            setUploading(false);
            // Limpiar input para permitir resubida del mismo archivo
            if (fileInputRef.current) fileInputRef.current.value = "";
        }
    }, [category, currentImageUrl, onImageChange]);

    // Aplica URL externa
    const handleUrlApply = useCallback(() => {
        if (!urlInput.trim()) {
            setPreviewUrl(null);
            onImageChange("");
            return;
        }
        setPreviewUrl(urlInput.trim());
        onImageChange(urlInput.trim());
        toast.success("URL de imagen aplicada");
    }, [urlInput, onImageChange]);

    // Elimina la imagen
    const handleClear = useCallback(() => {
        setPreviewUrl(null);
        setUrlInput("");
        onImageChange("");
        if (fileInputRef.current) fileInputRef.current.value = "";
    }, [onImageChange]);

    return (
        <div className="space-y-3">
            <Label className="text-sm font-semibold text-slate-700">{label}</Label>

            {/* Vista previa */}
            <div className="relative h-44 w-full rounded-2xl overflow-hidden border-2 border-dashed border-slate-200 bg-slate-50 flex items-center justify-center group">
                {uploading ? (
                    <div className="flex flex-col items-center gap-2 text-slate-400">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <span className="text-xs font-medium">Subiendo imagen...</span>
                    </div>
                ) : previewUrl ? (
                    <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={previewUrl}
                            alt="Vista previa"
                            className="object-contain h-full w-full"
                            onError={() => setPreviewUrl(null)}
                        />
                        {/* Botón eliminar */}
                        <button
                            type="button"
                            onClick={handleClear}
                            className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm border border-slate-200 text-slate-500 hover:text-red-600 hover:border-red-300 rounded-full p-1.5 shadow-md opacity-0 group-hover:opacity-100 transition-all"
                            title="Quitar imagen"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    </>
                ) : (
                    <div className="flex flex-col items-center gap-2 text-slate-300 px-4 py-6">
                        <ProductImagePlaceholder className="h-20 w-20" />
                        <span className="text-xs text-slate-400 text-center">
                            Sin imagen asignada
                        </span>
                    </div>
                )}
            </div>

            {/* Selector de modo */}
            <div className="flex rounded-xl overflow-hidden border border-slate-200 text-sm font-medium w-full">
                <button
                    type="button"
                    onClick={() => setMode("file")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors ${mode === "file"
                        ? "bg-primary text-white"
                        : "bg-white text-slate-500 hover:bg-slate-50"
                        }`}
                >
                    <Upload className="h-3.5 w-3.5" />
                    Subir Archivo
                </button>
                <button
                    type="button"
                    onClick={() => setMode("url")}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-2 transition-colors ${mode === "url"
                        ? "bg-primary text-white"
                        : "bg-white text-slate-500 hover:bg-slate-50"
                        }`}
                >
                    <Link2 className="h-3.5 w-3.5" />
                    URL Externa
                </button>
            </div>

            {/* Panel de subida de archivo */}
            {mode === "file" && (
                <div>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/png,image/webp,image/gif,image/svg+xml,image/x-icon,.ico"
                        className="hidden"
                        id={`file-upload-${uniqueId}`}
                        onChange={handleFileChange}
                        disabled={uploading}
                    />
                    <label htmlFor={`file-upload-${uniqueId}`}>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full cursor-pointer border-dashed border-primary/40 text-primary hover:bg-primary/5 hover:border-primary"
                            disabled={uploading}
                            asChild
                        >
                            <span>
                                {uploading ? (
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                ) : (
                                    <Upload className="mr-2 h-4 w-4" />
                                )}
                                {uploading ? "Subiendo..." : "Seleccionar imagen..."}
                            </span>
                        </Button>
                    </label>
                    <p className="text-[10px] text-slate-400 mt-1.5">
                        JPG, PNG, WebP, GIF, SVG, ICO · Máx. recomendado: 5MB
                    </p>
                </div>
            )}

            {/* Panel de URL externa */}
            {mode === "url" && (
                <div className="flex gap-2">
                    <Input
                        placeholder="https://ejemplo.com/imagen.jpg"
                        value={urlInput}
                        onChange={(e) => setUrlInput(e.target.value)}
                        onKeyDown={(e) => e.key === "Enter" && handleUrlApply()}
                        className="flex-1 text-sm"
                    />
                    <Button
                        type="button"
                        variant="outline"
                        className="text-primary border-primary/30 hover:bg-primary/5"
                        onClick={handleUrlApply}
                    >
                        Aplicar
                    </Button>
                    {urlInput && (
                        <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={handleClear}
                            className="text-slate-400 hover:text-red-500"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            )}
        </div>
    );
}

// ─── SmartProductImage: imagen de producto con fallback automático ────────────
interface SmartProductImageProps {
    imageUrl?: string | null;
    alt: string;
    className?: string;
    fill?: boolean;
    width?: number;
    height?: number;
}

export function SmartProductImage({ imageUrl, alt, className, fill, width, height }: SmartProductImageProps) {
    const [error, setError] = useState(false);
    const resolved = resolveImageUrl(imageUrl);

    if (!resolved || error) {
        return <ProductImagePlaceholder className={className} />;
    }

    // Si no se especifica width/height y no se forza fill, asumimos fill si no hay dimensiones
    const shouldFill = fill || (!width && !height);

    if (shouldFill) {
        return (
            <Image
                src={resolved}
                alt={alt}
                fill
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                className={className}
                onError={() => setError(true)}
            />
        );
    }

    return (
        <Image
            src={resolved}
            alt={alt}
            width={width}
            height={height}
            className={className}
            onError={() => setError(true)}
        />
    );
}
