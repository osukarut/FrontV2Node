import { create } from 'zustand';
import { resolveImageUrl } from "@/components/ui/image-uploader";

// Helper function to convert Hex to HSL string for Tailwind
function hexToHsl(hex: string): string {
    hex = hex.replace(/^#/, '');
    if (hex.length === 3) hex = hex.split('').map(c => c + c).join('');
    
    const r = parseInt(hex.slice(0, 2), 16) / 255;
    const g = parseInt(hex.slice(2, 4), 16) / 255;
    const b = parseInt(hex.slice(4, 6), 16) / 255;

    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s = 0, l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
    }

    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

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
    taxRate: number; // Tasa de IVA global
    
    // --- SaaS Business Rules ---
    currencyCode: string;
    currencySymbol: string;
    allowBackorders: boolean;
    minOrderAmount: number;
    enablePickup: boolean;
    requireRfc: boolean;
    enableCoupons: boolean;
    enableReviews: boolean;
    
    // --- SaaS Legal & Compliance ---
    requireCookieConsent: boolean;
    privacyPolicyUrl: string | null;
    termsConditionsUrl: string | null;
    
    // --- SaaS Tracking ---
    googleAnalyticsId: string | null;
    metaPixelId: string | null;
    whatsappNumber: string | null;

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
    taxRate: 16.00, // Fallback default
    
    currencyCode: "MXN",
    currencySymbol: "$",
    allowBackorders: false,
    minOrderAmount: 0,
    enablePickup: false,
    requireRfc: true,
    enableCoupons: true,
    enableReviews: true,
    
    requireCookieConsent: false,
    privacyPolicyUrl: null,
    termsConditionsUrl: null,
    
    googleAnalyticsId: null,
    metaPixelId: null,
    whatsappNumber: null,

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

            let siteData: any = {
                site_name: "Biosäni",
                logo_url: null,
                favicon_url: null,
                show_specialties: true,
                show_features: true,
                home_products_count: 8,
                home_products_view_type: 'grid' as 'grid' | 'list' | 'carousel',
                tax_rate: 16.00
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
                taxRate: siteData.tax_rate ? Number(siteData.tax_rate) : 16.00,
                
                currencyCode: siteData.currency_code || "MXN",
                currencySymbol: siteData.currency_symbol || "$",
                allowBackorders: !!siteData.allow_backorders,
                minOrderAmount: siteData.min_order_amount ? Number(siteData.min_order_amount) : 0,
                enablePickup: !!siteData.enable_pickup,
                requireRfc: siteData.require_rfc !== undefined ? !!siteData.require_rfc : true,
                enableCoupons: siteData.enable_coupons !== undefined ? !!siteData.enable_coupons : true,
                enableReviews: siteData.enable_reviews !== undefined ? !!siteData.enable_reviews : true,
                
                requireCookieConsent: !!siteData.require_cookie_consent,
                privacyPolicyUrl: siteData.privacy_policy_url || null,
                termsConditionsUrl: siteData.terms_conditions_url || null,
                
                googleAnalyticsId: siteData.google_analytics_id || null,
                metaPixelId: siteData.meta_pixel_id || null,
                whatsappNumber: siteData.whatsapp_number || null,

                socialLinks: socialLinks,
                widgets: widgets,
                theme: themeData,
                isLoaded: true
            });
            // Aplicar variables CSS al root si hay tema (Convertidos a HSL para Tailwind)
            if (themeData) {
                const root = document.documentElement;
                if (themeData.primary_color) root.style.setProperty('--primary', hexToHsl(themeData.primary_color));
                if (themeData.secondary_color) root.style.setProperty('--secondary', hexToHsl(themeData.secondary_color));
                if (themeData.accent_color) root.style.setProperty('--accent', hexToHsl(themeData.accent_color));
                if (themeData.border_radius) root.style.setProperty('--radius', themeData.border_radius);
            }

            return { siteData, themeData, socialLinks };
        } catch (error) {
            console.error("Error loading global config and theme", error);
        }
    }
}));
