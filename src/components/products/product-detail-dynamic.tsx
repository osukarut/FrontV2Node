'use client';

import React, { useMemo } from 'react';
import { useConfigStore } from '@/store/config-store';
import { ProductDetailClassic } from './product-detail-classic';
import { ProductDetailModern } from './product-detail-modern';
import { RelatedSidebar } from '@/app/product/[id]/related-sidebar';

export function ProductDetailDynamic({ product, params }: any) {
    const { theme } = useConfigStore();

    const layout = useMemo(() => {
        if (!theme?.layout_config) return 'classic';
        try {
            const config = JSON.parse(theme.layout_config);
            return config.product_detail || 'classic';
        } catch (e) {
            return 'classic';
        }
    }, [theme]);

    const priceWithIva = product.has_iva ? product.price * 1.16 : product.price;
    const offerPriceWithIva = (product.is_offer && product.offer_price)
        ? (product.has_iva ? product.offer_price * 1.16 : product.offer_price)
        : null;

    const hasOffer = !!offerPriceWithIva;
    const savings = hasOffer ? priceWithIva - offerPriceWithIva! : 0;

    const props = {
        product: {
            ...product,
            images: product.product_images || [],
            displayPrice: priceWithIva,
            displayOfferPrice: offerPriceWithIva
        },
        savings,
        hasOffer,
        RelatedSidebar,
        params
    };

    if (layout === 'modern' || layout === 'zen') {
        return <ProductDetailModern {...props} />;
    }

    return <ProductDetailClassic {...props} />;
}
