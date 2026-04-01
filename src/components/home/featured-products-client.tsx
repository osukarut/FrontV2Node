"use client";

import { useState } from 'react';
import { ProductGrid, type Product } from '@/components/products/product-grid';
import { QuickViewModal } from '@/components/shop/quick-view-modal';

interface FeaturedProductsClientProps {
    products: Product[];
    viewType?: 'grid' | 'list' | 'carousel';
}

export function FeaturedProductsClient({ products, viewType = 'grid' }: FeaturedProductsClientProps) {
    const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
    const [quickViewOpen, setQuickViewOpen] = useState(false);

    const handleQuickView = (product: Product) => {
        setQuickViewProduct(product);
        setQuickViewOpen(true);
    };

    return (
        <>
            <ProductGrid products={products} onQuickView={handleQuickView} viewType={viewType} />

            <QuickViewModal
                product={quickViewProduct}
                open={quickViewOpen}
                onClose={() => {
                    setQuickViewOpen(false);
                    setQuickViewProduct(null);
                }}
            />
        </>
    );
}
