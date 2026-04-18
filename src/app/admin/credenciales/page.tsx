"use client";

import { useState, useEffect } from "react";
import { useAuthStore } from "@/store/auth-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Plus, Mail, Shield, Check, Trash2, Server, Pencil } from "lucide-react";

interface Credential {
    id: number;
    provider_name: string;
    smtp_server: string;
    smtp_port: number;
    smtp_username: string;
    sender_email: string;
    is_sandbox: boolean;
    is_active: boolean;
}

export default function CredentialsPage() {
    const { user, token } = useAuthStore();
    const [credentials, setCredentials] = useState<Credential[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [selectedId, setSelectedId] = useState<number | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        provider_name: "",
        smtp_server: "",
        smtp_port: 587,
        smtp_username: "",
        smtp_password: "",
        sender_email: "",
        sender_name: "Biosäni",
        is_sandbox: true,
        is_active: false
    });

    useEffect(() => {
        fetchCredentials();
    }, []);

    const fetchCredentials = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/email-config/`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (!res.ok) throw new Error("Error fetching credentials");
            const data = await res.json();
            setCredentials(data);
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const url = selectedId 
                ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1/email-config/${selectedId}`
                : `${process.env.NEXT_PUBLIC_API_URL}/api/v1/email-config/`;
            
            const method = selectedId ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(formData),
            });
            if (!res.ok) throw new Error("Error procesando configuración");
            toast.success(selectedId ? "Configuración actualizada" : "Credencial agregada");
            setShowForm(false);
            setSelectedId(null);
            fetchCredentials();
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    const handleEdit = (cred: any) => {
        setFormData({
            provider_name: cred.provider_name,
            smtp_server: cred.smtp_server,
            smtp_port: cred.smtp_port,
            smtp_username: cred.smtp_username,
            smtp_password: "", // No mostramos el password por seguridad al editar
            sender_email: cred.sender_email,
            sender_name: cred.sender_name || "Biosäni",
            is_sandbox: cred.is_sandbox,
            is_active: cred.is_active
        });
        setSelectedId(cred.id);
        setShowForm(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleActivate = async (id: number) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/email-config/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ is_active: true }),
            });
            if (!res.ok) throw new Error("Error activating credential");
            toast.success("Servicio activado");
            fetchCredentials();
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm("¿Eliminar esta configuración?")) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/email-config/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (!res.ok) throw new Error("Error deleting credential");
            toast.success("Eliminado");
            fetchCredentials();
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    const handleTestPreview = async (id: number) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/email-config/test-preview/${id}`, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (!res.ok) throw new Error("Error al obtener preview de prueba");
            const html = await res.text();
            
            const newWindow = window.open("", "_blank");
            if (newWindow) {
                newWindow.document.open();
                newWindow.document.write(html);
                newWindow.document.close();
            } else {
                toast.error("Por favor, permite las ventanas emergentes (pop-ups) para ver la prueba.");
            }
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    const toggleSandbox = async (id: number, current_sandbox: boolean) => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/email-config/${id}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ is_sandbox: !current_sandbox }),
            });
            if (!res.ok) throw new Error("Error cambiando modo");
            toast.success("Modo actualizado");
            fetchCredentials();
        } catch (err: any) {
            toast.error(err.message);
        }
    };

    if (!['webmaster', 'admin'].includes(user?.role || '')) {
        return <div className="p-8 text-center bg-red-50 text-red-600 rounded-xl">Acceso Restringido. Contacte al Web Master.</div>;
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Credenciales de Correo</h2>
                    <p className="text-slate-500 mt-1">Administra los servidores SMTP para el envío de correos (Zepto, SendGrid, etc.)</p>
                </div>
                <Button onClick={() => {
                    if (showForm) {
                        setShowForm(false);
                        setSelectedId(null);
                        setFormData({
                            provider_name: "", smtp_server: "", smtp_port: 587,
                            smtp_username: "", smtp_password: "", sender_email: "",
                            sender_name: "Biosäni", is_sandbox: true, is_active: false
                        });
                    } else {
                        setShowForm(true);
                    }
                }} className="shadow-lg shadow-primary/20">
                    {showForm ? "Cancelar" : (
                        <>
                            <Plus className="mr-2 h-4 w-4" />
                            Nueva Configuración
                        </>
                    )}
                </Button>
            </div>

            {showForm && (
                <Card className="border-slate-200 shadow-md animate-in slide-in-from-top-4 duration-300">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Server className="h-5 w-5 text-primary" />
                            Configurar Nuevo Servidor
                        </CardTitle>
                        <CardDescription>Ingresa los detalles técnicos del proveedor SMTP</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="space-y-2">
                                <Label>Proveedor (Ej: ZeptoMail, SMTP)</Label>
                                <Input required value={formData.provider_name} onChange={e => setFormData({ ...formData, provider_name: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Servidor SMTP</Label>
                                <Input required value={formData.smtp_server} onChange={e => setFormData({ ...formData, smtp_server: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Puerto</Label>
                                <Input type="number" required value={formData.smtp_port} onChange={e => setFormData({ ...formData, smtp_port: parseInt(e.target.value) })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Usuario SMTP / API Key</Label>
                                <Input required value={formData.smtp_username} onChange={e => setFormData({ ...formData, smtp_username: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Password / Secret</Label>
                                <Input type="password" required value={formData.smtp_password} onChange={e => setFormData({ ...formData, smtp_password: e.target.value })} />
                            </div>
                            <div className="space-y-2">
                                <Label>Email del Remitente</Label>
                                <Input required value={formData.sender_email} onChange={e => setFormData({ ...formData, sender_email: e.target.value })} />
                            </div>
                            <div className="md:col-span-2 flex items-center gap-2 pt-2">
                                <input type="checkbox" id="sandbox" checked={formData.is_sandbox} onChange={e => setFormData({ ...formData, is_sandbox: e.target.checked })} />
                                <Label htmlFor="sandbox">Modo Simulación / Sandbox (Previene envío de correos reales)</Label>
                            </div>
                            <div className="md:col-span-2 flex items-center gap-2 pt-2">
                                <input type="checkbox" id="active" checked={formData.is_active} onChange={e => setFormData({ ...formData, is_active: e.target.checked })} />
                                <Label htmlFor="active">Activar inmediatamente (Desactivará la anterior)</Label>
                            </div>
                             <div className="md:col-span-2 pt-4">
                                <Button type="submit" className="w-full">
                                    {selectedId ? "Actualizar Configuración" : "Guardar Configuración"}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            )}

            <Card className="border-slate-100 shadow-sm overflow-hidden">
                <Table>
                    <TableHeader className="bg-slate-50">
                        <TableRow>
                            <TableHead>Proveedor</TableHead>
                            <TableHead>Servidor / Usuario</TableHead>
                            <TableHead>Remitente</TableHead>
                            <TableHead>Estado</TableHead>
                            <TableHead className="text-right">Acciones</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {loading ? (
                            <TableRow><TableCell colSpan={5} className="text-center py-10"><Loader2 className="animate-spin h-6 w-6 mx-auto text-slate-300" /></TableCell></TableRow>
                        ) : credentials.length === 0 ? (
                            <TableRow><TableCell colSpan={5} className="text-center py-10 text-slate-400">No hay configuraciones base.</TableCell></TableRow>
                        ) : credentials.map(c => (
                            <TableRow key={c.id}>
                                <TableCell className="font-bold text-slate-700">{c.provider_name}</TableCell>
                                <TableCell className="text-slate-500 text-xs">
                                    <div className="font-medium">{c.smtp_server}:{c.smtp_port}</div>
                                    <div>{c.smtp_username}</div>
                                </TableCell>
                                <TableCell className="text-slate-600">{c.sender_email}</TableCell>
                                <TableCell>
                                    <div className="flex flex-col gap-2 items-start">
                                        {c.is_active ? (
                                            <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200">Activo</Badge>
                                        ) : (
                                            <Badge variant="outline" className="text-slate-400">Inactivo</Badge>
                                        )}
                                        <div 
                                            className={`cursor-pointer text-[10px] px-2 py-0.5 rounded-full border ${c.is_sandbox ? 'bg-amber-50 text-amber-600 border-amber-200 hover:bg-amber-100' : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'}`}
                                            onClick={() => toggleSandbox(c.id, c.is_sandbox)}
                                            title="Click para cambiar modo"
                                        >
                                            {c.is_sandbox ? 'Sandbox (Test)' : 'Producción (Real)'}
                                        </div>
                                    </div>
                                </TableCell>
                                <TableCell className="text-right space-x-2">
                                     <Button size="icon" variant="ghost" onClick={() => handleEdit(c)} className="text-slate-400 hover:text-blue-600" title="Editar">
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button size="sm" variant="outline" onClick={() => handleTestPreview(c.id)} className="text-blue-600 border-blue-200 hover:bg-blue-50" title="Ver prueba HTML">
                                        Visor Prueba
                                    </Button>
                                    {!c.is_active && (
                                        <Button size="sm" variant="outline" onClick={() => handleActivate(c.id)} className="text-green-600 border-green-200 hover:bg-green-50">Activar</Button>
                                    )}
                                    <Button size="icon" variant="ghost" onClick={() => handleDelete(c.id)} className="text-slate-400 hover:text-red-600">
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>
        </div>
    );
}
