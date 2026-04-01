'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { toast } from 'sonner';
import {
    Plus, Trash2, Pencil, GripVertical, Save, X, Upload, Loader2,
    Image as ImageIcon, Video, Eye, EyeOff, ExternalLink, ArrowUp, ArrowDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { resolveImageUrl } from '@/components/ui/image-uploader';

const API = `${process.env.NEXT_PUBLIC_API_URL}/api/v1`;

interface CarouselItem {
    id: number;
    type: string;
    media_type: string; // 'image' | 'video'
    title: string | null;
    description: string | null;
    image_url: string;
    link: string | null;
    link_text: string | null;
    position: number;
    is_active: boolean;
}

interface FormData {
    title: string;
    description: string;
    image_url: string;
    media_type: string;
    link: string;
    link_text: string;
    is_active: boolean;
    position: number;
}

const emptyForm: FormData = {
    title: '', description: '', image_url: '', media_type: 'image',
    link: '', link_text: '', is_active: true, position: 0
};

export default function CarouselAdminPage() {
    const [items, setItems] = useState<CarouselItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [form, setForm] = useState<FormData>(emptyForm);
    const [uploading, setUploading] = useState(false);
    const [saving, setSaving] = useState(false);
    const fileRef = useRef<HTMLInputElement>(null);
    const { token } = useAuthStore();

    // ─── Fetch all carousel items ────────────────
    const fetchItems = useCallback(async () => {
        try {
            const res = await fetch(`${API}/media/carousel/all`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!res.ok) throw new Error();
            setItems(await res.json());
        } catch {
            toast.error('Error cargando carrusel');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchItems(); }, [fetchItems]);

    // ─── File Upload ─────────────────────────────
    const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setUploading(true);
        try {
            const fd = new FormData();
            fd.append('category', 'carousel');
            fd.append('file', file);

            const res = await fetch(`${API}/uploads/`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` },
                body: fd
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'Error subiendo archivo');
            }
            const data = await res.json();
            setForm(f => ({
                ...f,
                image_url: data.url,
                media_type: data.media_type || 'image'
            }));
            toast.success(`${data.media_type === 'video' ? 'Video' : 'Imagen'} subido correctamente`);
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setUploading(false);
            if (fileRef.current) fileRef.current.value = '';
        }
    };

    // ─── Save (create or update) ─────────────────
    const handleSave = async () => {
        if (!form.image_url) {
            toast.error('Debes subir una imagen o video');
            return;
        }
        setSaving(true);
        try {
            const url = editingId
                ? `${API}/media/carousel/${editingId}`
                : `${API}/media/carousel`;
            const method = editingId ? 'PUT' : 'POST';

            const body: any = {
                title: form.title || null,
                description: form.description || null,
                image_url: form.image_url,
                media_type: form.media_type,
                link: form.link || null,
                link_text: form.link_text || null,
                is_active: form.is_active,
                position: form.position,
            };
            if (!editingId) body.type = 'carousel';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });
            if (!res.ok) {
                const err = await res.json();
                throw new Error(err.detail || 'Error guardando');
            }
            toast.success(editingId ? 'Slide actualizado' : 'Slide creado');
            resetForm();
            fetchItems();
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setSaving(false);
        }
    };

    // ─── Delete ──────────────────────────────────
    const handleDelete = async (id: number) => {
        if (!confirm('¿Eliminar este slide del carrusel?')) return;
        try {
            await fetch(`${API}/media/carousel/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            toast.success('Slide eliminado');
            fetchItems();
        } catch {
            toast.error('Error eliminando slide');
        }
    };

    // ─── Toggle Active ───────────────────────────
    const handleToggleActive = async (item: CarouselItem) => {
        try {
            await fetch(`${API}/media/carousel/${item.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ is_active: !item.is_active })
            });
            fetchItems();
            toast.success(item.is_active ? 'Slide desactivado' : 'Slide activado');
        } catch {
            toast.error('Error actualizando estado');
        }
    };

    // ─── Move position ───────────────────────────
    const handleMove = async (id: number, direction: 'up' | 'down') => {
        const idx = items.findIndex(i => i.id === id);
        if (idx < 0) return;
        const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (targetIdx < 0 || targetIdx >= items.length) return;

        const newOrder = [...items];
        [newOrder[idx], newOrder[targetIdx]] = [newOrder[targetIdx], newOrder[idx]];

        // UI Optimista: Actualizamos localmente primero
        setItems(newOrder);

        try {
            const res = await fetch(`${API}/media/carousel/reorder`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(newOrder.map(i => i.id))
            });
            if (res.ok) {
                const freshData = await res.json();
                setItems(freshData);
            } else {
                throw new Error("Error en el servidor");
            }
        } catch {
            toast.error('Error al guardar el nuevo orden');
            fetchItems(); // Revertir a los datos reales
        }
    };

    // ─── Edit ────────────────────────────────────
    const startEdit = (item: CarouselItem) => {
        setEditingId(item.id);
        setForm({
            title: item.title || '',
            description: item.description || '',
            image_url: item.image_url,
            media_type: item.media_type || 'image',
            link: item.link || '',
            link_text: item.link_text || '',
            is_active: item.is_active,
            position: item.position
        });
        setShowForm(true);
    };

    const resetForm = () => {
        setForm({ ...emptyForm, position: items.length });
        setEditingId(null);
        setShowForm(false);
    };

    // ─── Preview URL resolver ────────────────────
    const previewUrl = (url: string) => resolveImageUrl(url) || url;

    if (loading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-500">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900">Gestión de Carrusel</h2>
                    <p className="text-slate-500 mt-1">
                        Administra las imágenes y videos del carrusel de la página de inicio.
                        Cada slide puede ser una <strong>imagen</strong> o un <strong>video sin audio</strong>.
                    </p>
                </div>
                {!showForm && (
                    <Button onClick={() => { resetForm(); setShowForm(true); }}
                        className="bg-blue-600 hover:bg-blue-700 shadow-lg shadow-blue-600/20">
                        <Plus className="mr-2 h-4 w-4" /> Agregar Slide
                    </Button>
                )}
            </div>

            {/* ═══════ FORM ═══════ */}
            {showForm && (
                <Card className="border-blue-200 border-2 rounded-2xl shadow-lg animate-in slide-in-from-top-4 duration-300">
                    <CardHeader className="pb-4">
                        <CardTitle className="text-lg flex items-center gap-2">
                            {editingId ? <Pencil className="h-5 w-5 text-blue-600" /> : <Plus className="h-5 w-5 text-blue-600" />}
                            {editingId ? 'Editar Slide' : 'Nuevo Slide del Carrusel'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-5">
                        {/* Upload area */}
                        <div className="space-y-2">
                            <Label className="text-sm font-semibold text-slate-700">Archivo (Imagen o Video)</Label>
                            <div className="flex gap-4 items-start">
                                {/* Preview */}
                                <div className="w-64 h-36 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 flex-shrink-0 relative">
                                    {form.image_url ? (
                                        form.media_type === 'video' ? (
                                            <video
                                                src={previewUrl(form.image_url)}
                                                className="w-full h-full object-cover"
                                                muted autoPlay loop playsInline
                                            />
                                        ) : (
                                            // eslint-disable-next-line @next/next/no-img-element
                                            <img
                                                src={previewUrl(form.image_url)}
                                                alt="Preview"
                                                className="w-full h-full object-cover"
                                                onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                                            />
                                        )
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-300">
                                            <ImageIcon className="h-10 w-10 mb-1" />
                                            <span className="text-xs">Sin archivo</span>
                                        </div>
                                    )}
                                    {/* Badge media type */}
                                    {form.image_url && (
                                        <span className={`absolute top-2 left-2 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase ${form.media_type === 'video'
                                            ? 'bg-purple-100 text-purple-700'
                                            : 'bg-emerald-100 text-emerald-700'
                                            }`}>
                                            {form.media_type === 'video' ? <Video className="h-3 w-3 inline mr-0.5" /> : <ImageIcon className="h-3 w-3 inline mr-0.5" />}
                                            {form.media_type}
                                        </span>
                                    )}
                                </div>

                                {/* Upload button */}
                                <div className="flex-1 space-y-2">
                                    <input
                                        ref={fileRef}
                                        type="file"
                                        className="hidden"
                                        accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                                        onChange={handleFileUpload}
                                    />
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="w-full border-dashed border-blue-300 text-blue-600 hover:bg-blue-50 hover:border-blue-500"
                                        onClick={() => fileRef.current?.click()}
                                        disabled={uploading}
                                    >
                                        {uploading ? (
                                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        ) : (
                                            <Upload className="mr-2 h-4 w-4" />
                                        )}
                                        {uploading ? 'Subiendo...' : 'Seleccionar archivo'}
                                    </Button>
                                    <p className="text-[10px] text-slate-400">
                                        JPG, PNG, WebP, GIF · MP4, WebM, MOV (sin audio)
                                    </p>

                                    {/* Manual URL input */}
                                    <div className="mt-2 space-y-1">
                                        <Label className="text-xs text-slate-500">o pega una URL directa:</Label>
                                        <div className="flex gap-2">
                                            <Input
                                                value={form.image_url}
                                                onChange={e => setForm(f => ({ ...f, image_url: e.target.value }))}
                                                placeholder="/content/carousel/archivo.mp4"
                                                className="text-xs h-9"
                                            />
                                            <select
                                                value={form.media_type}
                                                onChange={e => setForm(f => ({ ...f, media_type: e.target.value }))}
                                                className="h-9 rounded-md border border-slate-200 px-2 text-xs bg-white"
                                            >
                                                <option value="image">Imagen</option>
                                                <option value="video">Video</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Title & Description */}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-sm font-semibold text-slate-700">Título (opcional)</Label>
                                <Input value={form.title}
                                    onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                                    placeholder="Texto sobre la imagen/video" className="h-10" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm font-semibold text-slate-700">Descripción (opcional)</Label>
                                <Input value={form.description}
                                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                                    placeholder="Subtítulo breve" className="h-10" />
                            </div>
                        </div>

                        {/* Link & Link Text */}
                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="space-y-1.5">
                                <Label className="text-sm font-semibold text-slate-700">Enlace (opcional)</Label>
                                <Input value={form.link}
                                    onChange={e => setForm(f => ({ ...f, link: e.target.value }))}
                                    placeholder="/shop o https://..." className="h-10" />
                            </div>
                            <div className="space-y-1.5">
                                <Label className="text-sm font-semibold text-slate-700">Texto del boton (opcional)</Label>
                                <Input value={form.link_text}
                                    onChange={e => setForm(f => ({ ...f, link_text: e.target.value }))}
                                    placeholder="Ver Ofertas" className="h-10" />
                            </div>
                        </div>

                        <div className="grid gap-4 sm:grid-cols-2 items-center">
                            <div className="space-y-1.5 font-semibold">
                                <Label className="text-sm font-semibold text-slate-700">Orden / Posición</Label>
                                <Input
                                    type="number"
                                    value={form.position}
                                    onChange={e => {
                                        const val = parseInt(e.target.value) || 0;
                                        setForm(f => ({ ...f, position: val < 0 ? 0 : val }));
                                    }}
                                    className="h-10 w-32 font-black italic text-blue-600"
                                    min={0}
                                />
                            </div>

                            <label className="flex items-center gap-2 cursor-pointer select-none mt-6">
                                <input type="checkbox" checked={form.is_active}
                                    onChange={e => setForm(f => ({ ...f, is_active: e.target.checked }))}
                                    className="rounded border-slate-300 text-blue-600 focus:ring-blue-500/30" />
                                <span className="text-sm text-slate-700 font-medium">Visible en el carrusel</span>
                            </label>
                        </div>

                        <div className="flex gap-3 pt-2">
                            <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                {editingId ? 'Actualizar' : 'Guardar'}
                            </Button>
                            <Button variant="outline" onClick={resetForm}>
                                <X className="mr-2 h-4 w-4" /> Cancelar
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* ═══════ ITEMS LIST ═══════ */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                {items.length === 0 ? (
                    <div className="p-12 text-center">
                        <ImageIcon className="h-16 w-16 text-slate-200 mx-auto mb-4" />
                        <h3 className="text-xl font-bold text-slate-700">Sin slides en el carrusel</h3>
                        <p className="text-slate-400 mt-2">Agrega imágenes o videos para el carrusel de inicio</p>
                    </div>
                ) : (
                    <ul className="divide-y divide-slate-100">
                        {items.map((item, idx) => (
                            <li key={item.id}
                                className={`p-4 flex items-center gap-4 transition-colors ${item.is_active ? 'hover:bg-slate-50' : 'bg-slate-50/50 opacity-60'
                                    }`}
                            >
                                {/* Position & Sort Advanced */}
                                <div className="flex flex-col items-center justify-center p-2 bg-slate-50 rounded-2xl border border-slate-100 gap-1 flex-shrink-0 min-w-[50px]">
                                    <button
                                        onClick={() => handleMove(item.id, 'up')}
                                        disabled={idx === 0}
                                        className="w-10 h-10 flex items-center justify-center bg-white rounded-xl border border-slate-200 text-blue-600 hover:bg-blue-600 hover:text-white disabled:opacity-20 shadow-sm transition-all active:scale-90"
                                    >
                                        <ArrowUp className="h-6 w-6" />
                                    </button>

                                    <button
                                        onClick={() => handleMove(item.id, 'down')}
                                        disabled={idx === items.length - 1}
                                        className="w-10 h-10 flex items-center justify-center bg-white rounded-xl border border-slate-200 text-blue-600 hover:bg-blue-600 hover:text-white disabled:opacity-20 shadow-sm transition-all active:scale-90"
                                    >
                                        <ArrowDown className="h-6 w-6" />
                                    </button>
                                </div>

                                {/* Preview thumbnail */}
                                <div className="relative w-44 h-24 rounded-xl overflow-hidden shadow-sm flex-shrink-0 bg-slate-100">
                                    {(item.media_type === 'video') ? (
                                        <video
                                            src={previewUrl(item.image_url)}
                                            className="w-full h-full object-cover"
                                            muted loop playsInline
                                            onMouseOver={e => (e.target as HTMLVideoElement).play()}
                                            onMouseOut={e => { const v = e.target as HTMLVideoElement; v.pause(); v.currentTime = 0; }}
                                        />
                                    ) : (
                                        // eslint-disable-next-line @next/next/no-img-element
                                        <img
                                            src={previewUrl(item.image_url)}
                                            alt={item.title || 'Slide'}
                                            className="w-full h-full object-cover"
                                        />
                                    )}
                                    {/* Type badge */}
                                    <span className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase ${item.media_type === 'video'
                                        ? 'bg-purple-500/90 text-white'
                                        : 'bg-emerald-500/90 text-white'
                                        }`}>
                                        {item.media_type === 'video' ? '▶ Video' : '🖼 Imagen'}
                                    </span>
                                </div>

                                {/* Info */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-1">
                                        <span className="shrink-0 px-2 py-0.5 bg-blue-100 text-blue-700 text-[10px] font-black rounded-md uppercase italic tracking-widest">
                                            #{idx + 1}
                                        </span>
                                        <h3 className="text-sm font-semibold text-slate-900 truncate">
                                            {item.title || '(Sin título)'}
                                        </h3>
                                        {!item.is_active && (
                                            <span className="px-2 py-0.5 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-full">
                                                OCULTO
                                            </span>
                                        )}
                                    </div>
                                    {item.description && (
                                        <p className="text-slate-400 text-xs mt-0.5 line-clamp-1">{item.description}</p>
                                    )}
                                    <div className="flex items-center gap-2 mt-1.5">
                                        {item.link && (
                                            <span className="text-[10px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded font-medium flex items-center gap-1">
                                                <ExternalLink className="h-2.5 w-2.5" /> {item.link}
                                            </span>
                                        )}
                                    </div>
                                </div>

                                {/* Actions */}
                                <div className="flex items-center gap-2 flex-shrink-0">
                                    <button onClick={() => handleToggleActive(item)}
                                        className={`p-2 rounded-lg border transition ${item.is_active
                                            ? 'text-emerald-500 border-emerald-200 hover:bg-emerald-50'
                                            : 'text-slate-400 border-slate-200 hover:bg-slate-50'
                                            }`}
                                        title={item.is_active ? 'Desactivar' : 'Activar'}>
                                        {item.is_active ? <Eye className="h-4 w-4" /> : <EyeOff className="h-4 w-4" />}
                                    </button>
                                    <button onClick={() => startEdit(item)}
                                        className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-blue-600 hover:border-blue-200 hover:bg-blue-50 transition"
                                        title="Editar">
                                        <Pencil className="h-4 w-4" />
                                    </button>
                                    <button onClick={() => handleDelete(item.id)}
                                        className="p-2 rounded-lg border border-slate-200 text-slate-400 hover:text-red-600 hover:border-red-200 hover:bg-red-50 transition"
                                        title="Eliminar">
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}
