'use client';

import { useState, useEffect } from 'react';
import { useAuthStore } from '@/store/auth-store';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Loader2, RefreshCcw, Search, Eye, CheckCircle, PackageSearch, PackageCheck, Package, Building2, MapPin, Check, XCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

export default function AdminPedidosPage() {
    const { token, user } = useAuthStore();
    const [sales, setSales] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState("");
    const [filterType, setFilterType] = useState<"all" | "pending" | "approved">("all");
    const [selectedSale, setSelectedSale] = useState<any>(null);
    const [updating, setUpdating] = useState(false);
    const [trackingData, setTrackingData] = useState({ company: '', number: '' });

    // Reset tracking data when modal opens with a new sale
    useEffect(() => {
        if (selectedSale) {
            setTrackingData({ company: selectedSale.tracking_company || '', number: selectedSale.tracking_number || '' });
        }
    }, [selectedSale]);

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
            let url = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/my-sales/?skip=${skip}&limit=${ITEMS_PER_PAGE}`;
            if (filterType !== "all") url += `&status=${filterType}`;
            if (debouncedSearch) url += `&search=${encodeURIComponent(debouncedSearch)}`;

            const res = await fetch(url, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setSales(data);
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
        const userRole = user?.role?.toLowerCase() || '';
        if (!['admin', 'webmaster', 'empleado'].includes(userRole)) {
            toast.error("No tienes permisos para aprobar pagos");
            return;
        }

        setUpdating(true);
        try {
            toast.info("Actualizando estado de pago...");
            // Llamada al backend
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/online/${saleId}/approve`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.detail || "Error del servidor al aprobar el pago");
            }

            setSales(sales.map(s => s.id === saleId ? { ...s, payment_status: 'approved' } : s));
            if (selectedSale && selectedSale.id === saleId) {
                setSelectedSale({ ...selectedSale, payment_status: 'approved' });
            }
            toast.success("Pago marcado como aprobado exitosamente");

        } catch (e: any) {
            console.error(e);
            toast.error(e.message || "Error al aprobar pago");
        } finally {
            setUpdating(false);
        }
    }

    const handleCancelOrder = async (saleId: number) => {
        if (!canApprove) {
            toast.error("No tienes permisos para cancelar pedidos");
            return;
        }

        if(!confirm("⚠️ ATENCIÓN: ¿Estás seguro de cancelar y rechazar esta orden? Esta acción devolverá los productos afectados al inventario y marcará el estatus como cancelado. Esta acción no se puede deshacer.")) return;

        setUpdating(true);
        try {
            toast.info("Cancelando orden y restaurando stock...");
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/online/${saleId}/cancel`, {
                method: "PUT",
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.detail || "Error del servidor al cancelar la orden");
            }

            setSales(sales.map(s => s.id === saleId ? { ...s, payment_status: 'cancelled', shipping_status: 'cancelled' } : s));
            if (selectedSale && selectedSale.id === saleId) {
                setSelectedSale({ ...selectedSale, payment_status: 'cancelled', shipping_status: 'cancelled' });
            }
            toast.success("Orden cancelada y stock restaurado a inventario.");

        } catch (e: any) {
            console.error(e);
            toast.error(e.message || "Error al cancelar orden");
        } finally {
            setUpdating(false);
        }
    }

    const handleUpdateShipping = async (saleId: number, status: string, requireTracking: boolean = false) => {
        if (!canApprove) {
            toast.error("No tienes permisos para modificar el estado logístico");
            return;
        }

        if (requireTracking && (!trackingData.company || !trackingData.number)) {
            toast.error("Por favor ingresa la paquetería y número de guía");
            return;
        }

        setUpdating(true);
        try {
            toast.info("Actualizando estado logístico...");
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/online/${saleId}/shipping`, {
                method: "PUT",
                headers: {
                    "Authorization": `Bearer ${token}`,
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    status,
                    tracking_company: requireTracking ? trackingData.company : null,
                    tracking_number: requireTracking ? trackingData.number : null
                })
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.detail || "Error del servidor al actualizar estado logístico");
            }

            const updatedSales = sales.map(s => s.id === saleId ? {
                ...s,
                shipping_status: status,
                ...(requireTracking ? { tracking_company: trackingData.company } : {}),
                ...(requireTracking ? { tracking_number: trackingData.number } : {})
            } : s);

            setSales(updatedSales);
            if (selectedSale && selectedSale.id === saleId) {
                setSelectedSale(updatedSales.find(s => s.id === saleId));
            }
            toast.success("Estado logístico actualizado exitosamente");
        } catch (e: any) {
            console.error(e);
            toast.error(e.message || "Error al actualizar estado logístico");
        } finally {
            setUpdating(false);
        }
    }

    const filteredSales = sales; // Ya vienen filtrados del server

    if (loading) return <div className="flex h-64 items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-600" /></div>;

    const canApprove = ['admin', 'webmaster', 'empleado'].includes(user?.role?.toLowerCase() || '');

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight">Gestión de Pedidos</h2>
                <Button onClick={() => fetchSales(1)} variant="outline" className="gap-2">
                    <RefreshCcw className="h-4 w-4" /> Actualizar
                </Button>
            </div>

            <Card className="border-none shadow-xl shadow-slate-200/50 rounded-2xl overflow-hidden">
                <div className="p-4 border-b border-slate-100 bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div className="relative flex-1 w-full sm:max-w-sm">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <Input
                            placeholder="Buscar Pedido por ID..."
                            className="pl-9 h-10 border-slate-200 bg-white w-full"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <div className="flex gap-2 w-full sm:w-auto overflow-x-auto pb-2 sm:pb-0">
                        <Button
                            variant={filterType === "all" ? "default" : "outline"}
                            onClick={() => setFilterType("all")}
                            className="whitespace-nowrap rounded-xl"
                            size="sm"
                        >
                            Todos
                        </Button>
                        <Button
                            variant={filterType === "pending" ? "default" : "outline"}
                            onClick={() => setFilterType("pending")}
                            className={filterType === "pending" ? "bg-amber-500 hover:bg-amber-600 rounded-xl" : "whitespace-nowrap rounded-xl"}
                            size="sm"
                        >
                            Solo Pendientes
                        </Button>
                        <Button
                            variant={filterType === "approved" ? "default" : "outline"}
                            onClick={() => setFilterType("approved")}
                            className={filterType === "approved" ? "bg-green-600 hover:bg-green-700 rounded-xl" : "whitespace-nowrap rounded-xl"}
                            size="sm"
                        >
                            Solo Aprobados
                        </Button>
                    </div>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="bg-slate-50 text-slate-500 font-medium border-b border-slate-100">
                            <tr>
                                <th className="px-6 py-4">ID Pedido</th>
                                <th className="px-6 py-4">Fecha</th>
                                <th className="px-6 py-4">Modalidad</th>
                                <th className="px-6 py-4">Monto</th>
                                <th className="px-6 py-4">Estado Pago</th>
                                <th className="px-6 py-4">Logística</th>
                                <th className="px-6 py-4 text-right">Acciones</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredSales.map((sale) => (
                                <tr key={sale.id} className="hover:bg-slate-50/50 transition-colors">
                                    <td className="px-6 py-4 font-bold text-slate-800">#{sale.id}</td>
                                    <td className="px-6 py-4 text-slate-600">
                                        {new Date(sale.created_at).toLocaleDateString('es-MX', {
                                            day: '2-digit', month: 'short', year: 'numeric',
                                            hour: '2-digit', minute: '2-digit'
                                        })}
                                    </td>
                                    <td className="px-6 py-4">
                                        <Badge variant="outline" className="capitalize bg-white">{sale.sale_type}</Badge>
                                    </td>
                                    <td className="px-6 py-4 font-bold text-slate-900">
                                        ${sale.total_amount.toLocaleString()}
                                    </td>
                                    <td className="px-6 py-4">
                                        {sale.payment_status === 'approved' || sale.payment_status === 'completed' ? (
                                            <Badge className="bg-green-100 text-green-700 hover:bg-green-200 border-none">Aprobado</Badge>
                                        ) : sale.payment_status === 'pending' ? (
                                            <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-200 border-none">Pendiente</Badge>
                                        ) : (
                                            <Badge className="bg-red-100 text-red-700 hover:bg-red-200 border-none capitalize">{sale.payment_status}</Badge>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {sale.shipping_status === 'pickup' ? (
                                            <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-200 border-none">Recoger en Tienda</Badge>
                                        ) : sale.shipping_status === 'pending' ? (
                                            <Badge className="bg-slate-100 text-slate-700 border-none">Por Procesar</Badge>
                                        ) : sale.shipping_status === 'processing' ? (
                                            <Badge className="bg-amber-100 text-amber-700 border-none">Preparando</Badge>
                                        ) : sale.shipping_status === 'shipped' ? (
                                            <Badge className="bg-blue-100 text-blue-700 border-none">Enviado</Badge>
                                        ) : sale.shipping_status === 'delivered' ? (
                                            <Badge className="bg-emerald-100 text-emerald-700 border-none">Entregado/Finalizado</Badge>
                                        ) : (
                                            <Badge className="capitalize" variant="outline">{sale.shipping_status}</Badge>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            className="h-8 w-8 p-0 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                                            onClick={() => setSelectedSale(sale)}
                                        >
                                            <Eye className="h-4 w-4" />
                                        </Button>
                                    </td>
                                </tr>
                            ))}
                            {filteredSales.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                                        No se encontraron pedidos.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
                {/* ── Paginación de Pedidos ── */}
                <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
                    <span className="text-xs text-slate-500 italic">Página {page}</span>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page <= 1 || loading}
                            onClick={() => fetchSales(page - 1)}
                            className="rounded-xl h-9 px-4"
                        >
                            Anterior
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={!hasMore || loading}
                            onClick={() => fetchSales(page + 1)}
                            className="rounded-xl h-9 px-4"
                        >
                            Siguiente
                        </Button>
                    </div>
                </div>
            </Card>

            <Dialog open={!!selectedSale} onOpenChange={() => setSelectedSale(null)}>
                <DialogContent className="sm:max-w-[500px] bg-white max-h-[90vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Detalles del Pedido #{selectedSale?.id}</DialogTitle>
                    </DialogHeader>
                    {selectedSale && (
                        <div className="space-y-4 py-4 text-sm">
                            <div className="grid grid-cols-2 gap-4 border-b pb-4">
                                <div>
                                    <p className="text-slate-500 mb-1">Monto Total:</p>
                                    <p className="font-bold text-xl">${selectedSale.total_amount.toLocaleString()}</p>
                                </div>
                                <div>
                                    <p className="text-slate-500 mb-1">Estado de Pago:</p>
                                    {selectedSale.payment_status === 'pending' ? (
                                        <Badge className="bg-amber-100 text-amber-700 border-none">Pendiente de Pago</Badge>
                                    ) : (
                                        <Badge className="bg-green-100 text-green-700 border-none uppercase">{selectedSale.payment_status}</Badge>
                                    )}
                                </div>
                            </div>

                            {selectedSale.customer_rfc && selectedSale.customer_rfc !== "N/A" && (
                                <div className="bg-blue-50/50 p-4 rounded-xl border border-blue-110/50 mb-4 shadow-sm animate-in fade-in slide-in-from-top-2 duration-300">
                                    <h4 className="text-[10px] font-black text-blue-700 uppercase tracking-widest mb-2 flex items-center gap-1.5 px-1">
                                        <Building2 className="h-3.5 w-3.5" /> Información Fiscal para Factura
                                    </h4>
                                    <div className="grid grid-cols-1 gap-2.5 text-[13px] bg-white p-3 rounded-lg border border-blue-100/40">
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400 text-xs">RFC del Usuario:</span>
                                            <span className="font-mono font-bold text-slate-800 bg-slate-100 px-1.5 py-0.5 rounded">{selectedSale.customer_rfc}</span>
                                        </div>
                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-400 text-xs">Nombre / Razón Social:</span>
                                            <span className="font-semibold text-slate-800 text-right">{selectedSale.customer_name}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div>
                                <p className="text-slate-500 font-medium mb-1">Dirección / Datos de Entrega:</p>
                                <p className="bg-slate-50 p-3 rounded-lg text-slate-700 font-bold border border-slate-200 line-clamp-3 shadow-inner">
                                    {selectedSale.shipping_address 
                                        ? selectedSale.shipping_address 
                                        : "🏪 Recolección en Tienda (El cliente pasará a la sucursal por él)."}
                                </p>
                            </div>

                            {selectedSale.notes && (
                                <div>
                                    <p className="text-slate-500 font-medium mb-1">Notas del Cliente:</p>
                                    <p className="bg-yellow-50 p-3 rounded-lg text-yellow-800 border border-yellow-100 italic">
                                        "{selectedSale.notes}"
                                    </p>
                                </div>
                            )}

                            {/* Timeline Logística */}
                            <div className="mt-6 pt-4 border-t border-slate-100">
                                <h4 className="font-bold text-slate-800 mb-4">Estado Logístico</h4>

                                {selectedSale.payment_status === 'cancelled' || selectedSale.shipping_status === 'cancelled' ? (
                                    <div className="p-4 bg-red-50 border border-red-100 rounded-xl flex items-center gap-3">
                                        <XCircle className="h-6 w-6 text-red-500" />
                                        <div>
                                            <p className="font-bold text-red-700">Orden Cancelada</p>
                                            <p className="text-sm text-red-600">El pago fue rechazado y el stock fue restaurado al inventario general.</p>
                                        </div>
                                    </div>
                                ) : (!selectedSale.shipping_address || selectedSale.shipping_status === 'pickup' || (selectedSale.shipping_status === 'delivered' && !selectedSale.shipping_address)) ? (
                                    // -------- FLUJO PICKUP --------
                                    <div className="space-y-4">
                                        <div className="flex items-center gap-4">
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selectedSale.shipping_status === 'delivered' ? 'bg-emerald-100 text-emerald-600' : 'bg-purple-100 text-purple-600'}`}>
                                                {selectedSale.shipping_status === 'delivered' ? <Check className="h-5 w-5" /> : <Building2 className="h-5 w-5" />}
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-slate-800">Recogida en Tienda</p>
                                                <p className="text-xs text-slate-500">
                                                    {selectedSale.shipping_status === 'delivered' ? 'El cliente ya recogió su pedido.' : 'Esperando a que el cliente pase por su mercancía.'}
                                                </p>
                                            </div>
                                            {selectedSale.shipping_status !== 'delivered' && selectedSale.payment_status === 'approved' && canApprove && (
                                                <Button size="sm" onClick={() => handleUpdateShipping(selectedSale.id, 'delivered')} disabled={updating} className="bg-emerald-600 hover:bg-emerald-700">
                                                    Marcar como Finalizado/Entregado
                                                </Button>
                                            )}
                                        </div>
                                    </div>
                                ) : (
                                    // -------- FLUJO ENVÍO --------
                                    <div className="space-y-4">
                                        {/* 1. Por Procesar */}
                                        <div className="flex items-center gap-4 opacity-50">
                                            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-slate-100 text-slate-600">
                                                <Check className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1">
                                                <p className="font-bold text-slate-800 line-through">Por Procesar</p>
                                            </div>
                                        </div>

                                        {/* 2. Preparando */}
                                        <div className={`flex items-start gap-4 ${selectedSale.shipping_status === 'pending' && selectedSale.payment_status === 'approved' ? 'opacity-100' : (['processing', 'shipped', 'delivered'].includes(selectedSale.shipping_status) ? 'opacity-50' : 'opacity-40')}`}>
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${['processing', 'shipped', 'delivered'].includes(selectedSale.shipping_status) ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-400'}`}>
                                                {['shipped', 'delivered'].includes(selectedSale.shipping_status) ? <Check className="h-5 w-5" /> : <Package className="h-5 w-5" />}
                                            </div>
                                            <div className="flex-1 mt-2">
                                                <p className={`font-bold text-slate-800 ${['shipped', 'delivered'].includes(selectedSale.shipping_status) ? 'line-through' : ''}`}>Preparando Paquete</p>
                                                {selectedSale.shipping_status === 'pending' && selectedSale.payment_status === 'approved' && canApprove && (
                                                    <Button size="sm" variant="outline" className="mt-2" onClick={() => handleUpdateShipping(selectedSale.id, 'processing')} disabled={updating}>
                                                        Comenzar Preparación
                                                    </Button>
                                                )}
                                            </div>
                                        </div>

                                        {/* 3. Enviado */}
                                        <div className={`flex items-start gap-4 ${selectedSale.shipping_status === 'processing' ? 'opacity-100' : (['shipped', 'delivered'].includes(selectedSale.shipping_status) ? 'opacity-50' : 'opacity-40')}`}>
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${['shipped', 'delivered'].includes(selectedSale.shipping_status) ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'}`}>
                                                {['delivered'].includes(selectedSale.shipping_status) ? <Check className="h-5 w-5" /> : <PackageCheck className="h-5 w-5" />}
                                            </div>
                                            <div className="flex-1 mt-2">
                                                <p className={`font-bold text-slate-800 ${['delivered'].includes(selectedSale.shipping_status) ? 'line-through' : ''}`}>Enviado con Paquetería</p>
                                                {selectedSale.shipping_status === 'processing' && canApprove && (
                                                    <div className="mt-3 p-3 bg-blue-50/50 rounded-xl border border-blue-100 space-y-3">
                                                        <div className="grid grid-cols-2 gap-3">
                                                            <div className="space-y-1">
                                                                <label className="text-xs font-bold text-slate-600">Paquetería</label>
                                                                <Input placeholder="Ej. FedEx, DHL" className="h-8 text-sm" value={trackingData.company} onChange={(e) => setTrackingData({ ...trackingData, company: e.target.value })} />
                                                            </div>
                                                            <div className="space-y-1">
                                                                <label className="text-xs font-bold text-slate-600">No. de Guía</label>
                                                                <Input placeholder="Ej. TRK12345678" className="h-8 text-sm uppercase" value={trackingData.number} onChange={(e) => setTrackingData({ ...trackingData, number: e.target.value.toUpperCase() })} />
                                                            </div>
                                                        </div>
                                                        <Button size="sm" className="w-full bg-blue-600 hover:bg-blue-700" onClick={() => handleUpdateShipping(selectedSale.id, 'shipped', true)} disabled={updating}>
                                                            Confirmar Envío
                                                        </Button>
                                                    </div>
                                                )}
                                                {/* Mostrar guía si ya está enviado */}
                                                {['shipped', 'delivered'].includes(selectedSale.shipping_status) && selectedSale.tracking_company && (
                                                    <div className="mt-2 text-xs bg-slate-50 p-2 rounded border border-slate-100 inline-block">
                                                        <span className="font-semibold text-slate-600">{selectedSale.tracking_company}:</span> <span className="font-mono text-slate-800">{selectedSale.tracking_number}</span>
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* 4. Entregado */}
                                        <div className={`flex items-start gap-4 ${selectedSale.shipping_status === 'shipped' ? 'opacity-100' : (selectedSale.shipping_status === 'delivered' ? 'opacity-100' : 'opacity-40')}`}>
                                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${selectedSale.shipping_status === 'delivered' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                                                <MapPin className="h-5 w-5" />
                                            </div>
                                            <div className="flex-1 mt-2">
                                                <p className="font-bold text-slate-800">Entregado al Cliente</p>
                                                {selectedSale.shipping_status === 'shipped' && canApprove && (
                                                    <Button size="sm" className="mt-2 bg-emerald-600 hover:bg-emerald-700" onClick={() => handleUpdateShipping(selectedSale.id, 'delivered')} disabled={updating}>
                                                        Marcar como Entregado
                                                    </Button>
                                                )}
                                                {selectedSale.shipping_status === 'delivered' && (
                                                    <p className="text-xs text-emerald-600 font-medium mt-1">El paquete ha llegado a su destino final.</p>
                                                )}
                                            </div>
                                        </div>

                                    </div>
                                )}
                            </div>

                        </div>
                    )}
                    <DialogFooter className="flex-col sm:flex-row gap-2 border-t pt-4">
                        {selectedSale?.payment_status === 'pending' && canApprove && (
                            <Button
                                onClick={() => handleApprovePayment(selectedSale.id)}
                                disabled={updating}
                                className="w-full sm:w-auto bg-green-600 hover:bg-green-700 text-white"
                            >
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Validar Pago Manualmente
                            </Button>
                        )}
                        {selectedSale?.payment_status !== 'cancelled' && selectedSale?.shipping_status !== 'delivered' && selectedSale?.shipping_status !== 'returned' && canApprove && (
                            <Button
                                onClick={() => handleCancelOrder(selectedSale.id)}
                                disabled={updating}
                                variant="destructive"
                                className="w-full sm:w-auto"
                            >
                                <XCircle className="mr-2 h-4 w-4" />
                                Cancelar / Rechazar Orden
                            </Button>
                        )}
                        <Button variant="outline" onClick={() => setSelectedSale(null)} className="w-full sm:w-auto">
                            Cerrar
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
