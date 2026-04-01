'use client';

import React, { useMemo } from 'react';
import { useConfigStore } from '@/store/config-store';
import CategoryPageContent from './category-page-content';

export function CategoryDynamic({ category, initialProducts }: { category: any, initialProducts: any[] }) {
    const { theme } = useConfigStore();

    const layout = useMemo(() => {
        if (!theme?.layout_config) return 'classic';
        try {
            const config = JSON.parse(theme.layout_config);
            return config.category || 'classic';
        } catch (e) {
            return 'classic';
        }
    }, [theme]);

    return <CategoryPageContent layout={layout} initialCategory={category} initialProducts={initialProducts} />;
}
