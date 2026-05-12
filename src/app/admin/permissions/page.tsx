'use client';

import { useEffect, useState } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { Shield, Save, CheckCircle, XCircle, Info, Lock, Plus, Edit2, Power } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogFooter
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

interface Role {
    id: number;
    name: string;
    display_name: string;
    description: string;
    is_active: boolean;
}

interface Permission {
    id: number;
    name: string;
    code: string;
    module: string;
    description: string;
}

export default function PermissionsPage() {
    const { token, user } = useAuthStore();
    const { toast } = useToast();
    const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [selectedRole, setSelectedRole] = useState<number | ''>('');
    const [rolePermissions, setRolePermissions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    
    // Estados para Modales
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [newRole, setNewRole] = useState({ name: '', display_name: '', description: '' });
    const [editingRole, setEditingRole] = useState<Role | null>(null);

    useEffect(() => {
        const init = async () => {
            await fetchAllPermissions();
            await fetchRoles();
        };
        init();
    }, [token]);

    useEffect(() => {
        if (selectedRole) {
            fetchRolePermissions(selectedRole);
        }
    }, [selectedRole, token]);

    const fetchRoles = async () => {
        if (!token) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/roles`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setRoles(data);
                // Si no hay selecciÃ³n, poner el primero (admin)
                if (selectedRole === '' && data.length > 0) {
                    const adminRole = data.find((r: Role) => r.name === 'admin');
                    setSelectedRole(adminRole ? adminRole.id : data[0].id);
                }
            }
        } catch (error) {
            console.error("Error fetching roles:", error);
        }
    };

    const fetchAllPermissions = async () => {
        if (!token) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/roles/permissions/all`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setAllPermissions(data);
            }
        } catch (error) {
            console.error("Error fetching permissions:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const fetchRolePermissions = async (roleId: number) => {
        if (!token) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/roles/${roleId}/permissions`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setRolePermissions(data.permissions);
            }
        } catch (error) {
            console.error("Error fetching role permissions:", error);
        }
    };

    const handleTogglePermission = (code: string) => {
        // No permitir quitar permisos de manage:permissions al webmaster desde aqui si es el mismo rol (seguridad basica)
        // Pero el webmaster siempre tiene todo en el store, asi que es seguro.
        setRolePermissions(prev => 
            prev.includes(code) 
                ? prev.filter(c => c !== code) 
                : [...prev, code]
        );
    };

    const handleSave = async () => {
        if (!token) return;
        setIsSaving(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/roles/${selectedRole}/permissions`, {
                method: "POST",
                headers: { 
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ permissions: rolePermissions })
            });

            if (res.ok) {
                toast({
                    title: "Permisos Guardados",
                    description: `Los permisos para el rol ${selectedRole} han sido actualizados.`,
                });
            } else {
                throw new Error("Error al guardar");
            }
        } catch (error) {
            toast({
                title: "Error",
                description: "No se pudieron guardar los cambios.",
                variant: "destructive"
            });
        } finally {
            setIsSaving(false);
        }
    };

    const handleCreateRole = async () => {
        if (!token || !newRole.name || !newRole.display_name) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/roles`, {
                method: "POST",
                headers: { 
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(newRole)
            });
            if (res.ok) {
                toast({ title: "Rol Creado", description: `El rol ${newRole.display_name} ha sido añadido.` });
                setIsCreateModalOpen(false);
                setNewRole({ name: '', display_name: '', description: '' });
                await fetchRoles();
            }
        } catch (error) {
            toast({ title: "Error", description: "No se pudo crear el rol.", variant: "destructive" });
        }
    };

    const handleUpdateRole = async () => {
        if (!token || !editingRole) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/roles/${editingRole.id}`, {
                method: "PUT",
                headers: { 
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(editingRole)
            });
            if (res.ok) {
                toast({ title: "Rol Actualizado", description: "Los cambios han sido guardados." });
                setIsEditModalOpen(false);
                await fetchRoles();
            }
        } catch (error) {
            toast({ title: "Error", description: "No se pudo actualizar el rol.", variant: "destructive" });
        }
    };

    if (isLoading) {
        return <div className="p-8 text-center">Cargando matriz de permisos...</div>;
    }

    // Agrupar permisos por modulo
    const groupedPermissions = allPermissions.reduce((acc, perm) => {
        const module = perm.module || 'Otros';
        if (!acc[module]) acc[module] = [];
        acc[module].push(perm);
        return acc;
    }, {} as Record<string, Permission[]>);

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                        <Shield className="h-6 w-6 text-blue-600" />
                        Gestión Dinámica de Permisos
                    </h2>
                    <p className="text-slate-500 text-sm">Configura qué vistas y actividades puede realizar cada rol.</p>
                </div>
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg pr-2">
                        <select 
                            value={selectedRole}
                            onChange={(e) => setSelectedRole(Number(e.target.value))}
                            className="bg-transparent px-4 py-2 text-sm font-medium focus:outline-none"
                        >
                            {roles.map(role => (
                                <option key={role.id} value={role.id}>{role.display_name} {!role.is_active && '(Inactivo)'}</option>
                            ))}
                        </select>
                        {user?.role === 'webmaster' && roles.find(r => r.id === selectedRole)?.name !== 'webmaster' && (
                            <Button 
                                variant="ghost" 
                                size="sm" 
                                className="h-8 w-8 p-0"
                                onClick={() => {
                                    setEditingRole(roles.find(r => r.id === selectedRole) || null);
                                    setIsEditModalOpen(true);
                                }}
                            >
                                <Edit2 className="h-3.5 w-3.5" />
                            </Button>
                        )}
                    </div>

                    {user?.role === 'webmaster' && (
                        <Dialog open={isCreateModalOpen} onOpenChange={setIsCreateModalOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline" className="gap-2">
                                    <Plus className="h-4 w-4" /> Nuevo Rol
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Crear Nuevo Rol de Usuario</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div className="space-y-2">
                                        <Label>Nombre técnico (ID)</Label>
                                        <Input 
                                            placeholder="ej: marketing_manager" 
                                            value={newRole.name}
                                            onChange={(e) => setNewRole({...newRole, name: e.target.value})}
                                        />
                                        <p className="text-[10px] text-slate-400">Se usará internamente para referencias de código.</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Nombre para mostrar</Label>
                                        <Input 
                                            placeholder="ej: Gerente de Marketing" 
                                            value={newRole.display_name}
                                            onChange={(e) => setNewRole({...newRole, display_name: e.target.value})}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Descripción</Label>
                                        <Textarea 
                                            placeholder="Breve descripción de las responsabilidades..." 
                                            value={newRole.description}
                                            onChange={(e) => setNewRole({...newRole, description: e.target.value})}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button onClick={handleCreateRole} className="bg-blue-600 hover:bg-blue-700">Crear Rol</Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    )}

                    <Button 
                        onClick={handleSave} 
                        disabled={isSaving}
                        className={`bg-blue-600 hover:bg-blue-700 text-white gap-2 ${!useAuthStore.getState().hasPermission('permissions:manage') ? 'hidden' : ''}`}
                    >
                        {isSaving ? "Guardando..." : <><Save className="h-4 w-4" /> Guardar Cambios</>}
                    </Button>
                </div>
            </header>

            {/* Modal de Edición */}
            <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Editar Rol: {editingRole?.display_name}</DialogTitle>
                    </DialogHeader>
                    {editingRole && (
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Nombre para mostrar</Label>
                                <Input 
                                    value={editingRole.display_name}
                                    onChange={(e) => setEditingRole({...editingRole, display_name: e.target.value})}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Descripción</Label>
                                <Textarea 
                                    value={editingRole.description}
                                    onChange={(e) => setEditingRole({...editingRole, description: e.target.value})}
                                />
                            </div>
                            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                                <div className="space-y-0.5">
                                    <Label>Estado del Rol</Label>
                                    <p className="text-[10px] text-slate-500">
                                        {editingRole.is_active ? 'El rol está activo y funcional.' : 'El rol está desactivado.'}
                                    </p>
                                </div>
                                <Button 
                                    variant={editingRole.is_active ? "destructive" : "outline"}
                                    size="sm"
                                    className="gap-2"
                                    onClick={() => setEditingRole({...editingRole, is_active: !editingRole.is_active})}
                                >
                                    <Power className="h-4 w-4" />
                                    {editingRole.is_active ? 'Desactivar' : 'Activar'}
                                </Button>
                            </div>
                        </div>
                    )}
                    <DialogFooter>
                        <Button onClick={handleUpdateRole} className="bg-blue-600 hover:bg-blue-700">Guardar Cambios</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {roles.find(r => r.id === selectedRole)?.name === 'webmaster' && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-amber-800 text-sm">
                    <Lock className="h-5 w-5 flex-shrink-0" />
                    <p><strong>Atención:</strong> El rol Webmaster suele tener todos los permisos habilitados por defecto en el código como medida de recuperación. Modificar este rol debe hacerse con precaución.</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(groupedPermissions).map(([module, perms]) => (
                    <div key={module} className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                        <div className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                            <h3 className="font-bold text-slate-700 uppercase text-xs tracking-wider">{module}</h3>
                        </div>
                        <div className="p-4 space-y-4">
                            {perms.map(perm => {
                                const isActive = rolePermissions.includes(perm.code);
                                return (
                                    <div 
                                        key={perm.id} 
                                        onClick={() => handleTogglePermission(perm.code)}
                                        className={`group cursor-pointer p-3 rounded-xl border transition-all ${
                                            isActive 
                                                ? 'bg-blue-50 border-blue-200 ring-1 ring-blue-100' 
                                                : 'bg-white border-slate-100 hover:border-slate-300'
                                        }`}
                                    >
                                        <div className="flex items-center justify-between mb-1">
                                            <span className={`text-sm font-bold ${isActive ? 'text-blue-700' : 'text-slate-700'}`}>
                                                {perm.name}
                                            </span>
                                            {isActive ? (
                                                <CheckCircle className="h-4 w-4 text-blue-600" />
                                            ) : (
                                                <XCircle className="h-4 w-4 text-slate-300 group-hover:text-slate-400" />
                                            )}
                                        </div>
                                        <p className="text-[10px] text-slate-500 leading-tight">{perm.description}</p>
                                        <code className="mt-2 block text-[9px] text-slate-400 font-mono tracking-tighter">ID: {perm.code}</code>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                ))}
            </div>

            <footer className="bg-slate-900 border border-slate-800 rounded-2xl p-6 text-white text-sm">
                <div className="flex items-start gap-4">
                    <div className="p-2 bg-blue-500/20 rounded-lg">
                        <Info className="h-6 w-6 text-blue-400" />
                    </div>
                    <div>
                        <h4 className="font-bold mb-1 text-blue-400">¿Cómo funciona el sistema dinámico?</h4>
                        <p className="text-slate-400 italic">
                            A diferencia del sistema anterior, ahora las vistas del panel de administración y las acciones de la API 
                            están vinculadas a estos códigos de permiso. Si desactivas un permiso, el usuario con ese rol no verá la opción 
                            en su menú lateral y recibirá un error 403 si intenta acceder por URL.
                        </p>
                    </div>
                </div>
            </footer>
        </div>
    );
}
