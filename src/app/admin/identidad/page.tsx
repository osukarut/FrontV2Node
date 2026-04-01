"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, Save, Globe, Image as ImageIcon, Search, Tag } from "lucide-react";
import { toast } from "sonner";
import { ImageUploader } from "@/components/ui/image-uploader";

interface SiteConfig {
    site_name: string;
    logo_url: string | null;
    favicon_url: string | null;
    seo_title: string | null;
    seo_description: string | null;
    seo_keywords: string | null;
    contact_email: string | null;
    contact_phone: string | null;
    address_physical: string | null;
}

export default function IdentitySeoPage() {
    const { token } = useAuthStore();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [config, setConfig] = useState<SiteConfig | null>(null);

    useEffect(() => {
        fetchConfig();
    }, [token]);

    const fetchConfig = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/site-config`);
            if (res.ok) {
                const data = await res.json();
                setConfig(data);
            }
        } catch (error) {
            toast.error("Error al cargar la configuración");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!config) return;
        setSaving(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/site-config`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
                body: JSON.stringify(config),
            });

            if (res.ok) {
                toast.success("Configuración guardada correctamente ✓");
                fetchConfig();
            } else {
                toast.error("Error al guardar");
            }
        } catch (error) {
            toast.error("Error de conexión");
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto space-y-8 pb-20">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 leading-tight">Identidad y SEO</h1>
                    <p className="text-slate-500">Gestiona la apariencia global y el posicionamiento de tu tienda</p>
                </div>
                <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-blue-600 hover:bg-blue-700 h-11 px-8 rounded-xl shadow-lg shadow-blue-100 transition-all font-bold"
                >
                    {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                    Guardar Cambios
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                {/* Columna Izquierda: Identidad */}
                <div className="lg:col-span-1 space-y-6">
                    <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden">
                        <CardHeader className="bg-slate-50 border-b border-slate-100">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <ImageIcon className="h-5 w-5 text-blue-600" />
                                Identidad Visual
                            </CardTitle>
                            <CardDescription>Logo y Favicon de la tienda</CardDescription>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-4">
                                <Label className="font-bold">Nombre del Sitio</Label>
                                <Input
                                    value={config?.site_name || ""}
                                    onChange={e => setConfig(prev => prev ? { ...prev, site_name: e.target.value } : null)}
                                    placeholder="Ej. Biosäni"
                                    className="rounded-xl bg-slate-50 border-none h-11"
                                />
                            </div>

                            <div className="space-y-4">
                                <ImageUploader
                                    currentImageUrl={config?.logo_url}
                                    category="logos"
                                    label="Logo Principal (Admin & Web)"
                                    onImageChange={(url) => setConfig(prev => prev ? { ...prev, logo_url: url } : null)}
                                />
                            </div>

                            <div className="space-y-4 pt-2">
                                <ImageUploader
                                    currentImageUrl={config?.favicon_url}
                                    category="logos"
                                    label="Favicon (Icono Navegador - .ico, .png)"
                                    onImageChange={(url) => setConfig(prev => prev ? { ...prev, favicon_url: url } : null)}
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Columna Derecha: SEO y Metawords */}
                <div className="lg:col-span-2 space-y-6">
                    <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden">
                        <CardHeader className="bg-slate-900 text-white">
                            <CardTitle className="text-xl flex items-center gap-2">
                                <Globe className="h-6 w-6 text-blue-400" />
                                SEO & Posicionamiento
                            </CardTitle>
                            <CardDescription className="text-slate-400">Cómo aparece tu tienda en buscadores (Google, Bing)</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 space-y-8">

                            <div className="space-y-3">
                                <Label className="text-lg font-bold flex items-center gap-2">
                                    <Search className="h-4 w-4 text-slate-400" />
                                    Título SEO (Meta Title)
                                </Label>
                                <Input
                                    value={config?.seo_title || ""}
                                    onChange={e => setConfig(prev => prev ? { ...prev, seo_title: e.target.value } : null)}
                                    placeholder="Ej. Biosäni | Venta de Insumos Médicos y Dentales"
                                    className="rounded-xl h-12 text-lg border-slate-200"
                                />
                                <p className="text-xs text-slate-400">Ideal: Entre 50 y 60 caracteres. Incluye tu marca y palabras clave principales.</p>
                            </div>

                            <div className="space-y-3">
                                <Label className="text-lg font-bold flex items-center gap-2">
                                    <ImageIcon className="h-4 w-4 text-slate-400" />
                                    Meta Descripción
                                </Label>
                                <Textarea
                                    value={config?.seo_description || ""}
                                    onChange={e => setConfig(prev => prev ? { ...prev, seo_description: e.target.value } : null)}
                                    placeholder="Describe brevemente tu negocio..."
                                    className="min-h-[120px] rounded-2xl resize-none border-slate-200 p-4"
                                />
                                <p className="text-xs text-slate-400">Ideal: Entre 150 y 160 caracteres. Resume lo que ofreces de forma atractiva.</p>
                            </div>

                            <div className="space-y-3">
                                <Label className="text-lg font-bold flex items-center gap-2">
                                    <Tag className="h-4 w-4 text-slate-400" />
                                    Palabras Clave (Keywords / Metawords)
                                </Label>
                                <Textarea
                                    value={config?.seo_keywords || ""}
                                    onChange={e => setConfig(prev => prev ? { ...prev, seo_keywords: e.target.value } : null)}
                                    placeholder="dental, medico, materiales, mexico, biosani..."
                                    className="min-h-[80px] rounded-2xl resize-none border-slate-200 p-4 font-mono text-sm"
                                />
                                <p className="text-xs text-slate-400">Separa las palabras clave con comas (,). Ayuda a los buscadores a indexar tu sitio.</p>
                            </div>

                        </CardContent>
                    </Card>

                    <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2rem] overflow-hidden border-l-4 border-l-blue-600">
                        <CardHeader className="bg-white">
                            <CardTitle className="text-lg">Información de Contacto Global</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-2">
                                    <Label>Email Público</Label>
                                    <Input
                                        value={config?.contact_email || ""}
                                        onChange={e => setConfig(prev => prev ? { ...prev, contact_email: e.target.value } : null)}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label>Teléfono Público</Label>
                                    <Input
                                        value={config?.contact_phone || ""}
                                        onChange={e => setConfig(prev => prev ? { ...prev, contact_phone: e.target.value } : null)}
                                    />
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                    <Label>Dirección Física</Label>
                                    <Textarea
                                        value={config?.address_physical || ""}
                                        onChange={e => setConfig(prev => prev ? { ...prev, address_physical: e.target.value } : null)}
                                        className="min-h-[60px]"
                                    />
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
