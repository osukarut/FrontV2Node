'use client';

import React, { useMemo } from 'react';
import { useConfigStore } from '@/store/config-store';
import { NosotrosContent } from './nosotros-content';

export function NosotrosDynamic() {
    const { theme } = useConfigStore();

    const layout = useMemo(() => {
        if (!theme || !theme.layout_config) return 'classic';
        try {
            const config = typeof theme.layout_config === 'string'
                ? JSON.parse(theme.layout_config)
                : theme.layout_config;
            return config.about || config.home || 'classic'; // Fallback a home si no tiene about específico
        } catch (e) {
            return 'classic';
        }
    }, [theme]);

    return <NosotrosContent layout={layout} />;
}
