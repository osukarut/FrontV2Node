'use client';

import { useState, useEffect, Suspense } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCcw, Search, Eye, CheckCircle, Package, Building2, MapPin, XCircle, Clock, ShoppingBag } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

function PedidosContent() {
    const { token, user } = useAuthStore();
    const [sales, setSales] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState<"all" | "pending" | "approved">("all");
    const [selectedSale, setSelectedSale] = useState<any>(null);
    const [updating, setUpdating] = useState(false);

    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const ITEMS_PER_PAGE = 20;

    const [debouncedSearch, setDebouncedSearch] = useState("");

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(searchTerm);
            setPage(1);
        }, 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const fetchSales = async (pageToFetch: number = 1) => {
        if (!token) return;
        setLoading(true);
        try {
            const skip = (pageToFetch - 1) * ITEMS_PER_PAGE;
            let url = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/shipping/shipments?skip=${skip}&limit=${ITEMS_PER_PAGE}`;
            if (filterType !== "all") url += `&status=${filterType}`;
            if (debouncedSearch) url += `&search=${encodeURIComponent(debouncedSearch)}`;

            const res = await fetch(url, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSales(data.map((item: any) => ({
                    ...item.sales,
                    shipping_status: item.status,
                    all_notes: item.sales.all_notes
                })));
                setHasMore(data.length === ITEMS_PER_PAGE);
                setPage(pageToFetch);
            }
        } catch (error) {
            console.error(error);
            toast.error("Error cargando pedidos");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSales(1);
    }, [token, filterType, debouncedSearch]);

    const handleApprovePayment = async (saleId: number) => {
        if (!['admin', 'webmaster', 'empleado'].includes(user?.role?.toLowerCase() || '')) {
            toast.error("No tienes permisos para aprobar pagos");
            return;
        }

        setUpdating(true);
        try {
            toast.info("Actualizando estado de pago...");
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/online/${saleId}/approve`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                toast.success("Pago validado exitosamente");
                fetchSales(page);
                setSelectedSale(null);
            } else {
                throw new Error("Error al validar");
            }
        } catch (e: any) {
            toast.error(e.message || "Error al aprobar pago");
        } finally {
            setUpdating(false);
        }
    }

    const handleCancelOrder = async (saleId: number) => {
        if (!['admin', 'webmaster', 'empleado'].includes(user?.role?.toLowerCase() || '')) {
            toast.error("No tienes permisos suficientes");
            return;
        }

        if(!confirm("⚠️ ¿ESTÁS SEGURO? Esta acción cancelará la orden y regresará todos los productos al stock del inventario automáticamente.")) return;

        setUpdating(true);
        try {
            toast.info("Cancelando y restaurando stock...");
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/online/${saleId}/cancel`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                toast.success("Pedido cancelado e inventario restaurado");
                fetchSales(page);
                setSelectedSale(null);
            } else {
                throw new Error("Error al cancelar");
            }
        } catch (e: any) {
            toast.error("Error al cancelar pedido");
        } finally {
            setUpdating(false);
        }
    }

    const getStatusColor = (status: string) => {
        const s = status?.toLowerCase();
        switch (s) {
            case 'pending': return 'bg-amber-100 text-amber-700';
            case 'approved':
            case 'completed': return 'bg-green-100 text-green-700';
            case 'cancelled': return 'bg-red-100 text-red-700';
            default: return 'bg-slate-100 text-slate-700';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center px-2">
                <h2 className="text-3xl font-black text-slate-900 tracking-tight">Gestión de Pedidos</h2>
                <Button onClick={() => fetchSales(1)} variant="outline" className="gap-2 rounded-xl">
                    <RefreshCcw className="h-4 w-4" /> Actualizar
                </Button>
            </div>

            <Card className="border-none shadow-xl shadow-slate-200/50 rounded-3xl overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-center gap-4">
                    <div className="relative flex-1 w-full sm:max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Buscar por ID o Email del cliente..."
                            className="pl-9 h-11 border-slate-200 bg-white w-full rounded-xl shadow-sm focus:ring-blue-500"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 font-bold border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4">ID</th>
                                <th className="px-6 py-4">Fecha</th>
                                <th className="px-6 py-4">Monto</th>
                                <th className="px-6 py-4">Estado Pago</th>
                                <th className="px-6 py-4 text-right">Detalles</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {sales.map((sale) => (
                                <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 font-black text-slate-800">#{sale.id}</td>
                                    <td className="px-6 py-4 text-slate-500 font-medium">
                                        {new Date(sale.created_at).toLocaleDateString()}
                                    </td>
                                    <td className="px-6 py-4 font-black text-slate-900">
                                        ${sale.total_amount.toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge className={`border-none px-3 font-bold ${getStatusColor(sale.payment_status)}`}>
                                            {sale.payment_status?.toUpperCase()}
                                        </Badge>
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Button variant="outline" size="sm" className="rounded-lg h-9 w-9 p-0 text-blue-600 border-blue-50 bg-blue-50 hover:bg-blue-100" onClick={() => setSelectedSale(sale)}>
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-white">
                    <span className="text-[10px] uppercase font-black text-slate-400 tracking-widest">Página {page}</span>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => fetchSales(page - 1)} className="rounded-xl">Anterior</Button>
                        <Button variant="outline" size="sm" disabled={!hasMore} onClick={() => fetchSales(page + 1)} className="rounded-xl">Siguiente</Button>
                    </div>
                </div>
            </Card>

            <Dialog open={!!selectedSale} onOpenChange={() => setSelectedSale(null)}>
                <DialogContent className="sm:max-w-[500px] bg-white rounded-3xl overflow-hidden p-0 border-none shadow-2xl">
                    <DialogHeader className="p-6 bg-slate-900 text-white">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-600 rounded-xl"><Package className="h-6 w-6" /></div>
                            <div>
                                <DialogTitle className="font-black text-xl tracking-tight">Detalles del Pedido #{selectedSale?.id}</DialogTitle>
                                <p className="text-[10px] text-blue-200 uppercase font-bold tracking-widest mt-0.5">Gestión Administrativa Biosäni</p>
                            </div>
                        </div>
                    </DialogHeader>
                    {selectedSale && (
                        <div className="p-6 space-y-6">
                            <div className="grid grid-cols-2 gap-4">
                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <p className="text-[10px] uppercase font-black text-slate-400 mb-1">Monto Total</p>
                                    <p className="font-black text-2xl text-slate-900">${selectedSale.total_amount.toLocaleString()}</p>
                                </div>
                                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                    <p className="text-[10px] uppercase font-black text-slate-400 mb-1">Estatus Pago</p>
                                    <Badge className={`${getStatusColor(selectedSale.payment_status)} border-none py-1.5 px-4 text-[11px] font-black uppercase shadow-sm`}>
                                        {selectedSale.payment_status}
                                    </Badge>
                                </div>
                            </div>

                            <div className="space-y-3">
                                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><MapPin className="h-3 w-3" /> Envío / Entrega</h4>
                                <div className="bg-white p-3.5 rounded-2xl border border-slate-200 shadow-sm flex items-start gap-3">
                                    <p className="text-xs text-slate-700 font-bold leading-relaxed italic">
                                        "{selectedSale.shipping_address || "Cita programada para recolección en Tienda Biosäni."}"
                                    </p>
                                </div>
                            </div>

                            {selectedSale.customer_rfc && selectedSale.customer_rfc !== "N/A" && (
                                <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                                    <h4 className="text-[10px] font-black text-blue-700 uppercase mb-3 flex items-center gap-1.5">
                                        <Building2 className="h-3.5 w-3.5" /> Datos Fiscales
                                    </h4>
                                    <div className="space-y-2 text-xs">
                                        <div className="flex justify-between border-b border-blue-100/50 pb-1">
                                            <span className="text-blue-600 font-medium">RFC:</span>
                                            <span className="font-mono font-black text-slate-800">{selectedSale.customer_rfc}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-blue-600 font-medium">Nombre:</span>
                                            <span className="font-bold text-slate-800 text-right">{selectedSale.customer_name}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="pt-2">
                                <h3 className="font-black text-slate-700 text-[10px] uppercase mb-2 text-blue-600 flex items-center gap-1.5">
                                    <Clock className="w-3.5 h-3.5" /> Bitácora Unificada (Sync)
                                </h3>
                                <div className="text-[10px] font-mono bg-slate-900 text-blue-100 p-4 rounded-2xl border border-slate-800 max-h-[140px] overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-xl custom-scrollbar">
                                    {selectedSale.all_notes || selectedSale.notes || "Iniciando trazabilidad..."}
                                </div>
                            </div>
                        </div>
                    )}
                    <DialogFooter className="p-6 bg-slate-50 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
                        {selectedSale?.payment_status === 'pending' && (
                            <>
                                <Button
                                    onClick={() => handleApprovePayment(selectedSale.id)}
                                    disabled={updating}
                                    className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white font-black rounded-xl shadow-lg shadow-green-100"
                                >
                                    <CheckCircle className="mr-2 h-4 w-4" /> Validar Pago
                                </Button>
                                <Button
                                    variant="destructive"
                                    onClick={() => handleCancelOrder(selectedSale.id)}
                                    disabled={updating}
                                    className="w-full sm:w-auto bg-red-600 hover:bg-red-700 text-white font-black rounded-xl shadow-lg shadow-red-100"
                                >
                                    <XCircle className="mr-2 h-4 w-4" /> Cancelar / Devolver Stock
                                </Button>
                            </>
                        )}
                        <Button variant="outline" onClick={() => setSelectedSale(null)} className="w-full sm:w-auto rounded-xl font-bold border-slate-200">Cerrar</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default function AdminPedidosPage() {
    return (
        <Suspense fallback={<div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-600" /></div>}>
            <PedidosContent />
        </Suspense>
    );
}
