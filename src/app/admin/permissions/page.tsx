'use client';

import { useAuthStore } from '@/store/auth-store';
import { useEffect, useState } from 'react';
import { Shield, Save, CheckCircle, XCircle, Info, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';

interface Permission {
    id: number;
    name: string;
    code: string;
    module: string;
    description: string;
}

const ROLES = [
    { label: 'Webmaster', value: 'webmaster' },
    { label: 'Administrador', value: 'admin' },
    { label: 'Empleado', value: 'empleado' },
    { label: 'Repartidor', value: 'repartidor' },
    { label: 'Cliente', value: 'cliente' }
];

export default function PermissionsPage() {
    const { token, user } = useAuthStore();
    const { toast } = useToast();
    const [allPermissions, setAllPermissions] = useState<Permission[]>([]);
    const [selectedRole, setSelectedRole] = useState('admin');
    const [rolePermissions, setRolePermissions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        fetchAllPermissions();
    }, [token]);

    useEffect(() => {
        if (selectedRole) {
            fetchRolePermissions(selectedRole);
        }
    }, [selectedRole, token]);

    const fetchAllPermissions = async () => {
        if (!token) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/permissions`, {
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

    const fetchRolePermissions = async (role: string) => {
        if (!token) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/roles/${role}/permissions`, {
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
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/auth/roles/${selectedRole}/permissions`, {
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
                    <select 
                        value={selectedRole}
                        onChange={(e) => setSelectedRole(e.target.value)}
                        className="bg-white border border-slate-200 rounded-lg px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        {ROLES.map(role => (
                            <option key={role.value} value={role.value}>{role.label}</option>
                        ))}
                    </select>
                    <Button 
                        onClick={handleSave} 
                        disabled={isSaving}
                        className={`bg-blue-600 hover:bg-blue-700 text-white gap-2 ${!useAuthStore.getState().hasPermission('permissions:manage') ? 'hidden' : ''}`}
                    >
                        {isSaving ? "Guardando..." : <><Save className="h-4 w-4" /> Guardar Cambios</>}
                    </Button>
                </div>
            </header>

            {selectedRole === 'webmaster' && (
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
