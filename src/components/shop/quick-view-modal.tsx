"use client";

import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Tag, Package2, X, ShieldCheck, Truck, Headphones, ExternalLink, Zap } from "lucide-react";
import { useCart } from "@/context/cart-context";
import { toast } from "sonner";
import { type Product } from "@/components/products/product-grid";
import { ImageCarousel } from "@/components/shop/image-carousel";
import Link from "next/link";

interface QuickViewModalProps {
    product: Product | null;
    open: boolean;
    onClose: () => void;
}

export function QuickViewModal({ product, open, onClose }: QuickViewModalProps) {
    const { addToCart } = useCart();

    if (!product) return null;

    const handleAdd = () => {
        addToCart(product as any);
        toast.success("¡Agregado al carrito!", {
            description: product.name,
            icon: <ShoppingCart className="h-4 w-4 text-primary" />
        });
        onClose();
    };

    // Preparar imágenes para el carrusel
    const carouselImages = (product.images || []).map((img: any) => ({
        id: img.id,
        image_url: img.image_url,
        alt_text: img.alt_text || product.name,
    }));

    const priceWithIva = product.has_iva ? product.price * 1.16 : product.price;
    const offerPriceWithIva = (product.is_offer && product.offer_price)
        ? (product.has_iva ? product.offer_price * 1.16 : product.offer_price)
        : null;
    const savings = offerPriceWithIva ? priceWithIva - offerPriceWithIva : 0;

    return (
        <Dialog open={open} onOpenChange={(v) => { if (!v) onClose(); }}>
            <DialogContent className="max-w-[95vw] md:max-w-4xl max-h-[90vh] overflow-y-auto rounded-[2.5rem] p-0 gap-0 border-0 shadow-2xl bg-white/98 backdrop-blur-xl">
                {/* Botón Cerrar Flotante */}
                <button
                    onClick={onClose}
                    className="absolute top-6 right-6 bg-slate-900/10 hover:bg-slate-900/20 backdrop-blur-md rounded-full p-2 mt-[-10px] mr-[-10px] transition-all z-50 text-slate-600"
                >
                    <X className="h-5 w-5" />
                </button>

                <div className="grid grid-cols-1 md:grid-cols-12">
                    {/* COLUMNA IZQUIERDA: Galería e Imagen (50%) */}
                    <div className="md:col-span-6 bg-slate-50/50 p-6 md:p-10 flex flex-col justify-center relative min-h-[400px]">
                        <div className="relative group">
                            <ImageCarousel
                                images={carouselImages}
                                fallbackUrl={product.image_url}
                                alt={product.name}
                                className="h-[350px] md:h-[450px]"
                            />

                            {/* Badges Flotantes sobre imagen */}
                            <div className="absolute top-4 left-4 flex flex-col gap-2 z-20">
                                {product.is_offer && (
                                    <div className="bg-red-600 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-xl flex items-center gap-1 uppercase tracking-wider animate-in fade-in zoom-in duration-500">
                                        <Zap className="h-3 w-3 fill-current" />
                                        Oferta Activa
                                    </div>
                                )}
                                {product.stock !== undefined && product.stock <= 5 && product.stock > 0 && (
                                    <div className="bg-amber-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-xl flex items-center gap-1 uppercase tracking-wider">
                                        Últimas {product.stock} unidades
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* COLUMNA DERECHA: Información y Venta (50%) */}
                    <div className="md:col-span-6 p-8 md:p-12 flex flex-col">
                        <div className="flex-grow space-y-6">
                            {/* Cabecera */}
                            <div>
                                <div className="flex items-center gap-2 mb-3">
                                    <Badge variant="outline" className="text-[10px] uppercase font-black tracking-widest text-primary border-primary/20 bg-primary/5 px-2.5 py-1">
                                        Biosäni Original
                                    </Badge>
                                    {product.imageId && (
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            SKU: {product.imageId}
                                        </span>
                                    )}
                                </div>
                                <DialogTitle className="text-3xl md:text-4xl font-black text-slate-900 leading-[1.1] tracking-tight">
                                    {product.name}
                                </DialogTitle>
                            </div>

                            {/* Precios de Alto Impacto */}
                            <div className="flex items-center gap-4 py-4 border-y border-slate-100">
                                {product.is_offer && product.offer_price ? (
                                    <div className="flex flex-col">
                                        <div className="flex items-center gap-3">
                                            <span className="text-4xl font-black text-red-600 tracking-tighter">
                                                ${offerPriceWithIva!.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                                            </span>
                                            <span className="text-lg text-slate-400 line-through font-bold">
                                                ${priceWithIva.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                                            </span>
                                        </div>
                                        <div className="flex flex-col mt-1">
                                            <div className="text-xs font-black text-emerald-600 uppercase tracking-widest flex items-center gap-1">
                                                <span>¡Ahorra ${(savings).toLocaleString('en-US', { minimumFractionDigits: 2 })} hoy mismo!</span>
                                            </div>
                                            {product.has_iva && <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 italic">IVA incluido (16%)</span>}
                                        </div>
                                    </div>
                                ) : (
                                    <div className="flex flex-col">
                                        <span className="text-4xl font-black text-slate-900 tracking-tighter">
                                            ${priceWithIva.toLocaleString("en-US", { minimumFractionDigits: 2 })}
                                        </span>
                                        {product.has_iva && <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 italic">IVA incluido (16%)</span>}
                                    </div>
                                )}
                            </div>

                            {/* Descripción Breve */}
                            <DialogDescription className="text-slate-500 text-base font-medium leading-relaxed">
                                {product.description || "Insumo médico de alta precisión diseñado para optimizar los procesos en clínica y consultorio con estándares internacionales."}
                            </DialogDescription>

                            {/* Trust Features / Badges de decisión */}
                            <div className="grid grid-cols-3 gap-4 py-2">
                                <div className="flex flex-col items-center text-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                    <Truck className="h-5 w-5 text-primary" />
                                    <span className="text-[9px] font-black uppercase text-slate-500">Envío Seguro</span>
                                </div>
                                <div className="flex flex-col items-center text-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                    <ShieldCheck className="h-5 w-5 text-emerald-500" />
                                    <span className="text-[9px] font-black uppercase text-slate-500">Calidad Pro</span>
                                </div>
                                <div className="flex flex-col items-center text-center gap-2 p-3 bg-slate-50 rounded-2xl border border-slate-100">
                                    <Headphones className="h-5 w-5 text-amber-500" />
                                    <span className="text-[9px] font-black uppercase text-slate-500">Soporte Médico</span>
                                </div>
                            </div>
                        </div>

                        {/* Footer de Acciones (Botones de Venta) */}
                        <div className="mt-10 space-y-4">
                            <Button
                                onClick={handleAdd}
                                className="w-full h-16 text-lg font-black rounded-2xl shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all hover:scale-[1.02] active:scale-95 uppercase tracking-widest"
                                disabled={product.stock !== undefined && product.stock <= 0}
                            >
                                <ShoppingCart className="mr-3 h-6 w-6" />
                                {product.stock === 0 ? "Agotado temporalmente" : "Agregar al Carrito"}
                            </Button>

                            <Button
                                variant="ghost"
                                className="w-full text-slate-400 hover:text-primary font-bold transition-all text-xs uppercase tracking-widest"
                                asChild
                            >
                                <Link href={`/product/${product.id}`} onClick={onClose}>
                                    <ExternalLink className="mr-2 h-4 w-4" />
                                    Ver Especificaciones Completas
                                </Link>
                            </Button>
                        </div>
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}
