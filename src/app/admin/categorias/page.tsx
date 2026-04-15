"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
    LayoutGrid,
    Plus,
    Search,
    Edit,
    Trash2,
    Loader2,
    FolderTree,
    AlertTriangle,
    ImageIcon
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { ImageUploader } from "@/components/ui/image-uploader";

interface Category {
    category_id: number;
    name: string;
    slug: string;
    description: string;
    image_url?: string;
    parent_category_id?: number;
}

export default function AdminCategoriesPage() {
    const { token } = useAuthStore();
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Partial<Category> | null>(null);

    useEffect(() => {
        fetchCategories();
    }, [token]);

    const fetchCategories = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/`);
            const data = await res.json();
            setCategories(data);
        } catch (err) {
            toast.error("Error al cargar categorías");
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!editingCategory) return;

        if (!editingCategory.name || !editingCategory.slug) {
            toast.error("Nombre y Slug son requeridos");
            return;
        }

        const method = editingCategory.category_id ? "PUT" : "POST";
        const url = editingCategory.category_id
            ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/${editingCategory.category_id}`
            : `${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/`;

        try {
            // Mapear el parent para coincidir con lo que el backend espera
            const body = {
                ...editingCategory,
                parent_id: editingCategory.parent_category_id
            };

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                toast.success(editingCategory.category_id ? "Categoría actualizada" : "Categoría creada");
                setIsDialogOpen(false);
                fetchCategories();
            } else {
                const err = await res.json();
                toast.error(err.detail || "Error al guardar");
            }
        } catch (err) {
            toast.error("Error de conexión");
        }
    };

    const handleDelete = async (id: number, name: string) => {
        if (["dental", "médico", "medico"].includes(name.toLowerCase())) {
            toast.error("Las categorías principales no se pueden borrar");
            return;
        }

        if (!confirm(`¿Estás seguro de eliminar "${name}"?`)) return;

        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                toast.success("Categoría eliminada");
                fetchCategories();
            } else {
                const err = await res.json();
                toast.error(err.detail || "No se puede eliminar");
            }
        } catch (err) {
            toast.error("Error al eliminar");
        }
    };

    const filtered = categories.filter(c =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        c.slug.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-indigo-600 rounded-2xl shadow-lg shadow-indigo-100">
                        <FolderTree className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Gestión de Categorías</h1>
                        <p className="text-slate-500 text-sm">Organiza tu catálogo de productos</p>
                    </div>
                </div>
                <Button
                    onClick={() => { setEditingCategory({ name: "", slug: "", description: "", image_url: "", parent_category_id: undefined }); setIsDialogOpen(true); }}
                    className="bg-indigo-600 hover:bg-indigo-700 h-11 px-6 rounded-xl shadow-lg shadow-indigo-100"
                >
                    <Plus className="mr-2 h-5 w-5" />
                    Nueva Categoría
                </Button>
            </div>

            <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden rounded-[2rem]">
                <CardHeader className="bg-white border-b border-slate-50 p-6">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <Input
                            className="pl-10 h-11 bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-indigo-500"
                            placeholder="Buscar categorías..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead className="font-bold text-slate-700 px-6">Nombre</TableHead>
                                    <TableHead className="font-bold text-slate-700">Slug</TableHead>
                                    <TableHead className="font-bold text-slate-700 text-center">Dependencia</TableHead>
                                    <TableHead className="font-bold text-slate-700 text-right px-6">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {filtered.map((c) => (
                                    <TableRow key={c.category_id} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell className="px-6">
                                            <div className="flex items-center gap-3">
                                                <div className="w-12 h-12 rounded-xl bg-slate-100 overflow-hidden flex items-center justify-center border border-slate-200">
                                                    {c.image_url ? (
                                                        <img 
                                                            src={c.image_url.startsWith('http') ? c.image_url : `${process.env.NEXT_PUBLIC_API_URL}${c.image_url}`} 
                                                            alt={c.name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <ImageIcon className="h-5 w-5 text-slate-300" />
                                                    )}
                                                </div>
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-slate-800">{c.name}</span>
                                                    {["dental", "médico", "medico"].includes(c.name.toLowerCase()) && (
                                                        <span className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Sistema</span>
                                                    )}
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell className="font-mono text-xs text-slate-500">{c.slug}</TableCell>
                                        <TableCell className="text-center">
                                            {c.parent_category_id ? (
                                                <Badge variant="outline" className="border-slate-200">
                                                    Sub de: {categories.find(pc => pc.category_id === c.parent_category_id)?.name || "N/A"}
                                                </Badge>
                                            ) : (
                                                <span className="text-xs text-slate-300">Principal</span>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right px-6 py-4 space-x-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => { setEditingCategory(c); setIsDialogOpen(true); }}
                                                className="hover:bg-indigo-50 text-indigo-600 rounded-lg"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            {!["dental", "médico", "medico"].includes(c.name.toLowerCase()) && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDelete(c.category_id, c.name)}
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
            </Card>

            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[425px] rounded-[2.5rem] bg-white">
                    <DialogHeader>
                        <DialogTitle>{editingCategory?.category_id ? "Editar Categoría" : "Nueva Categoría"}</DialogTitle>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="space-y-2">
                            <Label>Nombre</Label>
                            <Input
                                value={editingCategory?.name}
                                onChange={e => setEditingCategory(prev => prev ? { ...prev, name: e.target.value } : { name: e.target.value })}
                                disabled={["dental", "médico", "medico"].includes(editingCategory?.name?.toLowerCase() || "")}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Slug</Label>
                            <Input
                                value={editingCategory?.slug}
                                onChange={e => setEditingCategory(prev => prev ? { ...prev, slug: e.target.value.toLowerCase().replace(/ /g, '-') } : { slug: e.target.value.toLowerCase().replace(/ /g, '-') })}
                                disabled={["dental", "medico"].includes(editingCategory?.slug || "")}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>Categoría Padre (Opcional)</Label>
                            <select
                                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                                value={editingCategory?.parent_category_id || ""}
                                onChange={e => setEditingCategory(prev => prev ? { ...prev, parent_category_id: e.target.value ? parseInt(e.target.value) : undefined } : { parent_category_id: e.target.value ? parseInt(e.target.value) : undefined })}
                            >
                                <option value="">Ninguna (Principal)</option>
                                {categories.filter(c => c.category_id !== editingCategory?.category_id).map(c => (
                                    <option key={c.category_id} value={c.category_id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-2">
                            <Label>Imagen de Categoría</Label>
                            <ImageUploader
                                currentImageUrl={editingCategory?.image_url || ""}
                                onImageChange={(url) => setEditingCategory(prev => prev ? { ...prev, image_url: url } : { image_url: url })}
                                category="products"
                                label="Imagen de Categoría"
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                        <Button onClick={handleSave} className="bg-indigo-600 hover:bg-indigo-700">Guardar Cambios</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
