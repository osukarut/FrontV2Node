"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
import { useConfigStore } from "@/store/config-store";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Loader2, Layout, Grid, List as ListIcon, Maximize2, Save, Eye, EyeOff, Plus, Trash2, Edit, Image as ImageIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { ImageUploader, resolveImageUrl } from "@/components/ui/image-uploader";

export default function DisenoHomePage() {
    const { user, token } = useAuthStore();
    const { fetchConfig, showSpecialties, showFeatures, homeProductsCount, homeProductsViewType } = useConfigStore();
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    // Local State
    const [localShowSpecialties, setLocalShowSpecialties] = useState(true);
    const [localShowFeatures, setLocalShowFeatures] = useState(true);
    const [localHomeProductsCount, setLocalHomeProductsCount] = useState(8);
    const [localHomeProductsViewType, setLocalHomeProductsViewType] = useState<'grid' | 'list' | 'carousel'>('grid');

    // Home Features State
    const [features, setFeatures] = useState<any[]>([]);
    const [isFeatureDialogOpen, setIsFeatureDialogOpen] = useState(false);
    const [editingFeature, setEditingFeature] = useState<any>(null);
    const [featureSaving, setFeatureSaving] = useState(false);

    useEffect(() => {
        const canAccess = user?.role === 'webmaster' || user?.permissions?.includes('config:home');
        if (user && !canAccess) {
            router.push('/admin');
        }
    }, [user, router]);

    useEffect(() => {
        // Sync local state with store when loaded
        setLocalShowSpecialties(showSpecialties);
        setLocalShowFeatures(showFeatures);
        setLocalHomeProductsCount(homeProductsCount);
        setLocalHomeProductsViewType(homeProductsViewType);
        fetchFeatures();
    }, [showSpecialties, showFeatures, homeProductsCount, homeProductsViewType]);

    const fetchFeatures = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/home-features`);
            if (res.ok) setFeatures(await res.json());
        } catch (error) {
            console.error("Error fetching features:", error);
        }
    };

    const handleOpenFeature = (feature: any = null) => {
        setEditingFeature(feature || { title: "", description: "", image_url: "", sort_order: features.length });
        setIsFeatureDialogOpen(true);
    };

    const handleSaveFeature = async () => {
        if (!editingFeature.title) return toast.error("El título es obligatorio");
        setFeatureSaving(true);
        try {
            const isEditing = !!editingFeature.id;
            const url = isEditing
                ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1/home-features/${editingFeature.id}`
                : `${process.env.NEXT_PUBLIC_API_URL}/api/v1/home-features`;

            const res = await fetch(url, {
                method: isEditing ? "PUT" : "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(editingFeature)
            });

            if (res.ok) {
                toast.success(isEditing ? "Característica actualizada" : "Característica creada");
                setIsFeatureDialogOpen(false);
                fetchFeatures();
            } else {
                const err = await res.json();
                throw new Error(err.detail || "Error al guardar");
            }
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setFeatureSaving(false);
        }
    };

    const handleDeleteFeature = async (id: number) => {
        if (!confirm("¿Eliminar esta característica?")) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/home-features/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                toast.success("Eliminado");
                fetchFeatures();
            }
        } catch (error) {
            toast.error("Error al eliminar");
        }
    };

    const handleSave = async () => {
        if (!token) return;
        setSaving(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/site-config`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({
                    show_specialties: localShowSpecialties,
                    show_features: localShowFeatures,
                    home_products_count: localHomeProductsCount,
                    home_products_view_type: localHomeProductsViewType
                })
            });

            if (!res.ok) throw new Error("Error al guardar la configuración");

            toast.success("Configuración guardada", {
                description: "Los cambios se verán reflejados en el Home inmediatamente."
            });

            // Refresh store
            useConfigStore.setState({ isLoaded: false });
            await fetchConfig();
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setSaving(false);
        }
    };

    const canModify = user?.role === 'webmaster' || user?.permissions?.includes('config:home');
    if (!user || !canModify) return null;

    return (
        <div className="container mx-auto p-6 max-w-4xl space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col gap-2">
                <h1 className="text-4xl font-black tracking-tight text-slate-900 uppercase italic">
                    Diseño <span className="text-blue-600">Home</span>
                </h1>
                <p className="text-slate-500 font-medium">Gestiona la visibilidad y distribución de contenidos en la página de inicio.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Visual Navigation Toggle */}
                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                        <CardTitle className="flex items-center gap-3 text-lg uppercase font-black italic">
                            <Eye className="h-5 w-5 text-blue-600" /> Secciones del Home
                        </CardTitle>
                        <CardDescription>Activa o desactiva elementos visuales</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 space-y-6">
                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:shadow-md">
                            <div className="space-y-1">
                                <Label className="text-base font-bold text-slate-900 italic">Busca por Especialidad</Label>
                                <p className="text-xs text-slate-500">Grid de categorías en el home</p>
                            </div>
                            <Switch
                                checked={localShowSpecialties}
                                onCheckedChange={setLocalShowSpecialties}
                                className="data-[state=checked]:bg-blue-600"
                            />
                        </div>

                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:bg-white hover:shadow-md">
                            <div className="space-y-1">
                                <Label className="text-base font-bold text-slate-900 italic">Por qué confiar en nosotros</Label>
                                <p className="text-xs text-slate-500">Carrusel de características de confianza</p>
                            </div>
                            <Switch
                                checked={localShowFeatures}
                                onCheckedChange={setLocalShowFeatures}
                                className="data-[state=checked]:bg-blue-600"
                            />
                        </div>

                        <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100 flex items-start gap-4 mt-4">
                            <div className="p-2 bg-white rounded-xl text-blue-600 shadow-sm">
                                <Layout className="h-5 w-5" />
                            </div>
                            <p className="text-sm text-blue-800 leading-relaxed font-medium">
                                Estas opciones permiten ocultar secciones específicas de la página principal de forma independiente.
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Products Grid Config */}
                <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="bg-slate-50/50 border-b border-slate-100">
                        <CardTitle className="flex items-center gap-3 text-lg uppercase font-black italic">
                            <Grid className="h-5 w-5 text-blue-600" /> Productos Destacados
                        </CardTitle>
                        <CardDescription>Configura cómo se ven los productos</CardDescription>
                    </CardHeader>
                    <CardContent className="p-8 space-y-6">
                        <div className="space-y-3">
                            <Label className="text-sm font-bold uppercase tracking-widest text-slate-500">Cantidad a mostrar</Label>
                            <Input
                                type="number"
                                value={localHomeProductsCount}
                                onChange={(e) => setLocalHomeProductsCount(parseInt(e.target.value) || 0)}
                                className="h-12 rounded-xl text-lg font-bold"
                                min={1}
                                max={20}
                            />
                        </div>

                        <div className="space-y-3">
                            <Label className="text-sm font-bold uppercase tracking-widest text-slate-500">Tipo de Visualización</Label>
                            <Select
                                value={localHomeProductsViewType}
                                onValueChange={(v: any) => setLocalHomeProductsViewType(v)}
                            >
                                <SelectTrigger className="h-12 rounded-xl text-md font-bold">
                                    <SelectValue placeholder="Selecciona estilo" />
                                </SelectTrigger>
                                <SelectContent className="rounded-xl border-slate-100">
                                    <SelectItem value="grid" className="font-bold flex items-center gap-2">
                                        <div className="flex items-center gap-2">
                                            <Grid className="h-4 w-4" /> Cuadrícula
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="list" className="font-bold flex items-center gap-2">
                                        <div className="flex items-center gap-2">
                                            <ListIcon className="h-4 w-4" /> Lista Compacta
                                        </div>
                                    </SelectItem>
                                    <SelectItem value="carousel" className="font-bold flex items-center gap-2">
                                        <div className="flex items-center gap-2">
                                            <Maximize2 className="h-4 w-4" /> Carrusel Dinámico
                                        </div>
                                    </SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Home Features Management */}
            <Card className="border-none shadow-xl shadow-slate-200/50 rounded-[2.5rem] overflow-hidden">
                <CardHeader className="bg-white border-b border-slate-50 p-8 flex flex-row items-center justify-between">
                    <div className="space-y-1">
                        <CardTitle className="text-xl font-black uppercase italic tracking-tight text-slate-900">
                            Contenido de "Por qué confiar en nosotros"
                        </CardTitle>
                        <CardDescription className="text-slate-500 font-medium italic">Edita las tarjetas que aparecen en el carrusel de confianza.</CardDescription>
                    </div>
                </CardHeader>
                <CardContent className="p-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div
                            onClick={() => handleOpenFeature()}
                            className="bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center p-8 cursor-pointer hover:bg-blue-50 hover:border-blue-400 transition-all group"
                        >
                            <div className="p-4 bg-white rounded-2xl shadow-sm text-slate-400 group-hover:text-blue-600 group-hover:scale-110 transition-all">
                                <Plus className="h-8 w-8" />
                            </div>
                            <p className="mt-4 font-black uppercase text-xs italic tracking-widest text-slate-400 group-hover:text-blue-600">Agregar Nueva Card</p>
                        </div>

                        {features.map((feature) => (
                            <div key={feature.id} className="group relative bg-white rounded-[2rem] border border-slate-100 overflow-hidden hover:shadow-2xl transition-all duration-500 flex flex-col h-full">
                                {feature.image_url ? (
                                    <div className="h-44 w-full overflow-hidden relative">
                                        <img src={resolveImageUrl(feature.image_url) || feature.image_url} alt={feature.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                                    </div>
                                ) : (
                                    <div className="h-44 w-full bg-slate-50 flex items-center justify-center border-b border-slate-50">
                                         <ImageIcon className="h-10 w-10 text-slate-200" />
                                    </div>
                                )}
                                
                                {/* Botones - Fuera de la imagen para que siempre existan */}
                                <div className="absolute top-4 right-4 flex gap-2 z-10 opacity-0 group-hover:opacity-100 transition-all">
                                    <Button 
                                        variant="secondary" 
                                        size="icon" 
                                        onClick={(e) => { e.stopPropagation(); handleOpenFeature(feature); }} 
                                        className="h-10 w-10 rounded-xl bg-white/90 backdrop-blur shadow-xl text-blue-600 hover:bg-blue-600 hover:text-white transition-all border border-slate-100"
                                    >
                                        <Edit className="h-5 w-5" />
                                    </Button>
                                    <Button 
                                        variant="secondary" 
                                        size="icon" 
                                        onClick={(e) => { e.stopPropagation(); handleDeleteFeature(feature.id); }} 
                                        className="h-10 w-10 rounded-xl bg-white/90 backdrop-blur shadow-xl text-red-600 hover:bg-red-600 hover:text-white transition-all border border-slate-100"
                                    >
                                        <Trash2 className="h-5 w-5" />
                                    </Button>
                                </div>

                                <div className="p-6">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="px-2 py-0.5 bg-blue-100 text-blue-700 rounded-md text-[10px] font-black uppercase italic tracking-widest">
                                            #{feature.sort_order}
                                        </span>
                                        <h3 className="font-black text-slate-900 uppercase italic truncate">{feature.title}</h3>
                                    </div>
                                    <p className="text-xs text-slate-500 line-clamp-2 h-8 font-medium italic">{feature.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Feature Modal */}
            <Dialog open={isFeatureDialogOpen} onOpenChange={setIsFeatureDialogOpen}>
                <DialogContent className="sm:max-w-[500px] rounded-[3rem] p-0 overflow-hidden border-none shadow-2xl">
                    <div className="bg-slate-900 p-8 text-white relative">
                        <div className="absolute top-0 right-0 p-8 opacity-10">
                            <Plus className="h-24 w-24 rotate-45" />
                        </div>
                        <DialogTitle className="text-2xl font-black uppercase italic tracking-tight">
                            {editingFeature?.id ? "Editar Card" : "Nueva Card de Confianza"}
                        </DialogTitle>
                        <DialogDescription className="text-slate-400 font-medium">
                            Personaliza el mensaje que verán tus clientes en el carrusel de confianza.
                        </DialogDescription>
                    </div>
                    <div className="p-8 space-y-6 bg-white max-h-[70vh] overflow-y-auto">
                        <div className="space-y-2">
                            <Label className="text-xs font-black uppercase tracking-widest text-slate-400 italic">Título de la Card</Label>
                            <Input
                                placeholder="Ej: Entrega Rápida"
                                value={editingFeature?.title || ""}
                                onChange={e => setEditingFeature({ ...editingFeature, title: e.target.value })}
                                className="h-14 rounded-2xl border-slate-100 bg-slate-50 font-bold"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-xs font-black uppercase tracking-widest text-slate-400 italic">Descripción</Label>
                            <textarea
                                className="w-full min-h-[100px] rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-600/20 text-slate-600"
                                placeholder="Describe este beneficio de forma concisa..."
                                value={editingFeature?.description || ""}
                                onChange={e => setEditingFeature({ ...editingFeature, description: e.target.value })}
                            />
                        </div>
                        
                        <div className="space-y-2">
                             <Label className="text-xs font-black uppercase tracking-widest text-slate-400 italic">Multimedia / Imagen</Label>
                             <ImageUploader 
                                category="carousel"
                                currentImageUrl={editingFeature?.image_url}
                                onImageChange={(url: string) => setEditingFeature({ ...editingFeature, image_url: url })}
                                label="Sube una imagen representativa"
                             />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label className="text-xs font-black uppercase tracking-widest text-slate-400 italic">Orden de aparicion</Label>
                                <Input
                                    type="number"
                                    value={editingFeature?.sort_order ?? 0}
                                    onChange={e => setEditingFeature({ ...editingFeature, sort_order: parseInt(e.target.value) || 0 })}
                                    className="h-14 rounded-2xl border-slate-100 bg-slate-50 font-bold text-center"
                                />
                            </div>
                        </div>
                    </div>
                    <div className="p-8 border-t flex justify-end gap-3 bg-slate-50/50">
                        <Button variant="ghost" onClick={() => setIsFeatureDialogOpen(false)} className="rounded-2xl h-12 px-6 font-bold text-slate-400 hover:text-slate-600">Cancelar</Button>
                        <Button
                            onClick={handleSaveFeature}
                            disabled={featureSaving}
                            className="bg-blue-600 hover:bg-blue-700 rounded-2xl font-black uppercase italic tracking-widest px-8 h-12 shadow-xl shadow-blue-200 transition-all active:scale-95"
                        >
                            {featureSaving ? <Loader2 className="animate-spin h-5 w-5" /> : "Guardar Card"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            <div className="flex justify-end pt-8">
                <Button
                    onClick={handleSave}
                    disabled={saving}
                    className="bg-slate-900 hover:bg-slate-800 text-white font-black uppercase tracking-widest h-16 px-12 rounded-3xl shadow-2xl transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
                >
                    {saving ? (
                        <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                    ) : (
                        <Save className="mr-2 h-6 w-6" />
                    )}
                    Guardar Cambios
                </Button>
            </div>

            <div className="py-20 text-center border-t border-slate-100">
                <p className="text-slate-400 text-sm font-medium italic">
                    Acceso exclusivo para el Webmaster. Estos cambios afectan a la vista global de todos los visitantes.
                </p>
            </div>
        </div>
    );
}
