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

export function ProductDetailModern({ product, savings, hasOffer }: any) {
    return (
        <div className="bg-white min-h-screen">
            <div className="container mx-auto px-4 py-12 max-w-6xl">
                {/* Header Estilo Zen */}
                <div className="flex items-center justify-between mb-12">
                    <Button asChild variant="ghost" className="hover:bg-slate-50 rounded-full px-4 text-slate-400 font-bold uppercase tracking-[0.2em] text-[10px]">
                        <Link href="/shop" className="flex items-center">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Collection
                        </Link>
                    </Button>
                    <div className="flex gap-2">
                        <Badge className="bg-slate-900 text-white font-black text-[9px] px-3 py-1 rounded-full uppercase tracking-widest">
                            New Gen
                        </Badge>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                    {/* Galería Minimalista */}
                    <div className="relative group">
                        <div className="absolute inset-0 bg-primary/5 rounded-[4rem] -rotate-2 group-hover:rotate-0 transition-transform duration-700" />
                        <div className="relative bg-white rounded-[3.5rem] border border-slate-100 p-8 shadow-2xl shadow-slate-200/50">
                            <ImageGallery images={product.images} fallbackUrl={product.image_url} alt={product.name} />
                            {hasOffer && (
                                <div className="absolute top-6 left-6 z-20">
                                    <div className="bg-slate-900 text-white font-black text-[10px] px-4 py-2 rounded-full shadow-2xl flex items-center gap-2">
                                        <Zap className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                        LIMITLESS OFFER
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Información Estilo Zen */}
                    <div className="space-y-8">
                        <div className="space-y-4">
                            <span className="text-primary font-black uppercase text-xs tracking-[0.3em]">Ref: {product.sku}</span>
                            <h1 className="text-5xl md:text-6xl font-black text-slate-900 tracking-tighter leading-none italic uppercase">
                                {product.name}
                            </h1>
                        </div>

                        <div className="flex items-center gap-6">
                            {hasOffer ? (
                                <div className="flex flex-col">
                                    <div className="flex items-baseline gap-4">
                                        <span className="text-5xl font-black text-primary tracking-tighter italic">
                                            ${product.displayOfferPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                        </span>
                                        <span className="text-xl text-slate-300 line-through font-bold">
                                            ${product.displayPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                        </span>
                                    </div>
                                    {product.has_iva && <span className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1 italic">IVA incluido (16%)</span>}
                                </div>
                            ) : (
                                <div className="flex flex-col">
                                    <span className="text-5xl font-black text-slate-900 tracking-tighter italic">
                                        ${product.displayPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                                    </span>
                                    {product.has_iva && <span className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1 italic">IVA incluido (16%)</span>}
                                </div>
                            )}
                        </div>

                        <p className="text-slate-500 font-medium text-lg leading-relaxed max-w-md">
                            {product.description || "Explora la excelencia en cada detalle. Un producto diseñado para transformar tu práctica profesional."}
                        </p>

                        <div className="flex items-center gap-4 pt-4">
                            <AddToCartButton product={product} />
                            <WishlistButton
                                productId={product.id.toString()}
                                productName={product.name}
                                variant="detail"
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-6 pt-8 border-t border-slate-100">
                            <div className="text-center">
                                <h5 className="font-black text-[10px] uppercase text-slate-400 mb-2">Envío</h5>
                                <div className="bg-slate-50 p-3 rounded-2xl flex justify-center"><Truck className="h-5 w-5 text-primary" /></div>
                            </div>
                            <div className="text-center">
                                <h5 className="font-black text-[10px] uppercase text-slate-400 mb-2">Garantía</h5>
                                <div className="bg-slate-50 p-3 rounded-2xl flex justify-center"><ShieldCheck className="h-5 w-5 text-primary" /></div>
                            </div>
                            <div className="text-center">
                                <h5 className="font-black text-[10px] uppercase text-slate-400 mb-2">Stock</h5>
                                <div className="bg-slate-50 p-3 rounded-2xl text-xs font-black text-primary">{product.stock}</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
