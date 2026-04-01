'use client';

import React, { useMemo } from 'react';
import { useConfigStore } from '@/store/config-store';
import { LegalContent } from './legal-content';

interface LegalDynamicProps {
    title: string;
    lastUpdated: string;
    children: React.ReactNode;
    iconName?: string;
}

export function LegalDynamic({ title, lastUpdated, children, iconName }: LegalDynamicProps) {
    const { theme } = useConfigStore();

    const layout = useMemo(() => {
        if (!theme || !theme.layout_config) return 'classic';
        try {
            const config = typeof theme.layout_config === 'string'
                ? JSON.parse(theme.layout_config)
                : theme.layout_config;
            return config.legal || config.home || 'classic';
        } catch (e) {
            return 'classic';
        }
    }, [theme]);

    return (
        <LegalContent
            title={title}
            lastUpdated={lastUpdated}
            layout={layout}
            iconName={iconName}
        >
            {children}
        </LegalContent>
    );
}
