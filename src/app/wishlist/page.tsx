"use client";

import { useEffect, useState } from 'react';
import { useWishlistStore } from '@/store/wishlist-store';
import { ProductGrid, type Product } from '@/components/products/product-grid';
import { QuickViewModal } from '@/components/shop/quick-view-modal';
import { Heart, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function WishlistPage() {
    const { items } = useWishlistStore();
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [quickViewOpen, setQuickViewOpen] = useState(false);

    useEffect(() => {
        const fetchWishlistProducts = async () => {
            if (items.length === 0) {
                setProducts([]);
                setLoading(false);
                return;
            }

            setLoading(true);
            try {
                // En un caso real, el backend tendría un endpoint como /inventory/batch?ids=...
                // Aquí pediremos todos y filtraremos (o podríamos pedir 1 por 1 si son pocos)
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/?limit=1000`);
                if (res.ok) {
                    const data = await res.json();
                    const allProducts: any[] = data.products || (Array.isArray(data) ? data : []);
                    const wishlistIds = new Set(items.map(i => i.productId));

                    const filtered = allProducts
                        .filter(p => wishlistIds.has(p.id.toString()))
                        .map(item => ({
                            id: item.id.toString(),
                            name: item.name,
                            price: item.price,
                            image_url: item.image_url,
                            imageId: item.sku,
                            category: item.category_id?.toString(),
                            is_offer: item.is_offer,
                            offer_price: item.offer_price,
                            description: item.description,
                            stock: item.stock,
                            images: item.images || []
                        }));

                    setProducts(filtered);
                }
            } catch (err) {
                console.error("Error fetching wishlist", err);
            } finally {
                setLoading(false);
            }
        };

        fetchWishlistProducts();
    }, [items]);

    const handleQuickView = (product: Product) => {
        setQuickViewProduct(product);
        setQuickViewOpen(true);
    };

    return (
        <div className="bg-slate-50 min-h-screen py-10">
            <div className="container mx-auto px-4">

                <div className="mb-6 flex items-center justify-between">
                    <h1 className="text-3xl font-bold flex items-center gap-3 text-slate-900">
                        <Heart className="h-8 w-8 text-pink-500 fill-pink-500" />
                        Mi Wishlist
                    </h1>
                    <Button asChild variant="outline" className="hidden sm:inline-flex">
                        <Link href="/shop">
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Volver a comprar
                        </Link>
                    </Button>
                </div>

                {loading ? (
                    <div className="flex flex-col items-center justify-center p-20 text-slate-400">
                        <Loader2 className="h-10 w-10 animate-spin mb-4" />
                        <p>Cargando tus favoritos...</p>
                    </div>
                ) : products.length > 0 ? (
                    <>
                        <ProductGrid products={products} onQuickView={handleQuickView} />
                        <QuickViewModal
                            product={quickViewProduct}
                            open={quickViewOpen}
                            onClose={() => { setQuickViewOpen(false); setQuickViewProduct(null); }}
                        />
                    </>
                ) : (
                    <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-16 flex flex-col items-center text-center">
                        <div className="h-24 w-24 bg-pink-50 rounded-full flex items-center justify-center mb-6">
                            <Heart className="h-12 w-12 text-pink-300" />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">Aún no tienes favoritos</h2>
                        <p className="text-slate-500 max-w-md mb-8">
                            Explora nuestro catálogo y presiona el ícono del corazón en los productos que más te gusten para guardarlos aquí.
                        </p>
                        <Button asChild size="lg" className="bg-primary shadow-lg">
                            <Link href="/shop">Explorar Catálogo</Link>
                        </Button>
                    </div>
                )}

            </div>
        </div>
    );
}
