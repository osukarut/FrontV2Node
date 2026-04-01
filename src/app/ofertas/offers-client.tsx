"use client";

import { useState } from "react";
import Link from "next/link";
import { Tag, Sparkles, Loader2 } from "lucide-react";
import { OfferCard } from "@/components/products/offer-card";
import { QuickViewModal } from "@/components/shop/quick-view-modal";
import { type Product } from "@/components/products/product-grid";

export default function OffersClient({ initialProducts }: { initialProducts: Product[] }) {
    const [products] = useState<Product[]>(initialProducts);
    const [loading] = useState(false);

    // Dynamic Quick View state
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [quickViewOpen, setQuickViewOpen] = useState(false);

    const handleQuickView = (product: Product) => {
        setQuickViewProduct(product);
        setQuickViewOpen(true);
    };

    return (
        <div className="min-h-screen bg-slate-50/30">
            {/* Header / Hero */}
            <header className="bg-gradient-to-br from-red-600 via-orange-600 to-amber-500 py-16 md:py-24 text-white text-center relative overflow-hidden">
                <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_20%_30%,_rgba(255,255,255,1),_transparent),_radial-gradient(circle_at_80%_70%,_rgba(255,255,255,1),_transparent)] pointer-events-none" />
                <div className="absolute top-0 left-0 w-full h-full opacity-20 animate-pulse pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle, #fff 1px, transparent 1px)', backgroundSize: '30px 30px' }} />

                <div className="container mx-auto px-4 relative z-10">
                    <div className="inline-flex items-center gap-2 mb-6 bg-white/10 backdrop-blur-sm border border-white/20 px-5 py-2 rounded-full text-xs font-black tracking-[0.3em] uppercase animate-in slide-in-from-top duration-700">
                        <Sparkles className="h-4 w-4 fill-amber-300 text-amber-300" />
                        OFERTAS EXCLUSIVAS BIOSÄNI
                    </div>
                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-black mb-6 tracking-tighter uppercase italic leading-none drop-shadow-2xl">
                        OUTLET <span className="text-amber-300 decoration-blue-400/50 underline-offset-8">2026</span>
                    </h1>
                    <p className="text-lg md:text-2xl text-white/90 max-w-3xl mx-auto font-bold leading-tight drop-shadow-lg">
                        Equipamiento Premium, Precios Imbatibles. <br className="hidden md:block" />
                        Oportunidades de liquidación por tiempo limitado.
                    </p>
                </div>
            </header>

            <main className="container mx-auto px-4 py-16 md:py-24">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16 pb-8 border-b-2 border-slate-100">
                    <div className="flex items-center gap-4">
                        <div className="w-14 h-14 bg-red-600 rounded-3xl flex items-center justify-center shadow-2xl shadow-red-200">
                            <Tag className="h-7 w-7 text-white" />
                        </div>
                        <div>
                            <h2 className="text-3xl font-black text-slate-900 tracking-tight uppercase leading-none">Ahorro Sin Límite</h2>
                            <p className="text-slate-400 text-sm font-bold mt-2 uppercase tracking-widest">Insumos y Equipo Seleccionado</p>
                        </div>
                    </div>
                    <div className="bg-white border border-slate-100 px-6 py-3 rounded-2xl shadow-sm text-sm font-black text-slate-400 flex items-center gap-2">
                        <Loader2 className={`h-4 w-4 ${loading ? 'animate-spin' : 'hidden'}`} />
                        {products.length} PRODUCTOS DESTACADOS
                    </div>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
                        {[1, 2, 3, 4].map(i => (
                            <div key={i} className="bg-slate-50 border border-slate-100 h-96 rounded-[2rem] animate-pulse" />
                        ))}
                    </div>
                ) : products.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-12 animate-in fade-in slide-in-from-bottom-8 duration-1000">
                        {products.map((p: Product) => (
                            <OfferCard
                                key={p.id}
                                product={p}
                                onQuickView={handleQuickView}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-40 bg-white rounded-[4rem] border-2 border-dashed border-slate-100 shadow-sm overflow-hidden relative">
                        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-64 bg-slate-50/50 blur-3xl -z-10" />
                        <div className="inline-flex p-10 bg-slate-50 rounded-full mb-8 text-slate-200 ring-8 ring-slate-50/50">
                            <Sparkles className="h-16 w-16" />
                        </div>
                        <h3 className="text-4xl font-black text-slate-900 tracking-tighter mb-4">¡Tuvimos éxito total!</h3>
                        <p className="text-slate-400 text-xl font-medium max-w-lg mx-auto leading-relaxed">
                            Todas nuestras promociones activas se han agotado. Estamos preparando la siguiente ola de ofertas para ti.
                        </p>
                        <Link href="/shop" className="mt-12 inline-block bg-slate-900 text-white rounded-2xl px-12 py-5 font-black uppercase text-sm tracking-widest hover:scale-105 hover:bg-red-600 transition-all shadow-xl shadow-slate-200">
                            Volver al catálogo principal
                        </Link>
                    </div>
                )}
            </main>

            <QuickViewModal
                product={quickViewProduct}
                open={quickViewOpen}
                onClose={() => { setQuickViewOpen(false); setQuickViewProduct(null); }}
            />
        </div>
    );
}
