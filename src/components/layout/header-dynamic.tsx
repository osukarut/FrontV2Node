'use client';

import React, { useMemo } from 'react';
import { useConfigStore } from '@/store/config-store';
import { Header } from './header';
import { HeaderModern } from './header-modern';
import { HeaderAthena } from './header-athena';
import { HeaderVektor } from './header-vektor';

export function HeaderDynamic() {
    const { theme } = useConfigStore();

    const layout = useMemo(() => {
        if (!theme?.layout_config) return 'classic';
        try {
            const config = JSON.parse(theme.layout_config);
            return config.header || 'classic';
        } catch (e) {
            return 'classic';
        }
    }, [theme]);

    if (layout === 'athena') {
        return <HeaderAthena />;
    }

    if (layout === 'vektor') {
        return <HeaderVektor />;
    }

    if (layout === 'modern' || layout === 'zen') {
        return <HeaderModern />;
    }

    return <Header />;
}
