"use client";

import { useState, useCallback } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { SmartProductImage } from "@/components/ui/image-uploader";

export interface ImageItem {
    id?: number;
    image_url: string;
    alt_text?: string;
}

interface ImageCarouselProps {
    images: ImageItem[];
    /** Si no hay imágenes, fallback a este URL (legacy image_url) */
    fallbackUrl?: string;
    alt: string;
    className?: string;
}

export function ImageCarousel({ images, fallbackUrl, alt, className = "h-80" }: ImageCarouselProps) {
    // Unificar sources: imágenes de la tabla + fallback legacy
    const allImages: ImageItem[] = (images && images.length > 0)
        ? images
        : fallbackUrl
            ? [{ image_url: fallbackUrl }]
            : [];

    const [currentIndex, setCurrentIndex] = useState(0);

    const goTo = useCallback((idx: number) => {
        setCurrentIndex(Math.max(0, Math.min(idx, allImages.length - 1)));
    }, [allImages.length]);

    const prev = useCallback(() => {
        setCurrentIndex(i => i <= 0 ? allImages.length - 1 : i - 1);
    }, [allImages.length]);

    const next = useCallback(() => {
        setCurrentIndex(i => i >= allImages.length - 1 ? 0 : i + 1);
    }, [allImages.length]);

    if (allImages.length === 0) {
        return (
            <div className={`relative bg-slate-100 overflow-hidden rounded-xl flex items-center justify-center ${className}`}>
                <SmartProductImage imageUrl={null} alt={alt} className="w-full h-full" />
            </div>
        );
    }

    const current = allImages[currentIndex];

    return (
        <div className={`relative bg-slate-50 overflow-hidden rounded-xl ${className}`}>
            {/* Imagen principal */}
            <div className="w-full h-full transition-all duration-300">
                <SmartProductImage
                    imageUrl={current.image_url}
                    alt={current.alt_text || alt}
                    className="w-full h-full object-contain"
                />
            </div>

            {/* Controles izq/der */}
            {allImages.length > 1 && (
                <>
                    <button
                        onClick={prev}
                        className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm rounded-full p-1.5 shadow-lg hover:bg-white transition-all hover:scale-110 z-10"
                    >
                        <ChevronLeft className="h-4 w-4 text-slate-700" />
                    </button>
                    <button
                        onClick={next}
                        className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur-sm rounded-full p-1.5 shadow-lg hover:bg-white transition-all hover:scale-110 z-10"
                    >
                        <ChevronRight className="h-4 w-4 text-slate-700" />
                    </button>
                </>
            )}

            {/* Contador */}
            {allImages.length > 1 && (
                <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/60 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full z-10">
                    {currentIndex + 1} / {allImages.length}
                </div>
            )}

            {/* Dots / Thumbnails miniaturas abajo */}
            {allImages.length > 1 && allImages.length <= 10 && (
                <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-1 z-10">
                    {allImages.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => goTo(i)}
                            className={`w-2 h-2 rounded-full transition-all ${i === currentIndex
                                    ? "bg-primary w-5"
                                    : "bg-white/60 hover:bg-white"
                                }`}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}

/** Versión con thumbnails lateral — para la vista de detalle completo */
export function ImageGallery({ images, fallbackUrl, alt }: ImageCarouselProps) {
    const allImages: ImageItem[] = (images && images.length > 0)
        ? images
        : fallbackUrl
            ? [{ image_url: fallbackUrl }]
            : [];

    const [currentIndex, setCurrentIndex] = useState(0);

    if (allImages.length === 0) {
        return (
            <div className="aspect-square bg-slate-100 rounded-2xl flex items-center justify-center">
                <SmartProductImage imageUrl={null} alt={alt} className="w-full h-full" />
            </div>
        );
    }

    return (
        <div className="flex gap-3">
            {/* Thumbnails verticales */}
            {allImages.length > 1 && (
                <div className="flex flex-col gap-2 w-16 flex-shrink-0">
                    {allImages.map((img, i) => (
                        <button
                            key={i}
                            onClick={() => setCurrentIndex(i)}
                            className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${i === currentIndex
                                    ? "border-primary shadow-md ring-2 ring-primary/20"
                                    : "border-slate-200 hover:border-slate-300 opacity-60 hover:opacity-100"
                                }`}
                        >
                            <SmartProductImage
                                imageUrl={img.image_url}
                                alt={img.alt_text || `${alt} ${i + 1}`}
                                className="w-full h-full object-cover"
                            />
                        </button>
                    ))}
                </div>
            )}

            {/* Imagen principal grande */}
            <div className="flex-1 aspect-square bg-slate-50 rounded-2xl overflow-hidden relative group">
                <SmartProductImage
                    imageUrl={allImages[currentIndex].image_url}
                    alt={allImages[currentIndex].alt_text || alt}
                    className="w-full h-full object-contain"
                />

                {allImages.length > 1 && (
                    <div className="absolute bottom-3 right-3 bg-black/50 text-white text-[10px] font-bold px-2 py-0.5 rounded-full">
                        {currentIndex + 1} / {allImages.length}
                    </div>
                )}
            </div>
        </div>
    );
}
