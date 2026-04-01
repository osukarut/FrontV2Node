"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Cookie, Shield, BarChart3, Settings, Check, X, ChevronDown, ChevronUp } from "lucide-react";

// ───────────── Types ─────────────
interface CookiePreferences {
    necessary: boolean;   // Always true, can't be disabled
    analytics: boolean;
    marketing: boolean;
}

const COOKIE_CONSENT_KEY = "biosani_cookie_consent";
const COOKIE_PREFS_KEY = "biosani_cookie_prefs";

function getStoredConsent(): string | null {
    if (typeof window === "undefined") return null;
    return localStorage.getItem(COOKIE_CONSENT_KEY);
}

function getStoredPrefs(): CookiePreferences {
    if (typeof window === "undefined") return { necessary: true, analytics: false, marketing: false };
    try {
        const stored = localStorage.getItem(COOKIE_PREFS_KEY);
        if (stored) return JSON.parse(stored);
    } catch { /* ignore */ }
    return { necessary: true, analytics: false, marketing: false };
}

function saveConsent(type: "all" | "selected" | "necessary", prefs: CookiePreferences) {
    localStorage.setItem(COOKIE_CONSENT_KEY, type);
    localStorage.setItem(COOKIE_PREFS_KEY, JSON.stringify(prefs));

    // Set actual cookies for server-side reading if needed
    const expires = new Date();
    expires.setFullYear(expires.getFullYear() + 1);
    const cookieStr = `; expires=${expires.toUTCString()}; path=/; SameSite=Lax`;
    document.cookie = `biosani_consent=${type}${cookieStr}`;
    document.cookie = `biosani_analytics=${prefs.analytics ? "1" : "0"}${cookieStr}`;
    document.cookie = `biosani_marketing=${prefs.marketing ? "1" : "0"}${cookieStr}`;
}

