'use client';

import React, { useMemo } from 'react';
import { useConfigStore } from '@/store/config-store';
import ShopPageContent from './shop-page-content';

export function ShopDynamic({ initialProducts, initialCategories }: { initialProducts: any[], initialCategories: any[] }) {
    const { theme } = useConfigStore();

    const layout = useMemo(() => {
        if (!theme?.layout_config) return 'classic';
        try {
            const config = JSON.parse(theme.layout_config);
            return config.shop || 'classic';
        } catch (e) {
            return 'classic';
        }
    }, [theme]);

    return (
        <React.Suspense fallback={<div className="container mx-auto p-10 text-center">Cargando tienda...</div>}>
            <ShopPageContent layout={layout} initialProducts={initialProducts} initialCategories={initialCategories} />
        </React.Suspense>
    );
}
