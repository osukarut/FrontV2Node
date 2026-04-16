'use client';

import React from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { ShieldCheck, Truck, ArrowLeft, Star, MessageSquare, Info, Zap, Sparkles } from 'lucide-react';
import { AddToCartButton } from '@/app/product/[id]/add-to-cart-button';
import { ImageGallery } from '@/components/shop/image-carousel';
import { WishlistButton } from '@/components/products/wishlist-button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";

export function ProductDetailClassic({ product, savings, hasOffer, RelatedSidebar, params }: any) {
    return (
        <div className="bg-slate-50/30 min-h-screen">
            <div className="container mx-auto px-4 py-8 md:py-12 max-w-7xl">
                {/* Back Link */}
                <div className="mb-6">
                    <Button asChild variant="ghost" className="text-slate-500 hover:text-primary pl-0 font-bold uppercase tracking-widest text-[9px]">
                        <Link href="/shop" className="flex items-center">
                            <ArrowLeft className="h-3.5 w-3.5 mr-1.5" />
                            Explorar Catálogo
                        </Link>
                    </Button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
                    <div className="lg:col-span-9 space-y-8">
                        <div className="bg-white rounded-[2.5rem] shadow-xl shadow-slate-200/40 border border-slate-100 p-6 md:p-10 overflow-hidden relative">
                            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
                                <div className="md:col-span-5 flex justify-center w-full">
                                    <div className="w-full relative">
                                        <ImageGallery images={product.images} fallbackUrl={product.image_url} alt={product.name} />
                                        {hasOffer && (
                                            <div className="absolute top-3 left-3 z-20">
                                                <Badge className="bg-red-600 text-white font-black uppercase tracking-widest text-[10px] px-3 py-1.5 rounded-full shadow-lg ring-2 ring-white">
                                                    <Zap className="h-3 w-3 mr-1 fill-white" />
                                                    Oferta
                                                </Badge>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className="md:col-span-7 flex flex-col pt-2">
                                    <div className="flex flex-wrap items-center gap-2 mb-4">
                                        <Badge variant="outline" className="text-[9px] uppercase font-black tracking-widest text-primary border-primary/20 bg-primary/5 px-2.5 py-1 rounded-lg">
                                            Médico Pro
                                        </Badge>
                                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                                            SKU: {product.sku}
                                        </span>
                                    </div>

                                    <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-900 mb-4 tracking-tighter leading-tight uppercase italic break-words">
                                        {product.name}
                                    </h1>

                                    <div className="flex items-center gap-4 mb-6 pb-6 border-b border-slate-100">
                                        {hasOffer ? (
                                            <div className="flex flex-col mb-2">
                                                <div className="flex items-baseline gap-3">
                                                    <span className="text-3xl md:text-4xl font-black text-red-600 tracking-tighter">
                                                        ${product.displayOfferPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </span>
                                                    <span className="text-lg text-slate-300 line-through font-bold">
                                                        ${product.displayPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                    </span>
                                                </div>
                                                {product.has_iva && <span className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1 italic">IVA incluido (16%)</span>}
                                            </div>
                                        ) : (
                                            <div className="flex flex-col mb-2">
                                                <p className="text-3xl md:text-4xl font-black text-slate-900 tracking-tighter">
                                                    ${product.displayPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                                </p>
                                                {product.has_iva && <span className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1 italic">IVA incluido (16%)</span>}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap gap-3 mb-8">
                                        {hasOffer && (
                                            <div className="text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-100 flex items-center gap-1.5">
                                                <Sparkles className="h-3.5 w-3.5 fill-emerald-100" />
                                                Ahorras ${savings.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                            </div>
                                        )}
                                        <div className={`inline-flex items-center px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm border ${product.stock > 0 ? 'bg-slate-50 text-slate-600 border-slate-100' : 'bg-red-50 text-red-700 border-red-100'}`}>
                                            <div className={`w-2 h-2 rounded-full mr-2 ${product.stock > 0 ? 'bg-emerald-500' : 'bg-red-500 animate-pulse'}`}></div>
                                            {product.stock > 0 ? `${product.stock} en stock` : 'Agotado'}
                                        </div>
                                    </div>

                                    <div className="mb-8 max-w-md">
                                        <div className="flex items-center gap-3">
                                            <div className="flex-1">
                                                <AddToCartButton product={product} />
                                            </div>
                                            <WishlistButton
                                                productId={product.id.toString()}
                                                productName={product.name}
                                                variant="detail"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-4 bg-slate-50/50 p-4 rounded-3xl border border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-100 flex-shrink-0">
                                                <ShieldCheck className="h-4 w-4 text-primary" />
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="font-black text-slate-800 text-[9px] uppercase tracking-widest leading-none mb-1">Garantía</h4>
                                                <p className="text-[9px] text-slate-500 font-bold truncate">Calidad Certificada</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="bg-white p-2.5 rounded-xl shadow-sm border border-slate-100 flex-shrink-0">
                                                <Truck className="h-4 w-4 text-primary" />
                                            </div>
                                            <div className="min-w-0">
                                                <h4 className="font-black text-slate-800 text-[9px] uppercase tracking-widest leading-none mb-1">Envío</h4>
                                                <p className="text-[9px] text-slate-500 font-bold truncate">Manejo Seguro</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white rounded-[2.5rem] shadow-lg shadow-slate-200/20 border border-slate-100 overflow-hidden">
                            <Tabs defaultValue="description" className="w-full">
                                <TabsList className="w-full h-16 bg-slate-50/50 border-b border-slate-100 rounded-none p-0 flex">
                                    <TabsTrigger value="description" className="flex-1 h-full font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary transition-all rounded-none gap-2">
                                        <Info className="h-3.5 w-3.5" /> Descripción
                                    </TabsTrigger>
                                    <TabsTrigger value="reviews" className="flex-1 h-full font-black text-[10px] uppercase tracking-widest data-[state=active]:bg-white data-[state=active]:text-primary transition-all rounded-none gap-2">
                                        <MessageSquare className="h-3.5 w-3.5" /> Reseñas
                                        <Badge variant="outline" className="text-[8px] bg-slate-100 font-black ml-1">Próximamente</Badge>
                                    </TabsTrigger>
                                </TabsList>
                                <div className="p-6 md:p-10">
                                    <TabsContent value="description" className="mt-0 outline-none">
                                        <div className="prose prose-slate max-w-none">
                                            <h3 className="text-xl font-black text-slate-900 mb-4 uppercase tracking-tighter italic">Detalles Técnicos</h3>
                                            <p className="text-slate-600 leading-relaxed text-base font-medium">
                                                {product.description || "Insumo médico con certificación de calidad internacional."}
                                            </p>
                                            {product.stock <= 0 && (
                                                <div className="mt-8 p-6 bg-red-50 border-l-4 border-red-500 rounded-r-2xl">
                                                    <p className="text-red-700 font-bold italic flex items-center gap-2">
                                                        <Sparkles className="h-5 w-5 animate-bounce" />
                                                        ¡Vuelve pronto o mantente al pendiente! Estamos trabajando para surtir más unidades de este producto próximamente.
                                                    </p>
                                                </div>
                                            )}
                                        </div>
                                    </TabsContent>

                                    <TabsContent value="reviews" className="mt-0 outline-none animate-in fade-in duration-500">
                                        <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                                            {/* Sumario de Calificaciones */}
                                            <div className="md:col-span-4 space-y-6">
                                                <h4 className="text-xl font-black text-slate-900 uppercase italic flex items-center gap-2">
                                                    <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
                                                    Calificaciones
                                                </h4>

                                                <div className="flex items-center gap-5 bg-slate-50 p-6 rounded-[2rem] border border-slate-100 shadow-inner">
                                                    <div className="text-5xl font-black text-slate-900 tracking-tighter">0.0</div>
                                                    <div>
                                                        <div className="flex text-amber-200 gap-0.5">
                                                            <Star className="h-4 w-4 fill-current" />
                                                            <Star className="h-4 w-4 fill-current" />
                                                            <Star className="h-4 w-4 fill-current" />
                                                            <Star className="h-4 w-4 fill-current" />
                                                            <Star className="h-4 w-4 fill-current" />
                                                        </div>
                                                        <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1.5 flex items-center gap-2">
                                                            Total: 0 opiniones
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="space-y-3 mt-8">
                                                    {[5, 4, 3, 2, 1].map((star) => (
                                                        <div key={star} className="flex items-center gap-4">
                                                            <div className="flex items-center gap-1 w-12 shrink-0">
                                                                <span className="text-[10px] font-black text-slate-900">{star}</span>
                                                                <Star className="h-2.5 w-2.5 fill-slate-300 text-slate-300" />
                                                            </div>
                                                            <div className="flex-1 h-3 bg-slate-100 rounded-full overflow-hidden">
                                                                <div className="h-full bg-amber-400/20 w-0 transition-all duration-1000" />
                                                            </div>
                                                            <span className="text-[10px] font-bold text-slate-300 w-8 text-right">0%</span>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {/* Mensaje Informativo */}
                                            <div className="md:col-span-8 flex flex-col items-center justify-center bg-slate-50/30 rounded-[3rem] border border-dashed border-slate-200 p-10 mt-6 md:mt-0">
                                                <div className="w-20 h-20 bg-white shadow-xl shadow-blue-500/10 rounded-[2.5rem] flex items-center justify-center mb-6">
                                                    <MessageSquare className="h-10 w-10 text-blue-500" />
                                                </div>
                                                <h3 className="text-xl font-black text-slate-900 uppercase italic mb-3 text-center tracking-tight">Experiencia Biosäni</h3>
                                                <p className="text-slate-500 text-sm font-medium text-center max-w-sm mb-8 leading-relaxed">
                                                    Estamos activando el módulo de reseñas verificadas. Muy pronto podrás compartir tu opinión técnica sobre este producto y ayudar a la comunidad médica.
                                                </p>
                                                <div className="px-6 py-3 bg-slate-900 rounded-full flex items-center gap-3 shadow-lg shadow-slate-900/20 ring-4 ring-slate-100">
                                                    <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                                                    <span className="text-white font-black text-[9px] uppercase tracking-[0.2em]">Activación en curso</span>
                                                </div>
                                            </div>
                                        </div>
                                    </TabsContent>
                                </div>
                            </Tabs>
                        </div>
                    </div>

                    <aside className="lg:col-span-3">
                        <RelatedSidebar categoryId={product.category_id} currentProductId={product.id} />
                    </aside>
                </div>
            </div>
        </div>
    );
}
