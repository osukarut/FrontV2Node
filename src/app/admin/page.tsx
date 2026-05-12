"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuthStore } from "@/store/auth-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Package,
    ShoppingCart,
    TrendingUp,
    AlertTriangle,
    Truck,
    DollarSign,
    Loader2,
    ArrowUpRight,
    Zap
} from "lucide-react";
import { toast } from "sonner";

interface DashboardStats {
    total_products: number;
    total_sales_count: number;
    total_revenue: number;
    total_shipping_revenue: number;
    net_profit_products: number;
    cogs: number;
    inventory_val_cost: number;
    inventory_val_retail: number;
    inventory_potential_profit?: number;
    pending_shipments: number;
    low_stock_products: number;
    recent_sales: any[];
}

export default function AdminDashboard() {
    const { token, user, hasPermission } = useAuthStore();
    const router = useRouter();
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!token || !user) return; // Freno de mano: si no hay sesión, no hay peticiones

        if (hasPermission('shipping:view') && !hasPermission('dashboard:view')) {
            router.push('/admin/envios');
            return;
        }

        fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/dashboard/stats`, {
            headers: { "Authorization": `Bearer ${token}` }
        })
            .then(res => {
                if (!res.ok) {
                    if (res.status === 401) throw new Error("Sesión caducada");
                    throw new Error("Error interno");
                }
                return res.json();
            })
            .then(data => setStats(data))
            .catch(err => {
                if (err.message === "Sesión caducada") {
                    // No mostramos toast para no saturar, redirigimos directamente
                    router.push('/login');
                    return;
                }
                toast.error("Error al cargar estadísticas: " + err.message);
            })
            .finally(() => setLoading(false));
    }, [token, user, router]);

    if (loading) return (
        <div className="flex flex-col items-center justify-center h-full space-y-4">
            <Loader2 className="h-10 w-10 animate-spin text-primary" />
            <p className="text-slate-500 font-medium">Buscando datos en tiempo real...</p>
        </div>
    );

    if (!stats) return <div>No se pudo cargar el dashboard.</div>;

    const cards = [
        { 
            title: "Ingresos Brutos", 
            value: `$${(stats.total_revenue || 0).toLocaleString('es-MX', {minimumFractionDigits: 2})}`, 
            icon: DollarSign, 
            color: "text-emerald-600", 
            bg: "bg-emerald-50", 
            href: "/admin/pedidos", 
            footer: "Volumen total procesado" 
        },
        { 
            title: "Ventas Completadas", 
            value: stats.total_sales_count || 0, 
            icon: ShoppingCart, 
            color: "text-blue-600", 
            bg: "bg-blue-50", 
            href: "/admin/pedidos", 
            footer: "Sin contar fallidas" 
        },
        { 
            title: "Catálogo de Productos", 
            value: stats.total_products || 0, 
            icon: Package, 
            color: "text-indigo-600", 
            bg: "bg-indigo-50", 
            href: "/admin/productos", 
            footer: "Reflejado en DB" 
        },
        { 
            title: "Cola Logística", 
            value: stats.pending_shipments || 0, 
            icon: Truck, 
            color: "text-amber-600", 
            bg: "bg-amber-50", 
            href: "/admin/envios", 
            footer: "Por despachar" 
        },
    ];

    return (
        <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Header con Bienvenida */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                    <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase italic text-balance">
                        Vista <span className="text-primary">General</span>
                    </h1>
                    <p className="text-slate-500 font-medium mt-1">Sincronización en tiempo real con el ecosistema Biosäni.</p>
                </div>
                <div className="flex gap-2">
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 rounded-full border border-slate-700 shadow-sm">
                        <div className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-300">Infra 42ms</span>
                    </div>
                    <div className="flex items-center gap-2 px-3 py-1.5 bg-white rounded-full border border-slate-200 shadow-sm">
                        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                        <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">Live System</span>
                    </div>
                </div>
            </div>

            {/* Grid de KPIs - Premium Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {cards.map((card, i) => (
                    <Link href={card.href} key={i}>
                        <Card className="border border-slate-100 shadow-sm hover:shadow-lg bg-white rounded-2xl overflow-hidden group hover:-translate-y-1 transition-all duration-300 h-full flex flex-col justify-between cursor-pointer">
                            <CardHeader className="p-4 pb-0 flex flex-row items-center justify-between space-y-0">
                                <div className="flex items-center gap-3">
                                    <div className={`p-2.5 rounded-xl ${card.bg} group-hover:scale-110 transition-transform duration-300`}>
                                        <card.icon className={`h-4 w-4 ${card.color}`} />
                                    </div>
                                    <CardTitle className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-tight">
                                        {card.title}
                                    </CardTitle>
                                </div>
                                <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-primary transition-colors" />
                            </CardHeader>
                            <CardContent className="p-4 pt-3">
                                <div className="text-2xl font-black text-slate-900 tracking-tighter">
                                    {card.value}
                                </div>
                                <div className="mt-1">
                                    <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest">
                                        {card.footer}
                                    </span>
                                </div>
                            </CardContent>
                        </Card>
                    </Link>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Sales Table - Industrial & Clean */}
                <Card className="lg:col-span-2 border-none premium-shadow bg-white rounded-[2.5rem] overflow-hidden">
                    <CardHeader className="p-8 border-b border-slate-50">
                        <div className="flex items-center justify-between">
                            <div>
                                <CardTitle className="text-xl font-black text-slate-900 uppercase tracking-tighter">Ventas Recientes</CardTitle>
                                <CardDescription className="font-medium text-slate-500">Monitor de flujo comercial global</CardDescription>
                            </div>
                            <Link href="/admin/pedidos">
                                <Button variant="outline" className="rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-slate-50 transition-all border border-slate-200 text-slate-600 shadow-sm">Ver Historial</Button>
                            </Link>
                        </div>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="overflow-x-auto">
                            <Table>
                                <TableHeader className="bg-slate-50/50">
                                    <TableRow className="border-slate-50 hover:bg-transparent">
                                        <TableHead className="px-8 py-5 text-[10px] font-black uppercase tracking-widest">Tracking</TableHead>
                                        <TableHead className="text-[10px] font-black uppercase tracking-widest">Cliente</TableHead>
                                        <TableHead className="text-[10px] font-black uppercase tracking-widest">Inversión</TableHead>
                                        <TableHead className="text-[10px] font-black uppercase tracking-widest">Status</TableHead>
                                        <TableHead className="text-right px-8"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {(stats.recent_sales || []).map((sale) => (
                                        <TableRow key={sale.id} className="border-slate-50 hover:bg-slate-50/50 transition-colors group">
                                            <TableCell className="px-8 py-4 font-mono text-xs font-bold text-slate-400 group-hover:text-primary transition-colors">
                                                #{sale.id}
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-bold text-slate-800 text-sm">{sale.customer_email?.split('@')[0] || 'Anónimo'}</div>
                                                <div className="text-[10px] text-slate-400 font-medium">{new Date(sale.date).toLocaleDateString()}</div>
                                            </TableCell>
                                            <TableCell className="font-black text-slate-900">${sale.amount.toLocaleString()}</TableCell>
                                            <TableCell>
                                                <Badge className={`rounded-xl px-3 py-1 font-black text-[9px] uppercase tracking-widest ${sale.status === 'completed' ? 'bg-green-500/10 text-green-600 border-green-500/20' : 'bg-amber-500/10 text-amber-600 border-amber-500/20'}`}>
                                                    {sale.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right px-8">
                                                <Link href="/admin/pedidos">
                                                    <button className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-slate-500 hover:bg-primary hover:text-white hover:border-primary hover:shadow-md transition-all">
                                                        <ArrowUpRight className="h-4 w-4" />
                                                    </button>
                                                </Link>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </CardContent>
                </Card>

                {/* Status Column - Ahora con Reportería Financiera */}
                <div className="space-y-6">
                    {/* Valuación de Almacén */}
                    <Card className="border-none premium-shadow bg-gradient-to-br from-slate-900 to-slate-800 text-white rounded-[2.5rem] overflow-hidden relative group">
                        <div className="absolute inset-0 bg-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
                        <CardHeader className="p-8 relative z-10 pb-4">
                            <CardTitle className="text-xl font-black uppercase tracking-tighter italic">Capital en Almacén</CardTitle>
                            <CardDescription className="text-slate-400 font-medium">Bienes de inventario</CardDescription>
                        </CardHeader>
                        <CardContent className="p-8 pt-0 relative z-10 space-y-5">
                            <div>
                                <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1">Inversión en Piso (Costo Actual)</div>
                                <div className="text-3xl font-black tracking-tighter">${(stats.inventory_val_cost || 0).toLocaleString('es-MX', {minimumFractionDigits: 2})}</div>
                            </div>
                            <div className="bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/10 space-y-1">
                                <div className="text-[10px] font-black uppercase tracking-widest text-emerald-400">Utilidad Potencial en Almacén</div>
                                <div className="text-xl font-black tracking-tighter text-emerald-400">
                                    ${(stats.inventory_potential_profit || 0).toLocaleString('es-MX', {minimumFractionDigits: 2})}
                                </div>
                                <p className="text-[10px] text-slate-400 font-medium mt-1 uppercase tracking-tight">Ganancia estimada tras costos e impuestos si vendes el 100% del stock activo.</p>
                            </div>
                        </CardContent>
                        <Package className="absolute -bottom-6 -right-6 h-32 w-32 text-white/5 rotate-12 group-hover:rotate-0 transition-transform duration-700" />
                    </Card>

                    {/* Rentabilidad Comercial y Logística */}
                    <Card className="border-none premium-shadow bg-white rounded-[2.5rem] p-8">
                        <div className="flex items-center gap-3 mb-6">
                            <div className="p-2 bg-emerald-50 rounded-xl">
                                <TrendingUp className="h-5 w-5 text-emerald-600" />
                            </div>
                            <div>
                                <h3 className="font-black text-slate-900 uppercase tracking-tighter italic">Salud Financiera</h3>
                                <p className="text-xs text-slate-500 font-medium">Utilidades de Ventas Exitosas</p>
                            </div>
                        </div>
                        <div className="space-y-6">
                            <div className="flex justify-between items-end border-b border-slate-50 pb-3">
                                <span className="text-[11px] font-black text-emerald-600 uppercase tracking-widest">Utilidad Neta de Prod.</span>
                                <span className="text-xl font-black text-emerald-600 tracking-tighter">${(stats.net_profit_products || 0).toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
                            </div>
                            <div className="flex justify-between items-end border-b border-slate-50 pb-3">
                                <span className="text-[11px] font-black text-blue-600 uppercase tracking-widest">Inversión Recuperada</span>
                                <span className="text-xl font-black text-slate-900 tracking-tighter">${(stats.cogs || 0).toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
                            </div>
                            <div className="flex justify-between items-end border-b border-slate-50 pb-3">
                                <span className="text-[11px] font-black text-amber-600 uppercase tracking-widest">Ingresos Logística</span>
                                <span className="text-xl font-black text-slate-900 tracking-tighter">${(stats.total_shipping_revenue || 0).toLocaleString('es-MX', {minimumFractionDigits: 2})}</span>
                            </div>
                            <div className="flex justify-between items-end pt-2">
                                <span className="text-[11px] font-black text-slate-400 uppercase tracking-widest">Stock Crítico (Agotado)</span>
                                <span className="text-xl font-black text-red-500 tracking-tighter">{stats.low_stock_products} ítems</span>
                            </div>
                            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                <div 
                                    className={`h-full rounded-full ${stats.low_stock_products > 0 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.4)]' : 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]'}`}
                                    style={{ width: `${Math.min(100, Math.max(10, (stats.low_stock_products / (stats.total_products || 1) * 100)))}%` }} 
                                />
                            </div>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
