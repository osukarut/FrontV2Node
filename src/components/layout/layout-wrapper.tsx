"use client";

import { usePathname } from "next/navigation";
import { HeaderDynamic } from "./header-dynamic";
import { FooterDynamic } from "./footer-dynamic";
import { CookieBanner } from "../cookie-banner";
import { BottomNav } from "./bottom-nav";
import { FloatingSocialWidget } from "../widgets/floating-social-widget";
import { useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const isAdmin = pathname?.startsWith("/admin");
    const checkSmtpStatus = useAuthStore(s => s.checkSmtpStatus);

    useEffect(() => {
        checkSmtpStatus();
    }, [checkSmtpStatus]);

    if (isAdmin) {
        return <>{children}</>;
    }

    return (
        <>
            <HeaderDynamic />
            <main className="min-h-screen">
                {children}
            </main>
            <CookieBanner />
            <FooterDynamic />
            <BottomNav />
            <FloatingSocialWidget />
        </>
    );
}
