"use client";

import { useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
    CreditCard,
    ShieldCheck,
    AlertCircle,
    Save,
    RefreshCcw,
    History,
    Terminal,
    Trash2,
    Settings2,
    CheckCircle2,
    Webhook
} from "lucide-react";
import { toast } from "sonner";

interface PaymentConfig {
    id: number;
    provider: string; // Cambiado de provider_name a provider para coincidir con DB
    public_key: string;
    access_token: string;
    webhook_url?: string;
    success_url?: string;
    failure_url?: string;
    pending_url?: string;
    is_sandbox: boolean;
    is_active: boolean;
}

interface TransactionLog {
    id: number;
    level: string;
    module: string;
    message: string;
    created_at: string;
    payload?: string;
}

export default function MercadoPagoPage() {
    const { token } = useAuthStore();
    const [configs, setConfigs] = useState<PaymentConfig[]>([]);
    const [logs, setLogs] = useState<TransactionLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [logPage, setLogPage] = useState(0);
    const [hasMoreLogs, setHasMoreLogs] = useState(true);
    const [editingId, setEditingId] = useState<number | null>(null);
    const LOG_LIMIT = 20;

    const [formData, setFormData] = useState({
        provider: "mercadopago",
        public_key: "",
        access_token: "",
        webhook_url: "",
        success_url: "",
        failure_url: "",
        pending_url: "",
        is_sandbox: true,
        is_active: true
    });

    useEffect(() => {
        if (token) fetchData();
    }, [token]);

    const fetchData = async () => {
        try {
            const skip = logPage * LOG_LIMIT;
            const [cRes, lRes] = await Promise.all([
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/payment-config/`, { headers: { "Authorization": `Bearer ${token}` } }),
                fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/payment-config/logs?skip=${skip}&limit=${LOG_LIMIT}`, { headers: { "Authorization": `Bearer ${token}` } })
            ]);
            if (cRes.ok) {
                const data = await cRes.json();
                setConfigs(Array.isArray(data) ? data : data ? [data] : []);
            }
            if (lRes.ok) {
                const logData = await lRes.json();
                setLogs(logData);
                setHasMoreLogs(logData.length === LOG_LIMIT);
            }
        } catch (err) {
            toast.error("Error al cargar datos");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) fetchData();
    }, [token, logPage]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const url = editingId
                ? `${process.env.NEXT_PUBLIC_API_URL}/api/v1/payment-config/${editingId}`
                : `${process.env.NEXT_PUBLIC_API_URL}/api/v1/payment-config/`;

            const method = editingId ? "PUT" : "POST";

            const res = await fetch(url, {
                method,
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(formData)
            });

            if (res.ok) {
                toast.success(editingId ? "Credenciales actualizadas" : "Configuración creada");
                clearForm();
                fetchData();
            } else {
                let errorData;
                try {
                    errorData = await res.json();
                } catch (e) {
                    errorData = { detail: `Error del servidor (${res.status})` };
                }
                toast.error(errorData.detail || "Error al guardar");
            }
        } catch (err) {
            console.error("Submit error:", err);
            toast.error("Error de red o servidor no disponible");
        }
    };

    const clearForm = () => {
        setFormData({
            provider: "mercadopago",
            public_key: "",
            access_token: "",
            webhook_url: "",
            success_url: "",
            failure_url: "",
            pending_url: "",
            is_sandbox: true,
            is_active: true
        });
        setEditingId(null);
    };

    const handleEdit = (config: PaymentConfig) => {
        setEditingId(config.id);
        setFormData({
            provider: config.provider || "mercadopago",
            public_key: config.public_key || "",
            access_token: config.access_token || "",
            webhook_url: config.webhook_url || "",
            success_url: config.success_url || "",
            failure_url: config.failure_url || "",
            pending_url: config.pending_url || "",
            is_sandbox: config.is_sandbox,
            is_active: config.is_active
        });
        // Scroll to form
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (id: number) => {
        if (!confirm("¿Estás seguro de eliminar esta configuración?")) return;
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/payment-config/${id}`, {
                method: "DELETE",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                toast.success("Eliminado");
                fetchData();
            }
        } catch (err) {
            toast.error("Error al eliminar");
        }
    };

    const toggleSandbox = async (id: number) => {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/payment-config/${id}/toggle-sandbox`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            toast.success("Entorno cambiado");
            fetchData();
        } catch (err) {
            toast.error("Error");
        }
    };

    const toggleActive = async (id: number) => {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/payment-config/${id}/toggle-active`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            toast.success("Estatus actualizado");
            fetchData();
        } catch (err) {
            toast.error("Error");
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="p-3 bg-blue-600 rounded-2xl shadow-lg shadow-blue-200">
                        <CreditCard className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 tracking-tight">Pasarela de Pagos</h1>
                        <p className="text-slate-500 italic">Gestión de Mercado Pago & Sandbox</p>
                    </div>
                </div>
                {editingId && (
                    <Button onClick={clearForm} variant="outline" className="border-red-200 text-red-600 hover:bg-red-50 font-bold uppercase text-xs">
                        Cancelar Edición
                    </Button>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Formulario */}
                <Card className="border-none shadow-2xl shadow-slate-200/50 overflow-hidden ring-1 ring-slate-100">
                    <CardHeader className="bg-slate-900 text-white border-b border-white/5">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="flex items-center gap-2 text-xl font-black italic uppercase tracking-tighter">
                                    <ShieldCheck className="h-5 w-5 text-blue-400" />
                                    {editingId ? "Editar Credenciales" : "Nuevas Credenciales"}
                                </CardTitle>
                                <CardDescription className="text-slate-400 font-medium">Solo visible para Web Masters corporativos</CardDescription>
                            </div>
                            <div className="h-10 w-10 bg-white/10 rounded-full flex items-center justify-center">
                                <Settings2 className="h-5 w-5 text-blue-400" />
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="p-8">
                        <form onSubmit={handleSubmit} className="space-y-6">
                            <div className="grid grid-cols-1 gap-6">
                                <div className="space-y-2">
                                    <Label className="text-xs font-black uppercase text-slate-600 tracking-wider">Public Key</Label>
                                    <Input
                                        className="h-12 border-slate-200 focus:ring-blue-500 font-mono text-xs bg-slate-50/50"
                                        placeholder="APP_USR-..."
                                        value={formData.public_key}
                                        onChange={e => setFormData({ ...formData, public_key: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-black uppercase text-slate-600 tracking-wider">Access Token</Label>
                                    <Input
                                        type="password"
                                        className="h-12 border-slate-200 focus:ring-blue-500 font-mono text-xs bg-slate-50/50"
                                        placeholder="APP_USR-..."
                                        value={formData.access_token}
                                        onChange={e => setFormData({ ...formData, access_token: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label className="text-xs font-black uppercase text-slate-600 tracking-wider flex items-center gap-2">
                                        <Webhook className="h-3 w-3" /> Webhook URL
                                    </Label>
                                    <Input
                                        className="h-12 border-slate-200 focus:ring-blue-500 font-medium text-xs bg-blue-50/10"
                                        placeholder="https://api.biosani.com/api/v1/sales/webhook"
                                        value={formData.webhook_url}
                                        onChange={e => setFormData({ ...formData, webhook_url: e.target.value })}
                                    />
                                </div>
                                <div className="space-y-6 pt-4 border-t border-slate-100">
                                    <h4 className="text-[10px] font-black uppercase text-blue-500 tracking-widest italic">URLs de Retorno Dinámicas (Opcionales para Sandbox)</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Success URL</Label>
                                            <Input
                                                className="h-10 border-slate-200 focus:ring-green-500 text-xs bg-slate-50/30"
                                                placeholder="https://su-dominio.com/success"
                                                value={formData.success_url}
                                                onChange={e => setFormData({ ...formData, success_url: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <Label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Failure URL</Label>
                                            <Input
                                                className="h-10 border-slate-200 focus:ring-red-500 text-xs bg-slate-50/30"
                                                placeholder="https://su-dominio.com/failure"
                                                value={formData.failure_url}
                                                onChange={e => setFormData({ ...formData, failure_url: e.target.value })}
                                            />
                                        </div>
                                        <div className="space-y-2 md:col-span-2">
                                            <Label className="text-[10px] font-bold uppercase text-slate-500 tracking-wider">Pending URL</Label>
                                            <Input
                                                className="h-10 border-slate-200 focus:ring-amber-500 text-xs bg-slate-50/30"
                                                placeholder="https://su-dominio.com/pending"
                                                value={formData.pending_url}
                                                onChange={e => setFormData({ ...formData, pending_url: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                    {!formData.is_sandbox && (!formData.success_url || !formData.failure_url) && (
                                        <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-100 rounded-xl">
                                            <AlertCircle className="h-4 w-4 text-red-500" />
                                            <p className="text-[10px] text-red-700 font-bold uppercase">En PRODUCCIÓN las URLs de retorno son obligatorias.</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4 pt-4">
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:shadow-md">
                                    <div className="space-y-0.5">
                                        <Label className="text-[11px] font-black uppercase tracking-tight">Modo Sandbox</Label>
                                        <p className="text-[9px] text-slate-500 font-medium">Entorno de Pruebas</p>
                                    </div>
                                    <Switch
                                        checked={formData.is_sandbox}
                                        onCheckedChange={val => setFormData({ ...formData, is_sandbox: val })}
                                    />
                                </div>
                                <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100 transition-all hover:shadow-md">
                                    <div className="space-y-0.5">
                                        <Label className="text-[11px] font-black uppercase tracking-tight">Activo</Label>
                                        <p className="text-[9px] text-slate-500 font-medium">Pasarela Disponible</p>
                                    </div>
                                    <Switch
                                        checked={formData.is_active}
                                        onCheckedChange={val => setFormData({ ...formData, is_active: val })}
                                    />
                                </div>
                            </div>

                            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 h-14 text-sm font-black uppercase tracking-widest shadow-xl shadow-blue-500/20 group">
                                <Save className="mr-3 h-5 w-5 group-hover:scale-110 transition-transform" />
                                {editingId ? "Actualizar Configuración" : "Guardar Nueva Configuración"}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                {/* Status & Logs */}
                <div className="space-y-6">
                    <Card className="border-slate-100 shadow-xl shadow-slate-200/50 bg-white/50 backdrop-blur-sm">
                        <CardHeader className="pb-4 border-b border-slate-50">
                            <CardTitle className="text-sm font-black uppercase tracking-[0.15em] flex items-center gap-2 text-slate-900 italic">
                                <Terminal className="h-4 w-4 text-blue-500" />
                                Configuraciones Activas
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            {(configs || []).map(c => (
                                <div key={c.id} className="p-5 rounded-[1.5rem] border border-slate-100 bg-white shadow-sm hover:ring-2 hover:ring-blue-100 transition-all group relative overflow-hidden">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex items-center gap-2">
                                            <Badge variant={c.is_sandbox ? "outline" : "default"} className={`font-black text-[9px] px-3 py-1 ${c.is_sandbox ? "text-amber-600 border-amber-200 bg-amber-50" : "bg-green-600"}`}>
                                                {c.is_sandbox ? "SANDBOX" : "PRODUCCIÓN"}
                                            </Badge>
                                            {c.is_active && (
                                                <Badge className="bg-blue-100 text-blue-700 font-black text-[9px] px-3 py-1 flex items-center gap-1">
                                                    <CheckCircle2 className="h-3 w-3" /> ACTIVO
                                                </Badge>
                                            )}
                                        </div>
                                        <div className="flex gap-1">
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-blue-600" onClick={() => handleEdit(c)}>
                                                <Settings2 className="h-4 w-4" />
                                            </Button>
                                            <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-red-600" onClick={() => handleDelete(c.id)}>
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="space-y-3 text-xs">
                                        <div className="flex justify-between items-center pb-2 border-b border-slate-50">
                                            <span className="text-slate-400 font-bold uppercase text-[9px]">Public Key</span>
                                            <span className="font-mono text-slate-900 font-semibold">{c.public_key.substring(0, 15)}...</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400 font-bold uppercase text-[9px]">Webhook</span>
                                            <span className="font-medium text-blue-500 max-w-[150px] truncate italic">{c.webhook_url || "No configurado"}</span>
                                        </div>
                                    </div>
                                    <div className="mt-4 grid grid-cols-2 gap-2">
                                        <Button variant="outline" size="sm" className="h-8 text-[9px] font-black uppercase rounded-lg border-slate-100" onClick={() => toggleSandbox(c.id)}>
                                            <RefreshCcw className="h-3 w-3 mr-1.5" /> Entorno
                                        </Button>
                                        <Button variant={c.is_active ? "default" : "outline"} size="sm" className={`h-8 text-[9px] font-black uppercase rounded-lg ${c.is_active ? "bg-slate-900" : "border-slate-100"}`} onClick={() => toggleActive(c.id)}>
                                            {c.is_active ? "Desactivar" : "Activar"}
                                        </Button>
                                    </div>
                                </div>
                            ))}
                            {configs.length === 0 && (
                                <div className="text-center py-12 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
                                    <AlertCircle className="h-8 w-8 text-slate-300 mx-auto mb-3" />
                                    <p className="text-slate-400 text-sm font-medium">Bóveda de credenciales vacía</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <Card className="border-slate-100 shadow-xl shadow-slate-200/50 overflow-hidden rounded-[2rem]">
                        <CardHeader className="py-4 bg-slate-900 border-b border-white/5">
                            <CardTitle className="text-[10px] font-black flex items-center gap-2 text-white italic tracking-widest">
                                <History className="h-4 w-4 text-amber-500" />
                                AUDIT LOG: TRANSACCIONES
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="p-0 max-h-[460px] overflow-y-auto">
                            <Table>
                                <TableBody>
                                    {logs.map(log => (
                                        <TableRow key={log.id} className="text-[11px] h-auto border-slate-50 hover:bg-slate-50/50 transition-colors">
                                            <TableCell className="py-4 pl-6">
                                                <Badge variant="outline" className={`px-2 py-0.5 text-[8px] font-black uppercase ${log.level === 'error' ? 'border-red-200 text-red-600 bg-red-50' : 'border-slate-200 text-slate-500 bg-white'}`}>{log.level}</Badge>
                                            </TableCell>
                                            <TableCell className="py-4">
                                                <div className="font-black uppercase text-[8px] text-blue-500 tracking-tighter mb-1">{log.module}</div>
                                                <p className="text-slate-700 font-medium leading-tight">{log.message}</p>
                                            </TableCell>
                                            <TableCell className="py-4 pr-6 text-right whitespace-nowrap">
                                                <div className="text-[10px] font-black text-slate-900 mb-0.5">{new Date(log.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                                                <div className="text-[8px] font-bold text-slate-400 uppercase">{new Date(log.created_at).toLocaleDateString()}</div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                            {logs.length > 0 && (
                                <div className="p-6 border-t border-slate-100 flex justify-between items-center bg-white sticky bottom-0">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={logPage === 0}
                                        onClick={() => setLogPage(p => p - 1)}
                                        className="h-9 px-4 text-[10px] font-black uppercase rounded-xl border-slate-200"
                                    >
                                        Anterior
                                    </Button>
                                    <span className="text-[9px] text-slate-400 font-black uppercase tracking-widest">Página {logPage + 1}</span>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        disabled={!hasMoreLogs}
                                        onClick={() => setLogPage(p => p + 1)}
                                        className="h-9 px-4 text-[10px] font-black uppercase rounded-xl border-slate-200"
                                    >
                                        Siguiente
                                    </Button>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
}
