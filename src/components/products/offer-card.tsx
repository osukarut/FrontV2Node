'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { PlusCircle, Eye, Zap, TrendingDown } from 'lucide-react';
import { useCart } from '@/context/cart-context';
import { toast } from 'sonner';
import { type Product } from '@/components/products/product-grid';
import { SmartProductImage } from '@/components/ui/image-uploader';
import { WishlistButton } from '@/components/products/wishlist-button';

interface OfferCardProps {
    product: Product;
    onQuickView?: (product: Product) => void;
}

export function OfferCard({ product, onQuickView }: OfferCardProps) {
    const { addToCart } = useCart();

    const handleAddToCart = (e: React.MouseEvent) => {
        e.stopPropagation();
        addToCart(product as any);
        toast.success("¡Oferta Aprovechada!", {
            description: product.name,
            icon: <Zap className="h-4 w-4 text-amber-500" />
        });
    };

    const priceWithIva = product.has_iva ? product.price * 1.16 : product.price;
    const offerPriceWithIva = (product.is_offer && product.offer_price)
        ? (product.has_iva ? product.offer_price * 1.16 : product.offer_price)
        : (product.has_iva ? product.price * 1.16 : product.price);

    const savings = priceWithIva - offerPriceWithIva;
    const savingsPercent = Math.round((savings / priceWithIva) * 100);

    return (
        <div className="group relative bg-white rounded-[2rem] border border-orange-100 overflow-hidden hover:shadow-[0_20px_50px_rgba(255,100,0,0.15)] hover:border-orange-300 transition-all duration-500 flex flex-col h-full transform hover:-translate-y-2">
            {/* Decoración de Gota de Luz de Fondo */}
            <div className="absolute -top-10 -right-10 w-32 h-32 bg-orange-100/50 blur-3xl rounded-full" />

            {/* Imagen con bordes suavizados */}
            <div className="p-2">
                <div className="aspect-square relative overflow-hidden bg-slate-50 rounded-[1.5rem]">
                    <Link href={`/product/${product.id}`} prefetch={false} className="block w-full h-full">
                        <SmartProductImage
                            imageUrl={product.image_url}
                            alt={product.name}
                            className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-110"
                        />
                    </Link>

                    {/* Badges de Magnífica Gen */}
                    <div className="absolute top-3 left-3 flex flex-col gap-2 z-10">
                        <span className="bg-gradient-to-r from-red-600 via-orange-600 to-amber-500 text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg uppercase tracking-tighter flex items-center gap-1 animate-pulse">
                            <Zap className="h-3 w-3 fill-current" />
                            Venta Relámpago
                        </span>
                        <span className="bg-white/90 backdrop-blur-sm text-red-600 text-[10px] font-black px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1 border border-red-100">
                            <TrendingDown className="h-3 w-3" />
                            -{savingsPercent}% OFF
                        </span>
                    </div>

                    {/* Botón Flotante Wishlist Personalizado */}
                    <div className="absolute top-3 right-3 z-10">
                        <WishlistButton
                            productId={product.id.toString()}
                            productName={product.name}
                        />
                    </div>

                    {/* Overlay Premium con Blur */}
                    {onQuickView && (
                        <button
                            type="button"
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); onQuickView(product); }}
                            className="absolute inset-0 bg-orange-950/20 backdrop-blur-[2px] opacity-0 group-hover:opacity-100 transition-all duration-300 z-20 flex items-center justify-center"
                        >
                            <span className="bg-white text-orange-600 font-bold px-6 py-2.5 rounded-full shadow-2xl flex items-center gap-2 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                                <Eye className="h-4 w-4" />
                                Vista Rápida
                            </span>
                        </button>
                    )}
                </div>
            </div>

            {/* Info con Tipografía Editorial */}
            <div className="p-5 flex flex-col flex-grow">
                <div className="flex-grow">
                    <h3 className="text-sm font-black text-slate-800 leading-tight line-clamp-2 min-h-[3em]">
                        <Link href={`/product/${product.id}`} prefetch={false} className="hover:text-orange-600 transition-colors">
                            {product.name}
                        </Link>
                    </h3>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">Oferta Exclusiva</p>
                </div>

                {/* Precios de Alto Contraste */}
                <div className="mt-4 space-y-1">
                    <div className="flex items-center gap-2">
                        <span className="text-2xl font-black text-slate-900 tracking-tighter">
                            ${offerPriceWithIva.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                        <span className="text-xs text-slate-400 line-through font-bold">
                            ${priceWithIva.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                        </span>
                    </div>
                    {product.has_iva && <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest italic">IVA incluido (16%)</p>}
                    {/* Indicador de Ahorro Neto */}
                    <div className="text-[11px] font-bold text-emerald-600 flex items-center gap-1">
                        <span>¡Ahorras ${(savings).toLocaleString('en-US', { minimumFractionDigits: 2 })} hoy!</span>
                    </div>
                </div>
            </div>

            {/* Botón de Acción Magnífico */}
            <div className="px-5 pb-6">
                <Button
                    size="lg"
                    className="w-full h-12 rounded-2xl bg-slate-900 hover:bg-orange-600 text-white border-none shadow-lg shadow-slate-200 hover:shadow-orange-200 transition-all duration-300 font-black text-xs uppercase tracking-widest"
                    onClick={handleAddToCart}
                >
                    <PlusCircle className="mr-2 h-4 w-4" />
                    Lo quiero ahora
                </Button>
            </div>
        </div>
    );
}
