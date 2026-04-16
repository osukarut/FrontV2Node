'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SmartProductImage } from '@/components/ui/image-uploader';
import { Badge } from '@/components/ui/badge';
import { ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/context/cart-context';
import { toast } from 'sonner';

interface RelatedProduct {
    id: number;
    name: string;
    price: number;
    image_url: string;
    is_offer?: boolean;
    offer_price?: number;
    category_id?: number;
}

export function RelatedSidebar({ categoryId, currentProductId }: { categoryId?: number, currentProductId: string }) {
    const [products, setProducts] = useState<RelatedProduct[]>([]);
    const [loading, setLoading] = useState(true);
    const [isSameCategory, setIsSameCategory] = useState(true);
    const { addToCart } = useCart();

    useEffect(() => {
        const fetchRelated = async () => {
            try {
                // Primero intentamos por categoría
                let url = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/?limit=10`;
                if (categoryId) {
                    url += `&category_id=${categoryId}`;
                }

                const res = await fetch(url);
                if (res.ok) {
                    const data = await res.json();
                    const productsList = data.products || (Array.isArray(data) ? data : []);
                    let filtered = productsList.filter((p: any) => p.id.toString() !== currentProductId);

                    // Si no hay suficientes en la misma categoría, traemos generales
                    if (filtered.length < 2) {
                        setIsSameCategory(false);
                        const resFall = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/?limit=10`);
                        const dataFall = await resFall.json();
                        const productsFallList = dataFall.products || (Array.isArray(dataFall) ? dataFall : []);
                        filtered = [...filtered, ...productsFallList.filter((p: any) => p.id.toString() !== currentProductId)];
                    } else {
                        setIsSameCategory(true);
                    }

                    // Eliminar duplicados por ID y limitar a 4
                    const unique = Array.from(new Map(filtered.map((item: any) => [item.id, item])).values());
                    setProducts(unique.slice(0, 4) as RelatedProduct[]);
                }
            } catch (err) {
                console.error("Error fetching related products", err);
            } finally {
                setLoading(false);
            }
        };

        fetchRelated();
    }, [categoryId, currentProductId]);

    if (products.length === 0 && !loading) return null;

    return (
        <div className="bg-slate-50/50 rounded-3xl p-6 border border-slate-100 flex flex-col gap-6 sticky top-24">
            <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                <h3 className="font-black text-slate-800 uppercase tracking-tighter text-lg leading-none">
                    {isSameCategory ? "Más en esta categoría" : "Te podría interesar"}
                </h3>
            </div>

            <div className="space-y-6">
                {loading ? (
                    [1, 2, 3].map(i => (
                        <div key={i} className="flex gap-3 animate-pulse">
                            <div className="w-16 h-16 bg-slate-200 rounded-xl flex-shrink-0" />
                            <div className="flex-1 space-y-2">
                                <div className="h-3 bg-slate-200 rounded w-3/4" />
                                <div className="h-3 bg-slate-200 rounded w-1/2" />
                            </div>
                        </div>
                    ))
                ) : (
                    products.map(p => (
                        <div key={p.id} className="group relative flex gap-4 p-2 rounded-2xl hover:bg-white transition-all duration-300 hover:shadow-xl hover:shadow-slate-200/50 border border-transparent hover:border-slate-100">
                            <Link href={`/product/${p.id}`} className="w-20 h-20 bg-slate-100 rounded-xl overflow-hidden flex-shrink-0">
                                <SmartProductImage
                                    imageUrl={p.image_url}
                                    alt={p.name}
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform"
                                />
                            </Link>

                            <div className="flex flex-col justify-center flex-1 min-w-0">
                                <Link href={`/product/${p.id}`} className="font-bold text-slate-800 text-sm leading-snug line-clamp-2 hover:text-primary transition-colors">
                                    {p.name}
                                </Link>
                                <div className="mt-1 flex flex-col">
                                    {p.is_offer && p.offer_price ? (
                                        <div className="flex items-baseline gap-2">
                                            <span className="text-sm font-black text-red-600">${p.offer_price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                            <span className="text-[10px] text-slate-400 line-through">${p.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                        </div>
                                    ) : (
                                        <span className="text-sm font-black text-slate-900">${p.price.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                                    )}
                                </div>
                            </div>

                            {/* Botón rápido mini */}
                            <button
                                onClick={(e) => {
                                    e.preventDefault();
                                    addToCart(p as any);
                                    toast.success("Agregado al carrito", {
                                        description: p.name,
                                        icon: <ShoppingCart className="h-4 w-4 text-primary" />
                                    });
                                }}
                                className="absolute -right-2 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 group-hover:right-2 transition-all bg-primary text-white p-2 rounded-full shadow-lg shadow-primary/30"
                            >
                                <ShoppingCart className="h-3 w-3" />
                            </button>
                        </div>
                    ))
                )}
            </div>

            <Button asChild variant="outline" className="w-full rounded-xl text-xs font-black uppercase tracking-widest border-slate-200 text-slate-500 hover:text-primary hover:border-primary/20 hover:bg-primary/5 h-10 mt-2">
                <Link href="/shop">
                    Ver todo el catálogo
                </Link>
            </Button>
        </div>
    );
}
