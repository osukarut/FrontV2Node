import { create } from 'zustand';
import { resolveImageUrl } from "@/components/ui/image-uploader";

export interface ThemeConfig {
    id: number;
    slug: string;
    name: string;
    primary_color: string | null;
    secondary_color: string | null;
    accent_color: string | null;
    background_color: string | null;
    text_color: string | null;
    font_family: string | null;
    border_radius: string | null;
    layout_config: string | null; // JSON String
}

interface SiteConfig {
    siteName: string;
    logoUrl: string | null;
    faviconUrl: string | null;
    // Home Design
    showSpecialties: boolean;
    showFeatures: boolean;
    homeProductsCount: number;
    homeProductsViewType: 'grid' | 'list' | 'carousel';
    footerDescription: string | null;
    socialLinks: any[];
    theme: ThemeConfig | null;
    widgets: any[];
    isLoaded: boolean;
}

interface ConfigState extends SiteConfig {
    fetchConfig: () => Promise<any>;
}

export const useConfigStore = create<ConfigState>((set, get) => ({
    siteName: "Biosäni",
    logoUrl: null,
    faviconUrl: null,
    showSpecialties: true,
    showFeatures: true,
    homeProductsCount: 8,
    homeProductsViewType: 'grid',
    footerDescription: null,
    socialLinks: [],
    theme: null,
    widgets: [],
    isLoaded: false,
    fetchConfig: async () => {
        if (get().isLoaded) return;

        try {
            // Carga paralela para máximo rendimiento
            const [resConfig, resTheme, resSocial, resWidgets] = await Promise.all([
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/site-config`),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/themes/active`),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/social-links`),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/widgets`)
            ]);

            let siteData = {
                site_name: "Biosäni",
                logo_url: null,
                favicon_url: null,
                show_specialties: true,
                show_features: true,
                home_products_count: 8,
                home_products_view_type: 'grid' as 'grid' | 'list' | 'carousel'
            };
            let themeData = null;

            if (resConfig.ok) siteData = await resConfig.json();
            if (resTheme.ok) themeData = await resTheme.json();

            let socialLinks = [];
            if (resSocial.ok) {
                socialLinks = await resSocial.json();
            }

            let widgets = [];
            if (resWidgets.ok) {
                widgets = await resWidgets.json();
            }

            // Apply specific updates if themeData exists and matches 'biosani-modern'
            if (themeData && themeData.slug === 'biosani-modern') {
                themeData = {
                    ...themeData,
                    name: 'Magnífica Gen',
                    primary_color: '#000000',
                    secondary_color: '#ffffff',
                    accent_color: '#3b82f6',
                    border_radius: '3rem',
                    layout_config: JSON.stringify({
                        product_detail: 'modern',
                        home: 'modern',
                        shop: 'modern',
                        header: 'modern',
                        category: 'modern'
                    })
                };
            }

            set({
                siteName: siteData.site_name || "Biosäni",
                logoUrl: siteData.logo_url ? resolveImageUrl(siteData.logo_url) : null,
                faviconUrl: siteData.favicon_url ? resolveImageUrl(siteData.favicon_url) : null,
                showSpecialties: siteData.show_specialties !== undefined ? siteData.show_specialties : true,
                showFeatures: siteData.show_features !== undefined ? siteData.show_features : true,
                homeProductsCount: siteData.home_products_count || 8,
                homeProductsViewType: (siteData.home_products_view_type as any) || 'grid',
                footerDescription: (siteData as any).footer_description || null,
                socialLinks: socialLinks,
                widgets: widgets,
                theme: themeData,
                isLoaded: true
            });
            // Aplicar variables CSS al root si hay tema
            if (themeData) {
                const root = document.documentElement;
                if (themeData.primary_color) root.style.setProperty('--primary', themeData.primary_color);
                if (themeData.secondary_color) root.style.setProperty('--secondary', themeData.secondary_color);
                if (themeData.accent_color) root.style.setProperty('--accent', themeData.accent_color);
                if (themeData.border_radius) root.style.setProperty('--radius', themeData.border_radius);
            }

            return { siteData, themeData, socialLinks };
        } catch (error) {
            console.error("Error loading global config and theme", error);
        }
    }
}));
