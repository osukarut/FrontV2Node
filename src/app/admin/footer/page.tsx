'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
    Facebook,
    Instagram,
    Twitter,
    Youtube,
    Linkedin,
    Github,
    Globe,
    MessageCircle,
    Plus,
    Trash2,
    Edit,
    Save,
    Loader2,
    LayoutDashboard,
    Share2,
    CheckCircle2
} from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';

const ICON_MAP: Record<string, any> = {
    facebook: Facebook,
    instagram: Instagram,
    twitter: Twitter,
    youtube: Youtube,
    linkedin: Linkedin,
    github: Github,
    website: Globe,
    whatsapp: MessageCircle,
};

interface SocialLink {
    id: number;
    name: string;
    url: string;
    icon_name: string;
    is_active: boolean;
    sort_order: number;
}

export default function AdminFooterPage() {
    const { token, user } = useAuthStore();
    const [config, setConfig] = useState<any>(null);
    const [socialLinks, setSocialLinks] = useState<SocialLink[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    // Social link modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingLink, setEditingLink] = useState<Partial<SocialLink> | null>(null);

    const loadData = async () => {
        if (!token) return;
        setLoading(true);
        try {
            // 1. Cargar Configuración del Sitio (para la descripción del footer)
            const configRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/site-config/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (configRes.ok) {
                setConfig(await configRes.json());
            }

            // 2. Cargar Redes Sociales
            const socialRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/social-links/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (socialRes.ok) {
                setSocialLinks(await socialRes.json());
            }
        } catch (error) {
            console.error(error);
            toast.error("Error al cargar los datos del footer");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, [token]);

    const handleSaveConfig = async () => {
        if (!token || !config) return;
        setSaving(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/site-config/`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ footer_description: config.footer_description })
            });
            if (res.ok) {
                const { useConfigStore } = await import('@/store/config-store');
                useConfigStore.setState({ isLoaded: false });
                await useConfigStore.getState().fetchConfig();
                toast.success("Descripción del footer actualizada correctamente");
            } else {
                throw new Error("Error al guardar");
            }
        } catch (error) {
            toast.error("Error al actualizar la descripción");
        } finally {
            setSaving(false);
        }
    };

    const handleToggleSocial = async (link: SocialLink) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/social-links/${link.id}`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ is_active: !link.is_active })
            });
            if (res.ok) {
                setSocialLinks(socialLinks.map(l => l.id === link.id ? { ...l, is_active: !l.is_active } : l));
                const { useConfigStore } = await import('@/store/config-store');
                useConfigStore.setState({ isLoaded: false });
                await useConfigStore.getState().fetchConfig();
                toast.success(`${link.name} ${!link.is_active ? 'activado' : 'desactivado'}`);
            }
        } catch (error) {
            toast.error("Error al cambiar estado");
        }
    };

    const handleDeleteSocial = async (id: number) => {
        if (!confirm("¿Estás seguro de eliminar esta red social?")) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/social-links/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                setSocialLinks(socialLinks.filter(l => l.id !== id));
                toast.success("Red social eliminada");
            }
        } catch (error) {
            toast.error("Error al eliminar");
        }
    };

    const handleSaveSocial = async () => {
        if (!editingLink?.name || !editingLink?.url) {
            toast.error("Nombre y URL son obligatorios");
            return;
        }

        try {
            const method = editingLink.id ? "PUT" : "POST";
            const url = editingLink.id
                ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1/social-links/${editingLink.id}`
                : `${process.env.NEXT_PUBLIC_API_URL}/api/v1/social-links/`;

            const res = await fetch(url, {
                method,
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(editingLink)
            });

            if (res.ok) {
                const { useConfigStore } = await import('@/store/config-store');
                useConfigStore.setState({ isLoaded: false });
                await useConfigStore.getState().fetchConfig();
                toast.success(editingLink.id ? "Red social actualizada" : "Red social agregada");
                setIsModalOpen(false);
                loadData();
            }
        } catch (error) {
            toast.error("Error al guardar red social");
        }
    };

    if (loading) return (
        <div className="flex flex-col h-[60vh] items-center justify-center gap-4">
            <Loader2 className="animate-spin h-10 w-10 text-blue-600" />
            <p className="text-slate-500 font-medium">Cargando configuración del footer...</p>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b pb-6 border-slate-100">
                <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-600 rounded-2xl shadow-xl shadow-indigo-100">
                        <LayoutDashboard className="h-8 w-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Gestión del Footer</h1>
                        <p className="text-slate-500 mt-1">Personaliza el mensaje de marca y tus enlaces sociales en la parte inferior del sitio.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Columna Izquierda: Descripción de Marca */}
                <div className="lg:col-span-2 space-y-8">
                    <Card className="border-none shadow-2xl shadow-slate-200/50 rounded-3xl overflow-hidden hover:shadow-indigo-100/50 transition-shadow">
                        <CardHeader className="bg-slate-50/50 border-b border-slate-100 pb-4">
                            <CardTitle className="flex items-center gap-2 text-xl font-bold text-slate-800">
                                <Share2 className="h-5 w-5 text-indigo-500" />
                                Mensaje de Marca (Footer)
                            </CardTitle>
                            <CardDescription>
                                Este texto aparece debajo del logo en el pie de página de todo el sitio web.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="footer-desc" className="text-sm font-semibold text-slate-700">Descripción Larga</Label>
                                <Textarea
                                    id="footer-desc"
                                    placeholder="Ej: Líderes en distribución de material dental..."
                                    className="min-h-[150px] rounded-2xl border-slate-200 focus:ring-indigo-500 focus:border-indigo-500 text-slate-700 leading-relaxed"
                                    value={config?.footer_description || ""}
                                    onChange={(e) => setConfig({ ...config, footer_description: e.target.value })}
                                />
                            </div>
                            <div className="flex justify-end">
                                <Button
                                    onClick={handleSaveConfig}
                                    disabled={saving}
                                    className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-6 rounded-2xl shadow-lg shadow-indigo-200 transition-all hover:scale-[1.02] active:scale-95"
                                >
                                    {saving ? <Loader2 className="animate-spin mr-2 h-4 w-4" /> : <Save className="mr-2 h-4 w-4" />}
                                    Guardar Cambios
                                </Button>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Redes Sociales Grid */}
                    <div className="space-y-4">
                        <div className="flex items-center justify-between px-2">
                            <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                                <Share2 className="h-5 w-5 text-indigo-500" />
                                Canales de Redes Sociales
                            </h3>
                            <Button
                                onClick={() => {
                                    setEditingLink({ name: '', url: '', icon_name: 'facebook', is_active: true, sort_order: 0 });
                                    setIsModalOpen(true);
                                }}
                                variant="outline"
                                className="rounded-xl border-indigo-200 text-indigo-600 hover:bg-indigo-50"
                            >
                                <Plus className="h-4 w-4 mr-2" /> Agregar Nueva
                            </Button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {socialLinks.map((link) => {
                                const Icon = ICON_MAP[link.icon_name] || Globe;
                                return (
                                    <Card key={link.id} className={`border-slate-100 shadow-lg rounded-2xl overflow-hidden transition-all ${!link.is_active && 'opacity-60 grayscale'}`}>
                                        <CardContent className="p-4 flex items-center gap-4">
                                            <div className={`p-4 rounded-xl ${link.is_active ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-400'}`}>
                                                <Icon className="h-6 w-6" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="font-bold text-slate-900 truncate">{link.name}</h4>
                                                <p className="text-xs text-slate-400 truncate font-mono">{link.url}</p>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Switch
                                                    checked={link.is_active}
                                                    onCheckedChange={() => handleToggleSocial(link)}
                                                />
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                                                    onClick={() => {
                                                        setEditingLink(link);
                                                        setIsModalOpen(true);
                                                    }}
                                                >
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50"
                                                    onClick={() => handleDeleteSocial(link.id)}
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                            {socialLinks.length === 0 && (
                                <div className="col-span-full py-12 text-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200">
                                    <div className="p-4 bg-white rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4 shadow-sm">
                                        <Share2 className="h-8 w-8 text-slate-300" />
                                    </div>
                                    <p className="text-slate-500 font-medium font-outfit">Aún no has agregado redes sociales.</p>
                                    <Button
                                        variant="link"
                                        className="text-indigo-600 mt-2"
                                        onClick={() => setIsModalOpen(true)}
                                    >
                                        Haz clic aquí para añadir la primera
                                    </Button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* Columna Derecha: Vista Previa / Instrucciones */}
                <div className="space-y-6">
                    <Card className="border-none shadow-xl rounded-3xl bg-indigo-900 text-white overflow-hidden sticky top-8">
                        <CardHeader className="pb-2">
                            <CardTitle className="text-lg flex items-center gap-2">
                                <CheckCircle2 className="h-5 w-5 text-indigo-300" />
                                Vista Previa Visual
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-6">
                            <div className="space-y-4">
                                <div className="h-8 w-32 bg-white/20 rounded-md animate-pulse" />
                                <div className="space-y-2">
                                    <p className="text-xs text-indigo-300 uppercase font-black tracking-widest">Descripción activa:</p>
                                    <p className="text-indigo-100 text-sm italic line-clamp-4 leading-relaxed">
                                        "{config?.footer_description || "Biosäni: Tu aliado en precisión dental y médica..."}"
                                    </p>
                                </div>
                                <div className="space-y-2">
                                    <p className="text-xs text-indigo-300 uppercase font-black tracking-widest">Iconos Activos:</p>
                                    <div className="flex gap-4">
                                        {socialLinks.filter(l => l.is_active).map(l => {
                                            const Icon = ICON_MAP[l.icon_name] || Globe;
                                            return (
                                                <div key={l.id} className="p-2 bg-white/10 rounded-lg backdrop-blur-sm border border-white/5">
                                                    <Icon className="h-5 w-5" />
                                                </div>
                                            );
                                        })}
                                        {socialLinks.filter(l => l.is_active).length === 0 && (
                                            <p className="text-xs text-indigo-200 italic">No hay enlaces activos aún.</p>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-white/10 space-y-4">
                                <h4 className="text-sm font-bold text-indigo-200 uppercase tracking-wider">Cómo funciona:</h4>
                                <ul className="text-xs space-y-3 text-indigo-100/80">
                                    <li className="flex gap-2">
                                        <div className="min-w-[16px] h-[16px] bg-white/20 rounded-full flex items-center justify-center text-[10px] font-bold">1</div>
                                        El texto de marca aparece bajo el logo del footer.
                                    </li>
                                    <li className="flex gap-2">
                                        <div className="min-w-[16px] h-[16px] bg-white/20 rounded-full flex items-center justify-center text-[10px] font-bold">2</div>
                                        Las redes sociales activas se muestran como iconos interactivos.
                                    </li>
                                    <li className="flex gap-2">
                                        <div className="min-w-[16px] h-[16px] bg-white/20 rounded-full flex items-center justify-center text-[10px] font-bold">3</div>
                                        Los iconos se ajustan automáticamente al tema (claro/oscuro).
                                    </li>
                                </ul>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Modal de Red Social */}
            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogContent className="sm:max-w-[450px] rounded-3xl">
                    <DialogHeader>
                        <DialogTitle>{editingLink?.id ? 'Editar Red Social' : 'Añadir Nueva Red Social'}</DialogTitle>
                        <DialogDescription>Completa los datos para conectar tu canal oficial.</DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>Nombre de la Red</Label>
                            <Input
                                placeholder="Ej: Facebook Oficial"
                                value={editingLink?.name || ''}
                                onChange={e => setEditingLink({ ...editingLink, name: e.target.value })}
                                className="rounded-xl"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>URL Completa</Label>
                            <Input
                                placeholder="https://facebook.com/biosani"
                                value={editingLink?.url || ''}
                                onChange={e => setEditingLink({ ...editingLink, url: e.target.value })}
                                className="rounded-xl font-mono text-sm"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Icono Visual</Label>
                            <div className="grid grid-cols-4 gap-2">
                                {Object.keys(ICON_MAP).map(iconName => {
                                    const Icon = ICON_MAP[iconName];
                                    return (
                                        <Button
                                            key={iconName}
                                            variant={editingLink?.icon_name === iconName ? 'default' : 'outline'}
                                            className="h-12 rounded-xl"
                                            onClick={() => setEditingLink({ ...editingLink, icon_name: iconName })}
                                        >
                                            <Icon className="h-5 w-5" />
                                        </Button>
                                    );
                                })}
                            </div>
                        </div>
                        <div className="flex items-center justify-between p-3 border rounded-xl">
                            <Label>Estado Visible (Activo)</Label>
                            <Switch
                                checked={editingLink?.is_active}
                                onCheckedChange={checked => setEditingLink({ ...editingLink, is_active: checked })}
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsModalOpen(false)} className="rounded-xl">Cancelar</Button>
                        <Button onClick={handleSaveSocial} className="bg-indigo-600 hover:bg-indigo-700 rounded-xl">Guardar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
