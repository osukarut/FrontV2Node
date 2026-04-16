"use client";

import { useEffect, useState, useMemo } from "react";
import { ProductGrid, type Product } from "@/components/products/product-grid";
import { QuickViewModal } from "@/components/shop/quick-view-modal";
import { Badge } from "@/components/ui/badge";
import { Loader2, Box, ChevronRight, LayoutGrid, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Button } from "@/components/ui/button";

export default function CategoryPageContent({
    layout = 'classic',
    initialCategory,
    initialProducts
}: {
    layout?: string,
    initialCategory?: any,
    initialProducts?: Product[]
}) {
    const { slug } = useParams();
    const [products, setProducts] = useState<Product[]>(initialProducts || []);
    const [category, setCategory] = useState<any>(initialCategory || null);
    const [loading, setLoading] = useState(!initialProducts);

    // Dynamic Quick View state
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [quickViewOpen, setQuickViewOpen] = useState(false);

    useEffect(() => {
        const fetchCategoryData = async () => {
            setLoading(true);
            try {
                // 1. Obtener la categoría por slug (Nuevo endpoint rápido)
                const catsRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/by-slug/${slug}`);
                if (!catsRes.ok) throw new Error("Cat no encontrada");
                const currentCat = await catsRes.json();

                if (currentCat) {
                    setCategory(currentCat);
                    // 2. Obtener productos
                    const prodRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/?category_id=${currentCat.category_id}&limit=100`);
                    const prodData = await prodRes.json();
                    const productsList = prodData.products || (Array.isArray(prodData) ? prodData : []);

                    // Formatear productos para que coincidan con la interfaz de Product
                    const formatted: Product[] = productsList.map((p: any) => ({
                        id: p.id.toString(),
                        name: p.name,
                        price: p.price,
                        image_url: p.image_url,
                        imageId: p.sku,
                        category: p.category_id?.toString(),
                        is_offer: p.is_offer,
                        offer_price: p.offer_price,
                        description: p.description,
                        stock: p.stock,
                        images: p.images || [],
                    }));
                    setProducts(formatted);
                }
            } catch (err) {
                console.error("Error fetching category", err);
            } finally {
                setLoading(false);
            }
        };

        if (slug && !initialProducts) fetchCategoryData();
    }, [slug, initialProducts]);

    const openQuickView = (product: Product) => {
        setQuickViewProduct(product);
        setQuickViewOpen(true);
    };

    if (loading) return (
        <div className="flex flex-col h-[70vh] items-center justify-center text-primary">
            <Loader2 className="h-10 w-10 animate-spin mb-4" />
            <p className="text-slate-400 font-medium animate-pulse tracking-widest text-xs uppercase">Sincronizando productos...</p>
        </div>
    );

    if (!category) return (
        <div className="flex flex-col h-[70vh] items-center justify-center text-center px-4">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
                <Box className="h-10 w-10 text-slate-300" />
            </div>
            <h2 className="text-2xl font-bold text-slate-800">Categoría no encontrada</h2>
            <p className="text-slate-500 mt-2 max-w-md">Lo sentimos, no pudimos localizar la sección que buscas.</p>
            <Button variant="default" className="mt-8 rounded-xl px-8" asChild>
                <Link href="/shop">Explorar Catálogo</Link>
            </Button>
        </div>
    );

    return (
        <div className={layout === 'modern' ? "min-h-screen bg-white" : "min-h-screen bg-slate-50/30"}>
            <header className={layout === 'modern' ? "bg-white pt-16 pb-12" : "bg-white border-b border-slate-100 relative overflow-hidden"}>
                <div className="container mx-auto px-4 relative z-10">
                    <nav className="flex items-center gap-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-6">
                        <Link href="/" className="hover:text-primary transition-colors">Biosäni</Link>
                        <ChevronRight className="h-3 w-3" />
                        <span className="text-primary">{category.name}</span>
                    </nav>

                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                        <div className="max-w-3xl">
                            <h1 className={layout === 'modern'
                                ? "text-6xl md:text-8xl font-black text-slate-900 leading-tight tracking-tighter uppercase italic"
                                : "text-4xl md:text-5xl lg:text-6xl font-black text-slate-900 leading-tight tracking-tighter"}>
                                {category.name}
                            </h1>
                            <p className="text-base md:text-lg text-slate-500 mt-4 font-medium leading-relaxed">
                                {category.description || "Soluciones integrales de alta tecnología."}
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            <main className="container mx-auto px-4 py-12">
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                    <ProductGrid
                        products={products}
                        onQuickView={openQuickView}
                    />
                </div>
            </main>

            <QuickViewModal
                product={quickViewProduct}
                open={quickViewOpen}
                onClose={() => { setQuickViewOpen(false); setQuickViewProduct(null); }}
            />
        </div>
    );
}
