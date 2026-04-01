'use client';

import React, { useMemo } from 'react';
import { useConfigStore } from '@/store/config-store';
import { ContactContent } from './contacto-content';

export function ContactoDynamic() {
    const { theme } = useConfigStore();

    const layout = useMemo(() => {
        if (!theme || !theme.layout_config) return 'classic';
        try {
            const config = typeof theme.layout_config === 'string'
                ? JSON.parse(theme.layout_config)
                : theme.layout_config;
            return config.contact || config.home || 'classic';
        } catch (e) {
            return 'classic';
        }
    }, [theme]);

    return <ContactContent layout={layout} />;
}
