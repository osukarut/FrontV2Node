"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { CategoryDynamic } from './category-dynamic';
import { Product } from '@/components/products/product-grid';

export default function CategoryClient() {
    const params = useParams();
    const slug = params?.slug as string;
    const [category, setCategory] = useState<any>(null);
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!slug) return;
        
        async function loadData() {
            setLoading(true);
            try {
                // Fetch Category
                const resCat = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/by-slug/${slug}`);
                if (!resCat.ok) throw new Error("Category not found");
                const catData = await resCat.json();
                setCategory(catData);

                // Fetch Products
                const resProd = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/?category_id=${catData.category_id}&limit=100`);
                if (resProd.ok) {
                    const data = await resProd.json();
                    const productsList = data.products || (Array.isArray(data) ? data : []);
                    setProducts(productsList.map((p: any) => ({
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
                    })));
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }

        loadData();
    }, [slug]);

    if (loading) return <div className="min-h-screen pt-20 flex justify-center items-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>;

    return <CategoryDynamic category={category} initialProducts={products} />;
}