// ───────────── Component ─────────────
export function CookieBanner() {
    const [visible, setVisible] = useState(false);
    const [showDetails, setShowDetails] = useState(false);
    const [animateOut, setAnimateOut] = useState(false);
    const [prefs, setPrefs] = useState<CookiePreferences>({
        necessary: true,
        analytics: false,
        marketing: false,
    });

    useEffect(() => {
        // Small delay before showing to avoid layout shift
        const timer = setTimeout(() => {
            const consent = getStoredConsent();
            if (!consent) {
                setVisible(true);
            }
        }, 800);
        return () => clearTimeout(timer);
    }, []);

    const dismiss = useCallback(() => {
        setAnimateOut(true);
        setTimeout(() => setVisible(false), 400);
    }, []);

    const handleAcceptAll = useCallback(() => {
        const allPrefs: CookiePreferences = { necessary: true, analytics: true, marketing: true };
        saveConsent("all", allPrefs);
        setPrefs(allPrefs);
        dismiss();
    }, [dismiss]);

    const handleAcceptSelected = useCallback(() => {
        saveConsent("selected", prefs);
        dismiss();
    }, [prefs, dismiss]);

    const handleRejectOptional = useCallback(() => {
        const minPrefs: CookiePreferences = { necessary: true, analytics: false, marketing: false };
        saveConsent("necessary", minPrefs);
        setPrefs(minPrefs);
        dismiss();
    }, [dismiss]);

    if (!visible) return null;

    return (
        <>
            {/* Backdrop overlay */}
            <div
                className={`fixed inset-0 bg-black/20 z-[9998] transition-opacity duration-400
                    ${animateOut ? "opacity-0" : "opacity-100"}`}
            />

            {/* Banner */}
            <div
                className={`fixed bottom-0 left-0 right-0 z-[9999] transition-all duration-400 ease-out
                    ${animateOut
                        ? "translate-y-full opacity-0"
                        : "translate-y-0 opacity-100"
                    }`}
                role="dialog"
                aria-label="Consentimiento de cookies"
            >
                <div className="mx-auto max-w-4xl px-4 pb-6">
                    <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">

                        {/* Top colored bar */}
                        <div className="h-1.5 bg-gradient-to-r from-primary via-blue-500 to-emerald-500" />

                        <div className="p-6 md:p-8">
                            {/* Header row */}
                            <div className="flex items-start gap-4 mb-5">
                                <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center flex-shrink-0">
                                    <Cookie className="h-6 w-6 text-primary" />
                                </div>
                                <div className="flex-1">
                                    <h2 className="text-xl font-bold text-slate-900">🍪 Usamos cookies</h2>
                                    <p className="text-slate-500 text-sm mt-1 leading-relaxed">
                                        Utilizamos cookies y tecnologías similares para mejorar tu experiencia de navegación,
                                        analizar el tráfico del sitio y personalizar contenido. Puedes aceptar todas, configurar
                                        tus preferencias o rechazar las opcionales.{" "}
                                        <Link href="/privacidad" className="text-primary font-semibold hover:underline">
                                            Aviso de Privacidad
                                        </Link>
                                    </p>
                                </div>
                            </div>

                            {/* Expandable details */}
                            <button
                                onClick={() => setShowDetails(!showDetails)}
                                className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-primary transition-colors mb-4"
                            >
                                <Settings className="h-4 w-4" />
                                Configurar preferencias
                                {showDetails ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                            </button>

                            {showDetails && (
                                <div className="space-y-3 mb-6 animate-in slide-in-from-top-2 duration-300">
                                    {/* Necessary */}
                                    <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-4 border border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-emerald-100 rounded-xl flex items-center justify-center">
                                                <Shield className="h-4 w-4 text-emerald-600" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-sm text-slate-800">Esenciales</p>
                                                <p className="text-xs text-slate-400">
                                                    Necesarias para el funcionamiento del sitio. No se pueden desactivar.
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
                                                Siempre activas
                                            </span>
                                            <div className="w-10 h-6 bg-emerald-500 rounded-full flex items-center justify-end px-0.5 cursor-not-allowed">
                                                <div className="w-5 h-5 bg-white rounded-full shadow-sm" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Analytics */}
                                    <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-4 border border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
                                                <BarChart3 className="h-4 w-4 text-blue-600" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-sm text-slate-800">Analíticas</p>
                                                <p className="text-xs text-slate-400">
                                                    Nos ayudan a entender cómo usas el sitio para mejorarlo.
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setPrefs(p => ({ ...p, analytics: !p.analytics }))}
                                            className={`w-10 h-6 rounded-full flex items-center px-0.5 transition-colors duration-200 cursor-pointer
                                                ${prefs.analytics
                                                    ? "bg-primary justify-end"
                                                    : "bg-slate-300 justify-start"
                                                }`}
                                        >
                                            <div className="w-5 h-5 bg-white rounded-full shadow-sm transition-all" />
                                        </button>
                                    </div>

                                    {/* Marketing */}
                                    <div className="flex items-center justify-between bg-slate-50 rounded-2xl p-4 border border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-8 h-8 bg-amber-100 rounded-xl flex items-center justify-center">
                                                <Cookie className="h-4 w-4 text-amber-600" />
                                            </div>
                                            <div>
                                                <p className="font-semibold text-sm text-slate-800">Marketing</p>
                                                <p className="text-xs text-slate-400">
                                                    Permiten mostrarte ofertas y promociones personalizadas.
                                                </p>
                                            </div>
                                        </div>
                                        <button
                                            onClick={() => setPrefs(p => ({ ...p, marketing: !p.marketing }))}
                                            className={`w-10 h-6 rounded-full flex items-center px-0.5 transition-colors duration-200 cursor-pointer
                                                ${prefs.marketing
                                                    ? "bg-primary justify-end"
                                                    : "bg-slate-300 justify-start"
                                                }`}
                                        >
                                            <div className="w-5 h-5 bg-white rounded-full shadow-sm transition-all" />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Action buttons */}
                            <div className="flex flex-col sm:flex-row gap-3">
                                <button
                                    onClick={handleAcceptAll}
                                    className="flex-1 h-11 bg-[#0052FF] text-white font-bold rounded-xl shadow-lg shadow-blue-500/20 hover:bg-[#0041CC] transition-all flex items-center justify-center gap-2 text-sm"
                                >
                                    <Check className="h-4 w-4" />
                                    Aceptar Todas
                                </button>

                                {showDetails && (
                                    <button
                                        onClick={handleAcceptSelected}
                                        className="flex-1 h-11 bg-slate-100 text-slate-700 font-bold rounded-xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2 text-sm border border-slate-200"
                                    >
                                        <Settings className="h-4 w-4" />
                                        Guardar Selección
                                    </button>
                                )}

                                <button
                                    onClick={handleRejectOptional}
                                    className="flex-1 h-11 bg-white text-slate-500 font-semibold rounded-xl hover:bg-slate-50 transition-all flex items-center justify-center gap-2 text-sm border border-slate-200"
                                >
                                    <X className="h-4 w-4" />
                                    Solo Esenciales
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}

// ───────────── Hook for reading cookie preferences ─────────────
export function useCookiePreferences(): CookiePreferences & { consented: boolean } {
    const [state, setState] = useState<CookiePreferences & { consented: boolean }>({
        necessary: true,
        analytics: false,
        marketing: false,
        consented: false,
    });

    useEffect(() => {
        const consent = getStoredConsent();
        if (consent) {
            const prefs = getStoredPrefs();
            setState({ ...prefs, consented: true });
        }
    }, []);

    return state;
}
