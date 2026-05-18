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
    Users,
    Search,
    Edit,
    Trash2,
    Loader2,
    UserPlus,
    ShieldCheck,
    Mail,
    Smartphone
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";

interface User {
    id: number;
    email: string;
    full_name: string;
    role: string;
    role_id: number;
    is_active: boolean;
}

export default function AdminUsersPage() {
    const { token, user: currentUser } = useAuthStore();
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<Partial<User> | null>(null);
    const [newPassword, setNewPassword] = useState("");
    const [availableRoles, setAvailableRoles] = useState<{ name: string, display_name: string }[]>([]);

    // Paginación
    const [page, setPage] = useState(0);
    const [hasMore, setHasMore] = useState(true);
    const LIMIT = 50;

    // Search Debounce
    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setPage(0); // Reset to first page on search
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchUsers = async (p = 0) => {
        if (!token) return;
        setLoading(true);
        try {
            const skip = p * LIMIT;
            let url = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/users?skip=${skip}&limit=${LIMIT}`;
            if (debouncedSearch) url += `&search=${encodeURIComponent(debouncedSearch)}`;

            const res = await fetch(url, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setUsers(data);
                setHasMore(data.length === LIMIT);
            }
        } catch (err) {
            toast.error("Error al cargar usuarios");
        } finally {
            setLoading(false);
        }
    };

    const fetchRoles = async () => {
        if (!token) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/roles`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                // Solo roles activos
                setAvailableRoles(data.filter((r: any) => r.is_active));
            }
        } catch (e) {
            console.error("Error al cargar roles", e);
        }
    };

    useEffect(() => {
        fetchUsers(page);
        fetchRoles();
    }, [token, page, debouncedSearch]);

    const handleSave = async () => {
        if (!editingUser?.email || !editingUser?.role_id) {
            toast.error("Email y Rol son requeridos");
            return;
        }

        try {
            const isEditing = !!editingUser?.id;
            const url = isEditing 
                ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/users/${editingUser.id}`
                : `${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/admin-create-user`;
            
            const method = isEditing ? "PUT" : "POST";
            const payload = {
                email: editingUser.email,
                full_name: editingUser.full_name,
                role_id: Number(editingUser.role_id),
                is_active: editingUser.is_active !== undefined ? editingUser.is_active : true,
                ...(isEditing ? {} : { password: newPassword })
            };

            if (!isEditing && !newPassword) {
                toast.error("La contraseña es obligatoria para nuevos usuarios");
                return;
            }

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(payload)
            });

            if (res.ok) {
                if (isEditing && newPassword) {
                    await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/users/${editingUser.id}/change-password`, {
                        method: "POST",
                        headers: {
                            "Content-Type": "application/json",
                            "Authorization": `Bearer ${token}`
                        },
                        body: JSON.stringify({ new_password: newPassword })
                    });
                }
                toast.success(isEditing ? "Usuario actualizado" : "Usuario creado exitosamente");
                setIsDialogOpen(false);
                setNewPassword("");
                setEditingUser(null);
                fetchUsers(page);
            } else {
                const error = await res.json();
                toast.error(error.detail || "Error al procesar");
            }
        } catch (err) {
            toast.error("Error de conexión");
        }
    };

    const handleDelete = async (id: number, name: string) => {
        if (id === currentUser?.id) {
            toast.error("No puedes desactivarte a ti mismo");
            return;
        }
        if (!confirm(`¿Estás seguro de desactivar a "${name}"?`)) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/users/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                toast.success("Usuario desactivado");
                fetchUsers(page);
            }
        } catch (err) {
            toast.error("Error al desactivar");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-fuchsia-600 rounded-2xl shadow-lg shadow-fuchsia-100/50">
                        <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Gestión de Usuarios</h1>
                        <p className="text-slate-500 text-sm">Administra roles y permisos del sistema</p>
                    </div>
                </div>
                <Button 
                    onClick={() => { 
                        const defaultRole = availableRoles.find((r: any) => r.name === 'cliente');
                        setEditingUser({ 
                            role: 'cliente', 
                            role_id: (defaultRole as any)?.id || 5 
                        }); 
                        setIsDialogOpen(true); 
                    }}
                    className="bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded-2xl h-12 px-6 shadow-lg shadow-fuchsia-200"
                >
                    <UserPlus className="mr-2 h-5 w-5" />
                    Nuevo Usuario
                </Button>
            </div>

            <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden rounded-[2.5rem]">
                <CardHeader className="bg-white border-b border-slate-50 p-6">
                    <div className="relative max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <Input
                            className="pl-10 h-12 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-fuchsia-500 transition-all"
                            placeholder="Buscar por nombre o correo..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {loading ? (
                        <div className="flex justify-center py-20">
                            <Loader2 className="h-10 w-10 text-fuchsia-600 animate-spin" />
                        </div>
                    ) : (
                        <Table>
                            <TableHeader className="bg-slate-50/50">
                                <TableRow>
                                    <TableHead className="font-bold text-slate-700 px-6 h-14">Usuario</TableHead>
                                    <TableHead className="font-bold text-slate-700 h-14">Rol</TableHead>
                                    <TableHead className="font-bold text-slate-700 h-14">Estado</TableHead>
                                    <TableHead className="font-bold text-slate-700 text-right px-6 h-14">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {users.map((u) => (
                                    <TableRow key={u.id} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell className="px-6 py-3">
                                            <div className="flex items-center gap-4">
                                                <div className="w-11 h-11 rounded-2xl bg-fuchsia-50 flex items-center justify-center font-bold text-fuchsia-600 shadow-sm border border-fuchsia-100">
                                                    {(u.full_name || "").charAt(0).toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="font-bold text-slate-900 leading-tight">{u.full_name}</p>
                                                    <p className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                                                        <Mail className="h-3 w-3" /> {u.email}
                                                    </p>
                                                </div>
                                            </div>
                                        </TableCell>
                                        <TableCell>
                                            <Badge className={`${u.role === 'webmaster' ? 'bg-indigo-600' :
                                                u.role === 'admin' ? 'bg-blue-600' :
                                                    u.role === 'marketing' ? 'bg-fuchsia-600' :
                                                        u.role === 'empleado' ? 'bg-emerald-600' :
                                                            u.role === 'repartidor' ? 'bg-orange-600' :
                                                                'bg-slate-400'
                                                } text-white px-3 py-1 rounded-lg border-none hover:opacity-90 transition-opacity`}>
                                                {(u.role || "").toUpperCase()}
                                            </Badge>
                                        </TableCell>
                                        <TableCell>
                                            {u.is_active ? (
                                                <div className="flex items-center gap-1.5 text-green-600 text-xs font-bold bg-green-50 px-3 py-1.5 rounded-lg w-fit">
                                                    <ShieldCheck className="h-3.5 w-3.5" /> Activo
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-1.5 text-slate-400 text-xs font-bold bg-slate-50 px-3 py-1.5 rounded-lg w-fit">
                                                    Desactivado
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right px-6 space-x-2">
                                            <Button
                                                variant="ghost"
                                                size="sm"
                                                onClick={() => { setEditingUser(u); setIsDialogOpen(true); }}
                                                className="h-10 w-10 p-0 hover:bg-fuchsia-50 text-fuchsia-600 rounded-xl transition-all"
                                            >
                                                <Edit className="h-4 w-4" />
                                            </Button>
                                            {u.id !== currentUser?.id && (
                                                <Button
                                                    variant="ghost"
                                                    size="sm"
                                                    onClick={() => handleDelete(u.id, u.full_name)}
                                                    className="h-10 w-10 p-0 hover:bg-red-50 text-red-600 rounded-xl transition-all"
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
                {!loading && (users.length > 0 || page > 0) && (
                    <div className="p-6 bg-white border-t border-slate-50 flex items-center justify-between">
                        <div className="text-sm text-slate-500">
                            Página <span className="font-bold text-slate-900">{page + 1}</span>
                        </div>
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={page === 0}
                                onClick={() => setPage(p => p - 1)}
                                className="rounded-2xl px-6 h-10 border-slate-200 hover:bg-slate-50 transition-colors font-semibold"
                            >
                                Anterior
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                disabled={!hasMore}
                                onClick={() => setPage(p => p + 1)}
                                className="rounded-2xl px-6 h-10 border-slate-200 hover:bg-slate-50 transition-colors font-semibold shadow-sm"
                            >
                                Siguiente
                            </Button>
                        </div>
                    </div>
                )}
            </Card>

            <Dialog open={isDialogOpen} onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) {
                    setNewPassword("");
                    setEditingUser(null);
                }
            }}>
                <DialogContent className="sm:max-w-[425px] rounded-[2.5rem] border-none shadow-2xl p-8 bg-white">
                    <DialogHeader className="mb-4">
                        <DialogTitle className="text-2xl font-bold text-slate-900">
                            {editingUser?.id ? "Editar Usuario" : "Crear Nuevo Usuario"}
                        </DialogTitle>
                        <DialogDescription className="text-slate-500">
                            {editingUser?.id ? "Modifica los datos y rol del usuario." : "Completa los datos para dar de alta a un nuevo integrante."}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-6 py-2">
                        <div className="space-y-2">
                            <Label className="text-slate-700 font-bold ml-1">Nombre Completo</Label>
                            <Input
                                className="h-12 bg-slate-50 border-none rounded-2xl px-4 focus:ring-2 focus:ring-fuchsia-500"
                                value={editingUser?.full_name || ""}
                                onChange={e => setEditingUser({ ...editingUser, full_name: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-700 font-bold ml-1">Email</Label>
                            <Input
                                className="h-12 bg-slate-50 border-none rounded-2xl px-4 focus:ring-2 focus:ring-fuchsia-500"
                                value={editingUser?.email || ""}
                                onChange={e => setEditingUser({ ...editingUser, email: e.target.value })}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label className="text-slate-700 font-bold ml-1">Rol del Sistema</Label>
                            <select
                                className="w-full h-12 rounded-2xl border-none bg-slate-50 px-4 py-2 text-sm focus:ring-2 focus:ring-fuchsia-500 appearance-none cursor-pointer uppercase font-bold"
                                value={editingUser?.role_id || ""}
                                onChange={e => {
                                    const selectedId = Number(e.target.value);
                                    const roleObj = availableRoles.find(r => (r as any).id === selectedId);
                                    setEditingUser({ 
                                        ...editingUser, 
                                        role_id: selectedId,
                                        role: (roleObj as any)?.name || "" 
                                    });
                                }}
                            >
                                <option value="" disabled>Seleccionar Rol...</option>
                                {availableRoles.map((r: any) => (
                                    <option key={r.id} value={r.id}>{(r.display_name || "").toUpperCase()}</option>
                                ))}
                            </select>
                        </div>
                        <div className="space-y-3 pt-6 border-t border-slate-100">
                            <Label className="text-slate-700 font-bold ml-1 flex items-center gap-2">
                                {editingUser?.id ? "Cambiar Contraseña" : "Contraseña de Acceso"} 
                                {!editingUser?.id && <span className="text-[10px] bg-red-500 text-white px-2 py-0.5 rounded uppercase tracking-wider">Obligatorio</span>}
                            </Label>
                            <Input
                                type="password"
                                className={`h-12 border-none rounded-2xl px-4 focus:ring-2 ${editingUser?.id ? 'bg-slate-50 focus:ring-fuchsia-500' : 'bg-red-50/50 focus:ring-red-400'}`}
                                placeholder={editingUser?.id ? "Dejar vacío para no cambiar..." : "Asigna una contraseña inicial"}
                                value={newPassword}
                                onChange={e => setNewPassword(e.target.value)}
                            />
                            <p className="text-[10px] text-slate-400 ml-1 leading-tight">
                                {editingUser?.id 
                                    ? "Solo completa este campo si deseas reestablecer la contraseña." 
                                    : "Define la clave con la que el usuario iniciará sesión."}
                            </p>
                        </div>
                    </div>
                    <DialogFooter className="mt-8 flex gap-3">
                        <Button variant="ghost" onClick={() => setIsDialogOpen(false)} className="rounded-2xl h-12 flex-1 font-bold text-slate-500">Cancelar</Button>
                        <Button onClick={handleSave} className="bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded-2xl h-12 flex-1 font-bold shadow-lg shadow-fuchsia-200 transition-all active:scale-95">
                            {editingUser?.id ? "Guardar Cambios" : "Crear Usuario"}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
