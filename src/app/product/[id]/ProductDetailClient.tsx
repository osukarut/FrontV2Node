"use client";

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { ProductDetailDynamic } from '@/components/products/product-detail-dynamic';

export default function ProductDetailClient() {
    const params = useParams();
    const id = params?.id as string;
    const [product, setProduct] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        if (!id) return;
        
        async function loadProduct() {
            setLoading(true);
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/${id}`);
                if (!res.ok) throw new Error("Product not found");
                const data = await res.json();
                setProduct(data);
            } catch (err) {
                console.error(err);
                setError(true);
            } finally {
                setLoading(false);
            }
        }

        loadProduct();
    }, [id]);

    if (loading) return <div className="min-h-screen pt-20 flex justify-center items-center"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div></div>;

    if (error || !product) {
        return <div className="min-h-screen pt-20 text-center text-slate-500 font-medium">Producto no encontrado</div>;
    }

    return (
        <ProductDetailDynamic product={product} params={{ id }} />
    );
}
