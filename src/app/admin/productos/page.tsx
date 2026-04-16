"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    Package, Plus, Search, Percent, Loader2, Edit, Trash2, DollarSign, ChevronDown, ChevronUp,
    MessageSquare, Star, Settings
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SmartProductImage } from "@/components/ui/image-uploader";
import { MultiImageUploader } from "@/components/ui/multi-image-uploader";

interface Category {
    category_id: number;
    name: string;
}

interface ProductImageItem {
    id?: number;
    image_url: string;
    sort_order: number;
    alt_text?: string;
    _isNew?: boolean;
}

interface Product {
    id: number;
    sku: string;
    barcode?: string;
    name: string;
    description: string;
    price: number;
    cost: number;
    stock: number;
    min_stock: number;
    category_id?: number;
    image_url?: string;
    is_offer: boolean;
    offer_price?: number;
    is_active: boolean;
    images?: ProductImageItem[];
    weight_kg?: number;
    width_cm?: number;
    height_cm?: number;
    depth_cm?: number;
    unit_of_measure?: string;
    sizes?: string;
    has_iva?: boolean;
}

export default function AdminProductsPage() {
    const { token } = useAuthStore();
    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
    const [editingImages, setEditingImages] = useState<ProductImageItem[]>([]);
    const [isBulkDialogOpen, setIsBulkDialogOpen] = useState(false);
    const [bulkFile, setBulkFile] = useState<File | null>(null);
    const [uploadingBulk, setUploadingBulk] = useState(false);

    const [stockStatus, setStockStatus] = useState("all");
    const [showInactive, setShowInactive] = useState(true);
    const router = useRouter(); // Asegúrate de que useRouter esté importado de next/navigation si es un Client Component convencional pero aquí lo usamos para detectar el query param (en NextJS13+ conviene usar searchParams)
    
    // Al cargar, verificar si hay que abrir el bulk automáticamente
    useEffect(() => {
        if (typeof window !== 'undefined') {
            const params = new URLSearchParams(window.location.search);
            if (params.get('open_bulk') === 'true') {
                setIsBulkDialogOpen(true);
            }
        }
    }, []);

    // Resumen global
    const [summary, setSummary] = useState({ active: 0, inactive: 0, total: 0 });

    // Paginación
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const LIMIT = 50;

    const fetchData = async (p = 0) => {
        setLoading(true);
        try {
            const skip = p * LIMIT;
            let url = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/?include_inactive=${showInactive}&skip=${skip}&limit=${LIMIT}`;

            if (stockStatus !== "all") {
                url += `&stock_status=${stockStatus}`;
            }

            if (searchTerm) {
                url += `&search=${encodeURIComponent(searchTerm)}`;
            }

            const headers = { "Authorization": `Bearer ${token}` };
            const [pRes, cRes, sRes] = await Promise.all([
                fetch(url, { headers }),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/`, { headers }),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/summary`, { headers })
            ]);

            if (!pRes.ok) {
                const errorData = await pRes.json().catch(() => ({}));
                console.warn("Advertencia productos:", errorData);
                throw new Error("Failed to fetch products");
            }
            if (!cRes.ok) {
                console.warn("Advertencia categorias:", cRes.status);
                throw new Error("Failed to fetch categories");
            }
            if (!sRes.ok) {
                console.warn("Advertencia resumen:", sRes.status);
                // No lanzamos error para no bloquear todo si falla solo el resumen
            }

            const data = await pRes.json();
            const cats = await cRes.json();
            const summ = sRes.ok ? await sRes.json() : { active: 0, inactive: 0, total: 0 };

            const productsList = data.products || [];
            setProducts(productsList);
            setCategories(cats);
            setSummary(summ);
            setHasMore(productsList.length === LIMIT);
        } catch (error) {
            console.error("Fetch error:", error);
            toast.error("Error al cargar datos");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchData(page);
    }, [token, page, stockStatus, showInactive]);

    const openNew = () => {
        setEditingProduct({
            name: "", sku: "", price: 0, cost: 0, stock: 0, min_stock: 5,
            is_active: true, is_offer: false, has_iva: false,
            weight_kg: 0, width_cm: 0, height_cm: 0, depth_cm: 0, unit_of_measure: "Pieza"
        });
        setEditingImages([]);
        setIsDialogOpen(true);
    };

    const openEdit = async (p: Product) => {
        setEditingProduct({ ...p });
        setEditingImages(p.images || []);
        setIsDialogOpen(true);
        // Cargar imágenes desde el server si el producto tiene ID
        if (p.id) {
            try {
                const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/${p.id}/images`);
                if (res.ok) {
                    const imgs = await res.json();
                    setEditingImages(imgs);
                }
            } catch { }
        }
    };

    const handleSave = async () => {
        if (!editingProduct?.name || !editingProduct?.sku || !editingProduct?.price) {
            toast.error("Nombre, SKU y Precio son obligatorios");
            return;
        }
        setSaving(true);
        const isEditing = !!editingProduct.id;
        const method = isEditing ? "PUT" : "POST";
        const url = isEditing
            ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/${editingProduct.id}`
            : `${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/`;

        // Establecer image_url de la imagen principal (primera del array)
        const mainImageUrl = editingImages.length > 0 ? editingImages[0].image_url : editingProduct.image_url || null;

        // Limpiar payload: solo campos que el schema acepta
        const payload: Record<string, any> = {
            sku: editingProduct.sku,
            barcode: editingProduct.barcode || null,
            name: editingProduct.name,
            description: editingProduct.description || null,
            price: editingProduct.price,
            cost: editingProduct.cost || null,
            stock: editingProduct.stock ?? 0,
            min_stock: editingProduct.min_stock ?? 5,
            category_id: editingProduct.category_id || null,
            image_url: mainImageUrl,
            is_offer: editingProduct.is_offer || false,
            offer_price: editingProduct.is_offer ? (editingProduct.offer_price || null) : null,
            is_active: editingProduct.is_active ?? true,
            weight_kg: editingProduct.weight_kg || null,
            width_cm: editingProduct.width_cm || null,
            height_cm: editingProduct.height_cm || null,
            depth_cm: editingProduct.depth_cm || null,
            unit_of_measure: editingProduct.unit_of_measure || null,
            sizes: editingProduct.sizes || null,
            has_iva: editingProduct.has_iva || false,
        };

        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                const savedProduct = await res.json();

                // Si es producto NUEVO, vincular las imágenes subidas
                if (!isEditing && editingImages.length > 0) {
                    for (let i = 0; i < editingImages.length; i++) {
                        const img = editingImages[i];
                        try {
                            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/${savedProduct.id}/images`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                    image_url: img.image_url,
                                    sort_order: i,
                                }),
                            });
                        } catch { /* ignorar error individual */ }
                    }
                }

                toast.success(isEditing ? "Producto actualizado ✓" : "Producto creado ✓");
                setIsDialogOpen(false);
                fetchData();
            } else {
                const e = await res.json();
                toast.error(e.detail || "Error al guardar");
            }
        } catch {
            toast.error("Error de conexión");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number, name: string) => {
        if (!confirm(`¿Desactivar "${name}"?`)) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) { toast.success("Producto desactivado"); fetchData(); }
        } catch { toast.error("Error al desactivar"); }
    };

    const filtered = products.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchTerm.toLowerCase())
    );
    // Helper para colores de stock
    const getStockStatus = (stock: number, minStock: number = 5) => {
        if (stock === 0) return { label: "Sin Stock", class: "bg-red-50 text-red-600 border-red-100 dark:bg-red-950/20 dark:text-red-400 dark:border-red-900/30" };
        if (stock <= minStock) return { label: "Stock Bajo", class: "bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900/30" };
        return { label: "En Stock", class: "bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30" };
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 sm:p-3 bg-blue-600 rounded-xl sm:rounded-2xl shadow-lg shadow-blue-100 flex-shrink-0">
                        <Package className="h-5 w-5 sm:h-6 sm:w-6 text-white" />
                    </div>
                    <div className="min-w-0">
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight truncate">Gestión de Productos</h1>
                        <p className="text-slate-500 text-xs sm:text-sm">
                            {summary.active} activos · {summary.inactive} inactivos · {summary.total} total
                        </p>
                    </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto mt-4 sm:mt-0">
                    {(useAuthStore.getState().user?.role === 'webmaster' || useAuthStore.getState().hasPermission('bulk_upload:execute')) && (
                        <Button
                            variant="outline"
                            onClick={() => setIsBulkDialogOpen(true)}
                            className="h-10 sm:h-11 px-4 sm:px-6 rounded-xl border-slate-200 text-slate-600 font-bold hover:bg-slate-50"
                        >
                            <Plus className="mr-2 h-5 w-5" /> Carga Masiva
                        </Button>
                    )}
                    <Button onClick={openNew} className="bg-blue-600 hover:bg-blue-700 h-10 sm:h-11 px-4 sm:px-6 rounded-xl shadow-lg shadow-blue-100 font-bold">
                        <Plus className="mr-2 h-5 w-5" /> Nuevo Producto
                    </Button>
                </div>
            </div>

            {/* Tabla */}
            <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden rounded-[2rem]">
                <CardHeader className="bg-white border-b border-slate-50 p-4 sm:p-6">
                    <div className="flex flex-col md:flex-row gap-4 justify-between">
                        <div className="relative w-full max-w-sm">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <Input
                                className="pl-10 h-10 sm:h-11 bg-slate-50 border-none rounded-xl text-sm"
                                placeholder="Buscar por nombre o SKU..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && fetchData(0)}
                            />
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="flex items-center gap-2">
                                <Label className="text-xs font-bold text-slate-400 uppercase">Inventario:</Label>
                                <select
                                    value={stockStatus}
                                    onChange={e => setStockStatus(e.target.value)}
                                    className="h-9 rounded-xl border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-600 focus:ring-2 focus:ring-blue-500/20 outline-none"
                                >
                                    <option value="all">Todo el Stock</option>
                                    <option value="low">⚠️ Bajo Stock</option>
                                    <option value="out">❌ Sin Stock</option>
                                    <option value="normal">✅ Stock Normal</option>
                                </select>
                            </div>

                            <div className="flex items-center gap-2">
                                <Label className="text-xs font-bold text-slate-400 uppercase">Mostrar Inactivos:</Label>
                                <input
                                    type="checkbox"
                                    checked={showInactive}
                                    onChange={e => setShowInactive(e.target.checked)}
                                    className="h-5 w-5 accent-blue-600 cursor-pointer"
                                />
                            </div>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="p-0 overflow-x-auto">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead className="font-bold text-slate-700 px-4 sm:px-6">Producto</TableHead>
                                    <TableHead className="font-bold text-slate-700 hidden sm:table-cell">Stock</TableHead>
                                    <TableHead className="font-bold text-slate-700">Precio</TableHead>
                                    <TableHead className="font-bold text-slate-700 hidden md:table-cell">Estado</TableHead>
                                    <TableHead className="font-bold text-slate-700 text-right px-4 sm:px-6">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filtered.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="text-center py-16 text-slate-400">
                                            No se encontraron productos
                                        </TableCell>
                                    </TableRow>
                                ) : filtered.map((p) => (
                                    <TableRow key={p.id} className={`hover:bg-slate-50/50 transition-colors ${!p.is_active ? "opacity-50" : ""}`}>
                                        <TableCell className="px-4 sm:px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl bg-slate-100 overflow-hidden flex-shrink-0">
                                                    <SmartProductImage
                                                        imageUrl={p.image_url}
                                                        alt={p.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-bold text-slate-900 leading-tight text-sm sm:text-base truncate max-w-[120px] sm:max-w-none">{p.name}</p>
                                                    <p className="text-[10px] sm:text-xs font-mono text-slate-400 uppercase tracking-wider">{p.sku}</p>
                                                    <div className="sm:hidden mt-1 flex gap-1">
                                                        <Badge variant="outline" className={`text-[10px] h-4 px-1.5 font-bold ${getStockStatus(p.stock, p.min_stock).class}`}>
                                                            S: {p.stock}
                                                        </Badge>
                                                        {!p.is_active && <Badge variant="outline" className="text-[10px] h-4 px-1.5 bg-slate-50 text-slate-500 border-slate-200">Inactivo</Badge>}
                                                    </div>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden sm:table-cell">
                                            <Badge variant="outline" className={`rounded-xl px-2.5 py-1 font-bold ${getStockStatus(p.stock, p.min_stock).class}`}>
                                                {p.stock} unid.
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex flex-col">
                                                <span className={`font-bold ${p.is_offer ? "text-xs text-slate-400 line-through" : "text-slate-900"}`}>
                                                    ${p.price.toLocaleString()}
                                                </span>
                                                {p.is_offer && p.offer_price && (
                                                    <span className="text-red-600 font-extrabold text-sm">
                                                        ${p.offer_price.toLocaleString()}
                                                    </span>
                                                )}
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden md:table-cell">
                                            {p.is_active
                                                ? <Badge className="bg-green-100 text-green-700 border-green-200">Activo</Badge>
                                                : <Badge variant="outline" className="text-slate-400 border-slate-200">Inactivo</Badge>
                                            }
                                            {p.is_offer && (
                                                <Badge className="ml-1.5 bg-orange-100 text-orange-700 border-orange-200 text-[10px]">Oferta</Badge>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right px-4 sm:px-6 space-x-1 sm:space-x-2">
                                            <Button
                                                variant="ghost" size="sm"
                                                onClick={() => openEdit(p)}
                                                className="hover:bg-blue-50 text-blue-600 rounded-lg"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            {p.is_active && (
                                                <Button
                                                    variant="ghost" size="sm"
                                                    onClick={() => handleDelete(p.id, p.name)}
                                                    className="hover:bg-red-50 text-red-600 rounded-lg"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    )}
                </CardContent>
                {/* Paginación */}
                {!loading && (products.length > 0 || page > 0) && (
                    <div className="p-6 bg-white border-t border-slate-100 flex items-center justify-between">
                        <div className="text-sm text-slate-500">
                            Mostrando <span className="font-bold">{products.length}</span> productos
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page === 0}
                                onClick={() => setPage(p => p - 1)}
                                className="rounded-xl px-4"
                            >
                                Anterior
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!hasMore}
                                onClick={() => setPage(p => p + 1)}
                                className="rounded-xl px-4"
                            >
                                Siguiente
                            </Button>
                        </div>
                    </div>
                )}
            </Card>

            {/* ── DIALOG EDICIÓN/CREACIÓN ─────────────────────────── */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[1000px] rounded-[2.5rem] p-0 overflow-hidden gap-0 bg-white">
                    {/* Header oscuro */}
                    <div className="bg-slate-900 p-7 text-white">
                        <DialogTitle className="text-2xl font-black">
                            {editingProduct?.id ? "✏️ Editar Producto" : "➕ Nuevo Producto"}
                        </DialogTitle>
                        <DialogDescription className="text-slate-400 mt-1">
                            {editingProduct?.id ? `Modificando: ${editingProduct.name}` : "Completa la info del nuevo artículo"}
                        </DialogDescription>
                    </div>

                    {/* Tabs de Navegación del Producto */}
                    <Tabs defaultValue="general" className="w-full">
                        <div className="bg-slate-50 border-b border-slate-200 px-7">
                            <TabsList className="bg-transparent h-14 p-0 gap-8">
                                <TabsTrigger value="general" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none font-bold text-xs uppercase tracking-widest text-slate-500 data-[state=active]:text-blue-600 px-1">
                                    Información General
                                </TabsTrigger>
                                <TabsTrigger value="reviews" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none font-bold text-xs uppercase tracking-widest text-slate-400 px-1 flex items-center gap-2">
                                    <MessageSquare className="h-3 w-3" /> Reseñas
                                    <Badge variant="outline" className="text-[8px] bg-slate-100 font-black">Próximamente</Badge>
                                </TabsTrigger>
                                <TabsTrigger value="ratings" className="h-full rounded-none border-b-2 border-transparent data-[state=active]:border-blue-600 data-[state=active]:bg-transparent data-[state=active]:shadow-none font-bold text-xs uppercase tracking-widest text-slate-400 px-1 flex items-center gap-2">
                                    <Star className="h-3 w-3" /> Calificaciones
                                    <Badge variant="outline" className="text-[8px] bg-slate-100 font-black">Próximamente</Badge>
                                </TabsTrigger>
                            </TabsList>
                        </div>

                        {/* Body scrollable */}
                        <div className="overflow-y-auto max-h-[70vh]">
                            <TabsContent value="general" className="m-0 focus-visible:ring-0">
                                <div className="p-7 grid grid-cols-1 lg:grid-cols-3 gap-8">

                                    {/* ── Columna Principal: Datos (2/3) ── */}
                                    <div className="lg:col-span-2 space-y-6">

                                        {/* Fila 1: Títulos y Básico */}
                                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                            <div className="md:col-span-3 space-y-2">
                                                <Label className="text-xs font-bold text-slate-500 uppercase">Nombre del Producto *</Label>
                                                <Input
                                                    placeholder="Ej. Kit de Resinas Filtek"
                                                    className="h-12 text-base font-medium rounded-xl border-slate-200 focus:ring-blue-600/20"
                                                    value={editingProduct?.name || ""}
                                                    onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold text-slate-500 uppercase">Cód. Barras (EAN/UPC)</Label>
                                                <Input
                                                    placeholder="750123456789"
                                                    className="rounded-xl border-slate-200"
                                                    value={editingProduct?.barcode || ""}
                                                    onChange={e => setEditingProduct({ ...editingProduct, barcode: e.target.value })}
                                                />
                                            </div>
                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold text-slate-500 uppercase">SKU / Código *</Label>
                                                <Input
                                                    placeholder="PROD-001"
                                                    className="rounded-xl border-slate-200"
                                                    value={editingProduct?.sku || ""}
                                                    onChange={e => setEditingProduct({ ...editingProduct, sku: e.target.value.toUpperCase() })}
                                                />
                                            </div>
                                            <div className="md:col-span-2 space-y-2">
                                                <Label className="text-xs font-bold text-slate-500 uppercase">Categoría</Label>
                                                <select
                                                    className="w-full h-10 rounded-xl border border-slate-200 bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                                                    value={editingProduct?.category_id || ""}
                                                    onChange={e => setEditingProduct({ ...editingProduct, category_id: e.target.value ? parseInt(e.target.value) : undefined })}
                                                >
                                                    <option value="">Sin categoría</option>
                                                    {categories.map(c => (
                                                        <option key={c.category_id} value={c.category_id}>{c.name}</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>

                                        {/* Fila 2: Finanzas vs Logística (Compacto) */}
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                            {/* Bloque Financiero e Inventario */}
                                            <div className="p-5 bg-slate-50/98 rounded-[2rem] border border-slate-100 space-y-4">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <div className="p-1.5 bg-green-100 rounded-lg">
                                                        <DollarSign className="h-3.5 w-3.5 text-green-600" />
                                                    </div>
                                                    <h4 className="font-bold text-slate-700 text-xs uppercase tracking-wider">Finanzas e Inventario</h4>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-1.5">
                                                        <Label className="text-[11px] text-slate-500">Precio Venta</Label>
                                                        <Input
                                                            type="number" min="0" step="0.01"
                                                            className="h-9 rounded-lg border-slate-200 font-bold text-blue-700"
                                                            value={editingProduct?.price || ""}
                                                            onChange={e => setEditingProduct({ ...editingProduct, price: parseFloat(e.target.value) || 0 })}
                                                        />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label className="text-[11px] text-slate-500">Costo Interno</Label>
                                                        <Input
                                                            type="number" min="0" step="0.01"
                                                            className="h-9 rounded-lg border-slate-200 text-slate-600"
                                                            value={editingProduct?.cost ?? ""}
                                                            onChange={e => setEditingProduct({ ...editingProduct, cost: parseFloat(e.target.value) || 0 })}
                                                        />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label className="text-[11px] text-slate-500">Stock Actual</Label>
                                                        <Input
                                                            type="number" min="0"
                                                            className="h-9 rounded-lg border-slate-200"
                                                            value={editingProduct?.stock ?? ""}
                                                            onChange={e => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) || 0 })}
                                                        />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label className="text-[11px] text-slate-500">Stock Mínimo</Label>
                                                        <Input
                                                            type="number" min="0"
                                                            className="h-9 rounded-lg border-slate-200"
                                                            value={editingProduct?.min_stock ?? ""}
                                                            onChange={e => setEditingProduct({ ...editingProduct, min_stock: parseInt(e.target.value) || 5 })}
                                                        />
                                                    </div>
                                                </div>

                                                {/* Bloque IVA y Precio Final */}
                                                <div className="grid grid-cols-2 gap-4 items-end pt-2 border-t border-slate-200/50">
                                                    <div className="flex items-center gap-3 p-2 bg-white rounded-xl border border-slate-200">
                                                        <input
                                                            type="checkbox"
                                                            checked={editingProduct?.has_iva || false}
                                                            onChange={e => setEditingProduct({ ...editingProduct, has_iva: e.target.checked })}
                                                            className="h-5 w-5 accent-blue-600 cursor-pointer"
                                                        />
                                                        <Label className="text-xs font-bold text-slate-700 cursor-pointer">Aplicar IVA (16%)</Label>
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label className="text-[11px] text-slate-500 font-bold">Precio Final (Inc. IVA)</Label>
                                                        <div className="h-9 px-3 bg-blue-600 text-white rounded-lg flex items-center font-black text-sm shadow-inner shadow-blue-800/20">
                                                            ${(() => {
                                                                const base = editingProduct?.is_offer ? (editingProduct?.offer_price || 0) : (editingProduct?.price || 0);
                                                                const total = editingProduct?.has_iva ? base * 1.16 : base;
                                                                return total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
                                                            })()}
                                                        </div>
                                                    </div>
                                                </div>

                                                {/* Switch de Oferta integrado */}
                                                <div className={`p-3 rounded-xl border transition-all ${editingProduct?.is_offer ? "bg-orange-50 border-orange-200" : "bg-white border-slate-200"}`}>
                                                    <div className="flex items-center justify-between mb-2">
                                                        <Label className="text-[11px] font-bold flex items-center gap-1.5 text-orange-700">
                                                            <Percent className="h-3 w-3" /> Aplicar Oferta
                                                        </Label>
                                                        <input
                                                            type="checkbox"
                                                            checked={editingProduct?.is_offer || false}
                                                            onChange={e => setEditingProduct({ ...editingProduct, is_offer: e.target.checked })}
                                                            className="h-4 w-4 accent-orange-600 cursor-pointer"
                                                        />
                                                    </div>
                                                    {editingProduct?.is_offer && (
                                                        <div className="animate-in fade-in slide-in-from-top-1">
                                                            <Input
                                                                type="number" min="0" step="0.01"
                                                                placeholder="Precio especial"
                                                                className="h-8 text-xs border-orange-200 bg-white font-black text-orange-600"
                                                                value={editingProduct?.offer_price || ""}
                                                                onChange={e => setEditingProduct({ ...editingProduct, offer_price: parseFloat(e.target.value) || 0 })}
                                                            />
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Bloque Logístico y Dimensiones */}
                                            <div className="p-5 bg-blue-50/98 rounded-[2rem] border border-blue-100 space-y-4">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <div className="p-1.5 bg-blue-100 rounded-lg">
                                                        <Package className="h-3.5 w-3.5 text-blue-600" />
                                                    </div>
                                                    <h4 className="font-bold text-blue-800 text-xs uppercase tracking-wider">Logística y Medidas</h4>
                                                </div>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <div className="space-y-1.5">
                                                        <Label className="text-[11px] text-blue-700">Peso (kg)</Label>
                                                        <Input
                                                            type="number" step="0.01"
                                                            className="h-9 rounded-lg border-blue-200/50"
                                                            value={editingProduct?.weight_kg ?? ""}
                                                            onChange={e => setEditingProduct({ ...editingProduct, weight_kg: parseFloat(e.target.value) || 0 })}
                                                        />
                                                    </div>
                                                    <div className="space-y-1.5">
                                                        <Label className="text-[11px] text-blue-700">Unidad medida</Label>
                                                        <Input
                                                            placeholder="Pz, Caja, etc."
                                                            className="h-9 rounded-lg border-blue-200/50"
                                                            value={editingProduct?.unit_of_measure || ""}
                                                            onChange={e => setEditingProduct({ ...editingProduct, unit_of_measure: e.target.value })}
                                                        />
                                                    </div>
                                                </div>

                                                <div className="space-y-1.5">
                                                    <Label className="text-[10px] text-blue-600 font-bold uppercase">Dimensiones del Empaque (cm)</Label>
                                                    <div className="grid grid-cols-3 gap-2">
                                                        <div className="space-y-1">
                                                            <Label className="text-[9px] text-slate-400">Ancho</Label>
                                                            <Input
                                                                type="number" step="0.1"
                                                                className="h-8 text-xs rounded-lg border-blue-200/50"
                                                                value={editingProduct?.width_cm ?? ""}
                                                                onChange={e => setEditingProduct({ ...editingProduct, width_cm: parseFloat(e.target.value) || 0 })}
                                                            />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <Label className="text-[9px] text-slate-400">Alto</Label>
                                                            <Input
                                                                type="number" step="0.1"
                                                                className="h-8 text-xs rounded-lg border-blue-200/50"
                                                                value={editingProduct?.height_cm ?? ""}
                                                                onChange={e => setEditingProduct({ ...editingProduct, height_cm: parseFloat(e.target.value) || 0 })}
                                                            />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <Label className="text-[9px] text-slate-400">Fondo</Label>
                                                            <Input
                                                                type="number" step="0.1"
                                                                className="h-8 text-xs rounded-lg border-blue-200/50"
                                                                value={editingProduct?.depth_cm ?? ""}
                                                                onChange={e => setEditingProduct({ ...editingProduct, depth_cm: parseFloat(e.target.value) || 0 })}
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                                <div className="text-[10px] text-blue-400 italic bg-white rounded-lg border border-blue-100/50 text-center">
                                                    * Datos necesarios para el cálculo de envío automático.
                                                </div>
                                            </div>
                                        </div>

                                    </div>

                                    {/* ── Columna Lateral: Imágenes (1/3) ── */}
                                    <div className="space-y-6">
                                        <div className="bg-slate-50 p-5 rounded-[2rem] border border-slate-100 space-y-4">
                                            <h4 className="text-xs font-bold text-slate-500 uppercase flex items-center gap-2">
                                                📸 Galería de Imágenes
                                            </h4>
                                            <MultiImageUploader
                                                productId={editingProduct?.id}
                                                images={editingImages}
                                                onChange={setEditingImages}
                                                maxImages={10}
                                            />
                                            <p className="text-[10px] text-slate-400 text-center">La primera imagen será la principal del producto.</p>
                                        </div>

                                        {/* Estado activo */}
                                        <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
                                            <div className="flex flex-col">
                                                <Label className="font-bold text-slate-700">Estatus Visible</Label>
                                                <span className="text-[10px] text-slate-400">¿Mostrar este producto en la tienda?</span>
                                            </div>
                                            <input
                                                type="checkbox"
                                                checked={editingProduct?.is_active ?? true}
                                                onChange={e => setEditingProduct({ ...editingProduct, is_active: e.target.checked })}
                                                className="h-6 w-6 accent-blue-600 cursor-pointer"
                                            />
                                        </div>

                                        {/* Secciones movidas al lado derecho */}
                                        <div className="space-y-4 pt-2">
                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold text-slate-500 uppercase">Tallas Disponibles</Label>
                                                <Input
                                                    placeholder="Ej. XS, S, M, L, XL, XXL"
                                                    className="h-11 rounded-xl border-slate-200 bg-white"
                                                    value={editingProduct?.sizes || ""}
                                                    onChange={e => setEditingProduct({ ...editingProduct, sizes: e.target.value })}
                                                />
                                                <p className="text-[10px] text-slate-400 italic">Separa las tallas por comas.</p>
                                            </div>

                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold text-slate-500 uppercase">Descripción detallada</Label>
                                                <textarea
                                                    className="w-full min-h-[200px] rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-600/20"
                                                    placeholder="Escribe aquí las características, materiales o instrucciones del producto..."
                                                    value={editingProduct?.description || ""}
                                                    onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </TabsContent>

                            <TabsContent value="reviews" className="m-0 h-[50vh] flex flex-col items-center justify-center p-10 text-center">
                                <div className="w-20 h-20 bg-slate-100 rounded-[2rem] flex items-center justify-center mb-6">
                                    <MessageSquare className="h-10 w-10 text-slate-300" />
                                </div>
                                <h3 className="text-xl font-black text-slate-900 uppercase italic">Módulo de Reseñas</h3>
                                <p className="text-slate-500 max-w-sm mt-2 font-medium">
                                    Esta sección te permitirá gestionar los comentarios de tus clientes. Estamos trabajando en la sincronización con la base de datos.
                                </p>
                                <div className="mt-8 px-6 py-3 bg-blue-50 text-blue-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-blue-100">
                                    Estado: En Desarrollo
                                </div>
                            </TabsContent>

                            <TabsContent value="ratings" className="m-0 h-[50vh] flex flex-col items-center justify-center p-10 text-center">
                                <div className="w-20 h-20 bg-slate-100 rounded-[2rem] flex items-center justify-center mb-6">
                                    <Star className="h-10 w-10 text-slate-300" />
                                </div>
                                <h3 className="text-xl font-black text-slate-900 uppercase italic">Sistema de Calificación</h3>
                                <p className="text-slate-500 max-w-sm mt-2 font-medium">
                                    Aquí verás el promedio de estrellas de este producto y el feedback detallado por cada venta concretada.
                                </p>
                                <div className="mt-8 px-6 py-3 bg-amber-50 text-amber-600 text-[10px] font-black uppercase tracking-[0.2em] rounded-full border border-amber-100">
                                    Estado: Diseño Prototipo
                                </div>
                            </TabsContent>
                        </div>
                    </Tabs>

                    {/* Footer */}
                    <div className="p-5 border-t bg-white flex justify-end gap-3">
                        <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-xl px-6">
                            Cancelar
                        </Button>
                        <Button
                            onClick={handleSave}
                            disabled={saving}
                            className="bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl px-10 h-11 shadow-lg"
                        >
                            {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                            {editingProduct?.id ? "Guardar Cambios" : "Crear Producto"}
                        </Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* ── DIALOG CARGA MASIVA ────────────────────────────── */}
            <Dialog open={isBulkDialogOpen} onOpenChange={setIsBulkDialogOpen}>
                <DialogContent className="sm:max-w-[500px] rounded-[2rem] p-0 overflow-hidden bg-white">
                    <div className="bg-slate-900 p-6 text-white text-center">
                        <DialogTitle className="text-xl font-black">📦 Carga Masiva de Productos</DialogTitle>
                        <DialogDescription className="text-slate-400">Sube un archivo Excel para actualizar o crear productos en lote.</DialogDescription>
                    </div>
                    <div className="p-8 space-y-6">
                        <div className="space-y-4">
                            <h4 className="text-sm font-bold text-slate-700">1. Descarga la plantilla</h4>
                            <p className="text-xs text-slate-500">Usa nuestro formato oficial para asegurar que los datos se carguen correctamente.</p>
                            <Button
                                variant="outline"
                                className="w-full rounded-xl border-blue-200 text-blue-600 font-bold"
                                onClick={() => {
                                    const a = document.createElement('a');
                                    a.href = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/bulk-upload/template`;
                                    a.setAttribute("download", "template_productos.xlsx");
                                    document.body.appendChild(a);
                                    a.click();
                                    document.body.removeChild(a);
                                }}
                            >
                                Descargar Plantilla Excel
                            </Button>
                        </div>

                        <div className="space-y-4 pt-4 border-t">
                            <h4 className="text-sm font-bold text-slate-700">2. Sube tu archivo</h4>
                            <div className="border-2 border-dashed border-slate-200 rounded-2xl p-6 text-center hover:border-blue-400 transition-colors cursor-pointer group" onClick={() => document.getElementById("bulk-file-input")?.click()}>
                                <input
                                    id="bulk-file-input"
                                    type="file"
                                    accept=".xlsx, .xls"
                                    className="hidden"
                                    onChange={(e) => setBulkFile(e.target.files?.[0] || null)}
                                />
                                <div className="flex flex-col items-center">
                                    <Package className={`h-10 w-10 mb-2 ${bulkFile ? "text-green-500" : "text-slate-300 group-hover:text-blue-500"}`} />
                                    <span className="text-sm font-medium text-slate-600">
                                        {bulkFile ? bulkFile.name : "Selecciona un archivo Excel"}
                                    </span>
                                </div>
                            </div>
                        </div>

                        <div className="flex gap-2 pt-4">
                            <Button variant="ghost" className="flex-1 rounded-xl" onClick={() => setIsBulkDialogOpen(false)}>Cancelar</Button>
                            <Button
                                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl"
                                disabled={!bulkFile || uploadingBulk}
                                onClick={async () => {
                                    if (!bulkFile) return;
                                    setUploadingBulk(true);
                                    const formData = new FormData();
                                    formData.append("file", bulkFile);

                                    try {
                                        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/bulk-upload/bulk-upload`, {
                                            method: "POST",
                                            headers: { "Authorization": `Bearer ${token}` },
                                            body: formData
                                        });

                                        if (res.ok) {
                                            const result = await res.json();
                                            toast.success(`Éxito: ${result.added} creados, ${result.updated} actualizados.`);
                                            if (result.errors?.length > 0) {
                                                console.error("Errores:", result.errors);
                                                toast.warning(`Hubo erores en ${result.errors.length} filas.`);
                                            }
                                            setIsBulkDialogOpen(false);
                                            setBulkFile(null);
                                            fetchData();
                                        } else {
                                            const err = await res.json();
                                            toast.error(err.detail || "Error al subir archivo");
                                        }
                                    } catch {
                                        toast.error("Error de conexión");
                                    } finally {
                                        setUploadingBulk(false);
                                    }
                                }}
                            >
                                {uploadingBulk ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                Iniciar Carga
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
