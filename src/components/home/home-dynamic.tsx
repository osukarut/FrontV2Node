'use client';

import React, { useMemo } from 'react';
import { useConfigStore } from '@/store/config-store';
import { HomeModern } from './home-modern';
import { HomeAthena } from './home-athena';
import { HomeVektor } from './home-vektor';
import { FeaturedProductsClient } from '@/components/home/featured-products-client';
import { HeaderCarousel } from '@/components/home/header-carousel';
import { CategoryGrid } from '@/components/home/category-grid';
import { FeaturesCarousel } from '@/components/home/features-carousel';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

export function HomeDynamic({ featuredProducts, carouselMedia, categories, config, homeFeatures }: any) {
    const { theme } = useConfigStore();

    const layout = useMemo(() => {
        if (!theme?.layout_config) return 'classic';
        try {
            const config = JSON.parse(theme.layout_config);
            return config.home || 'classic';
        } catch (e) {
            return 'classic';
        }
    }, [theme]);

    const props = { featuredProducts, carouselMedia, categories, config, homeFeatures };

    if (layout === 'athena') {
        return <HomeAthena {...props} />;
    }

    if (layout === 'vektor') {
        return <HomeVektor {...props} />;
    }

    if (layout === 'modern' || layout === 'zen') {
        return <HomeModern {...props} />;
    }

    // Default Home Classic
    return (
        <div className="flex flex-col w-full bg-white">
            <HeaderCarousel slides={carouselMedia} />

            <section className="relative py-16 overflow-hidden bg-slate-50/40">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-blue-50/20 blur-[120px] -z-10 rounded-full translate-x-1/2" />

                <div className="container mx-auto px-4">
                    <div className="flex flex-col items-center mb-10 text-center">
                        <div className="inline-block px-4 py-1.5 bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-[0.2em] rounded-full mb-4">
                            Catálogo Premium
                        </div>
                        <h2 className="font-headline text-4xl md:text-6xl font-black text-slate-900 tracking-tight leading-tight">
                            Excelencia en <span className="text-blue-600">Suministros</span>
                        </h2>
                    </div>

                    <div className="mt-10 relative">
                        {featuredProducts.length > 0 ? (
                            <FeaturedProductsClient
                                products={featuredProducts}
                                viewType={config?.home_products_view_type || 'grid'}
                            />
                        ) : (
                            <div className="text-center py-32 bg-slate-50/50 border border-slate-100 rounded-[3rem] border-dashed">
                                <p className="text-slate-400 italic">Sincronizando inventario médico...</p>
                            </div>
                        )}
                    </div>

                    <div className="text-center mt-12">
                        <Button asChild size="lg" className="bg-slate-900 hover:bg-slate-800 text-white font-bold h-12 px-10 rounded-xl shadow-lg transition-all hover:scale-105">
                            <Link href="/shop">Explorar Todo el Catálogo</Link>
                        </Button>
                    </div>
                </div>
            </section>

            {config?.show_specialties !== false && (
                <CategoryGrid categories={categories} />
            )}

            {config?.show_features !== false && (
                <div className="py-16 bg-white">
                    <FeaturesCarousel slides={homeFeatures} />
                </div>
            )}
        </div>
    );
}
