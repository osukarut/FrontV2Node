"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, Package, Truck, Store, MapPin, Clock, CheckCircle2, Settings2, MessageSquare, XCircle, ShoppingBag, Search, Filter, ShieldCheck, UserCheck, StickyNote, Box, User, AlertTriangle, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

function EnviosContent() {
    const { token, user, hasPermission } = useAuthStore();
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
    const [shippingMethod, setShippingMethod] = useState<'store' | 'parcel'>('store');
    const [trackingNumber, setTrackingNumber] = useState('');
    const [trackingCompany, setTrackingCompany] = useState('');
    const [shippingNotes, setShippingNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [repartidors, setRepartidors] = useState<any[]>([]);
    const [selectedRepartidor, setSelectedRepartidor] = useState<string>("");
    const [manualShippingCost, setManualShippingCost] = useState<string>("");

    const [filterStatus, setFilterStatus] = useState("all");
    const [searchTerm, setSearchTerm] = useState("");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    const canManageAllRepartidors = hasPermission('shipping:manage');

    const isPickupInStore = selectedOrder?.dest_address?.toLowerCase().includes("recolecci") || 
                           selectedOrder?.dest_address?.toLowerCase().includes("pick-up") || 
                           selectedOrder?.dest_address?.toLowerCase().includes("sucursal") ||
                           !selectedOrder?.dest_address;

    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(searchTerm), 500);
        return () => clearTimeout(timer);
    }, [searchTerm]);

    const loadOrders = async () => {
        if (!token) return;
        setLoading(true);
        try {
            const repRes = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/shipping/repartidors`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (repRes.ok) setRepartidors(await repRes.json());

            let url = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/shipping/shipments?status=${filterStatus}`;
            if (debouncedSearch) url += `&search=${encodeURIComponent(debouncedSearch)}`;
            const shipRes = await fetch(url, { headers: { 'Authorization': `Bearer ${token}` } });
            if (shipRes.ok) setOrders(await shipRes.json());
        } catch (err) { } finally { setLoading(false); }
    };

    useEffect(() => { loadOrders(); }, [token, filterStatus, debouncedSearch]);

    useEffect(() => {
        if (selectedOrder && !canManageAllRepartidors) {
            setSelectedRepartidor(user?.id.toString() || "");
        } else if (!selectedOrder) {
            setSelectedRepartidor("");
            setManualShippingCost("");
        }
        if (selectedOrder) {
            setManualShippingCost(selectedOrder.sales?.shipping_cost?.toString() || "");
        }
    }, [selectedOrder, user]);

    const handleStatusUpdate = async (newStatus: string) => {
        if (!selectedOrder) return;
        setIsSubmitting(true);
        try {
            let finalNotes = shippingNotes;
            if (selectedRepartidor && newStatus === 'shipped') {
                const rep = repartidors.find(r => r.id.toString() === selectedRepartidor);
                finalNotes = `[ASIGNACIÓN REPARTIDOR]: ${rep?.full_name || rep?.email}\n${shippingNotes}`;
            }
            if (isPickupInStore && newStatus === 'pickup') {
                finalNotes = `[MOVIMIENTO]: Marcado como LISTO PARA RECOLECCIÓN EN TIENDA.\n${shippingNotes}`;
            }
            if (newStatus === 'returned') {
                finalNotes = `[INCIDENCIA]: Paquete regréso a almacén para reintento.\n${shippingNotes}`;
            }

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/shipping/${selectedOrder.id}/status`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({
                    sale_id: selectedOrder.sale_id,
                    status: newStatus.toUpperCase(),
                    tracking_code: trackingNumber,
                    carrier: shippingMethod === 'store' ? (isPickupInStore ? 'ENTREGA_EN_TIENDA' : 'REPARTO_LOCAL_BIOSANI') : trackingCompany,
                    notes: finalNotes,
                    shipping_cost: manualShippingCost
                })
            });
            if (res.ok) {
                toast.success('Estado actualizado correctamente');
                setSelectedOrder(null);
                setShippingNotes("");
                loadOrders();
            } else { throw new Error("Error al actualizar"); }
        } catch (error: any) { toast.error(error.message); } finally { setIsSubmitting(false); }
    };

    const handleCancelAndRestock = async () => {
        if (!selectedOrder) return;
        if (!confirm("⚠️ ¿ESTÁS SEGURO?\n\nEsta acción cancelará el pedido permanentemente y REGRESARÁ LOS ARTÍCULOS AL STOCK DEL INVENTARIO.")) return;
        
        setIsSubmitting(true);
        try {
            // Utilizamos el endpoint de cancelación atómica que ya configuramos
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/sales/online/${selectedOrder.sale_id}/cancel`, {
                method: 'PUT',
                headers: { 
                    'Content-Type': 'application/json', 
                    'Authorization': `Bearer ${token}` 
                },
                body: JSON.stringify({
                    reason: `Cancelado desde Dashboard Logístico: ${shippingNotes || 'Cancelación manual'}`
                })
            });

            if (res.ok) {
                toast.success('Pedido cancelado y Stock restaurado satisfactoriamente');
                setSelectedOrder(null);
                setShippingNotes("");
                loadOrders();
            } else {
                const data = await res.json();
                throw new Error(data.error || "No se pudo cancelar el pedido");
            }
        } catch (error: any) {
            toast.error(error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusColor = (status: string) => {
        const s = status?.toLowerCase();
        switch (s) {
            case 'pending': return 'bg-amber-100 text-amber-700 border-amber-200';
            case 'processing': return 'bg-blue-100 text-blue-700 border-blue-200';
            case 'shipped':
            case 'pickup': return 'bg-purple-100 text-purple-700 border-purple-200';
            case 'delivered': return 'bg-green-100 text-green-700 border-green-200';
            case 'returned': return 'bg-orange-100 text-orange-700 border-orange-200';
            case 'cancelled': return 'bg-red-100 text-red-700 border-red-200';
            default: return 'bg-slate-100 text-slate-700 border-slate-200';
        }
    };

    return (
        <div className="p-1 sm:p-4 md:p-8 bg-slate-50/20 min-h-screen space-y-6">
            <div className="max-w-[1400px] mx-auto space-y-8">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pb-6 border-b border-slate-200/60">
                    <div className="flex items-center gap-4">
                        <div className="p-4 bg-blue-600 rounded-[2rem] shadow-2xl shadow-blue-200">
                            <Truck className="h-10 w-10 text-white" />
                        </div>
                        <div>
                            <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">Centro Logístico</h1>
                            <p className="text-slate-400 font-black uppercase text-[11px] tracking-[0.3em] mt-1 flex items-center gap-2">
                                <Box className="w-3 h-3" /> Distribución Biosäni V2
                            </p>
                        </div>
                    </div>
                </div>

                <Card className="border-none shadow-2xl shadow-slate-200/40 rounded-[2.5rem] overflow-hidden bg-white/80 backdrop-blur-md">
                    <div className="p-6 md:p-8 flex flex-col gap-8">
                        <div className="relative group">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-slate-300 group-focus-within:text-blue-500 transition-colors" />
                            <Input 
                                placeholder="Escribe el # de Ticket o el email del cliente para buscar..." 
                                className="pl-16 h-16 bg-slate-50/50 border-2 border-slate-100 rounded-3xl font-bold text-lg text-slate-800 focus:bg-white focus:border-blue-500 focus:ring-4 focus:ring-blue-50 transition-all shadow-inner"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="flex flex-wrap gap-3 items-center">
                            <div className="flex items-center gap-3 px-4 py-2 bg-slate-100 rounded-2xl mr-2">
                                <Filter className="w-4 h-4 text-slate-400" />
                                <span className="text-[11px] uppercase font-black tracking-widest text-slate-500">Etapas:</span>
                            </div>
                            {[
                                { id: "all", label: "Toda la Operación" },
                                { id: "pending", label: "Por Surtir" },
                                { id: "processing", label: "En Almacén" },
                                { id: "shipped", label: "En Ruta" },
                                { id: "delivered", label: "Completados" },
                                { id: "returned", label: "Incidencias" }
                            ].map(f => (
                                <button 
                                    key={f.id} 
                                    onClick={() => setFilterStatus(f.id)} 
                                    className={`px-6 py-3 rounded-2xl text-xs font-black uppercase tracking-tight transition-all border-2 ${filterStatus === f.id ? 'border-blue-600 bg-blue-600 text-white shadow-xl shadow-blue-200 -translate-y-1' : 'border-slate-100 bg-white text-slate-500 hover:border-slate-300 hover:bg-slate-50'}`}
                                >
                                    {f.label}
                                </button>
                            ))}
                        </div>
                    </div>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-20">
                    {loading ? (
                         Array(6).fill(0).map((_, i) => <Card key={i} className="h-64 animate-pulse rounded-[2.5rem] border-none bg-slate-100/50" />)
                    ) : orders.length === 0 ? (
                        <div className="col-span-full py-32 text-center text-slate-300">
                            <Package className="w-20 h-20 mx-auto mb-4 opacity-20" />
                            <h3 className="text-sm font-black uppercase tracking-widest">Sin gestiones pendientes</h3>
                        </div>
                    ) : (
                        orders.map((order) => (
                            <Card key={order.sale_id} className="overflow-hidden border-none shadow-xl hover:shadow-2xl transition-all bg-white group rounded-[2.5rem] hover:-translate-y-2 border-b-8 border-b-transparent hover:border-b-blue-600 active:scale-[0.98]">
                                <div className="p-8 space-y-6">
                                    <div className="flex justify-between items-start">
                                        <div className="space-y-1">
                                            <p className="text-[11px] font-black text-slate-300 uppercase tracking-[0.2em]">Ticket logístico</p>
                                            <h3 className="text-4xl font-black text-slate-900 tracking-tighter italic">#{order.sale_id}</h3>
                                        </div>
                                        <Badge className={`font-black uppercase text-[10px] px-4 py-1.5 shadow-sm border-none rounded-full ${getStatusColor(order.status)}`}>
                                            {order.status}
                                        </Badge>
                                    </div>

                                    <div className="space-y-3 bg-slate-50/50 p-4 rounded-3xl border border-slate-100">
                                        <div className="flex items-center gap-3">
                                            <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></div>
                                            <p className="text-xs font-black text-slate-700 truncate">{order.sales?.users?.email}</p>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            {order.dest_address?.toLowerCase().includes("recolecci") ? <Store className="w-4 h-4 text-purple-500" /> : <MapPin className="w-4 h-4 text-slate-300" />}
                                            <p className="text-xs font-bold text-slate-400 italic truncate">{order.dest_address || "En sucursal (Pick-up)"}</p>
                                        </div>
                                    </div>

                                    <Button className="w-full bg-slate-900 hover:bg-blue-600 text-white font-black rounded-[1.2rem] h-14 text-sm uppercase tracking-widest shadow-lg transition-all flex items-center justify-center gap-3" onClick={() => setSelectedOrder(order)}>
                                        Gestionar <Settings2 className="w-5 h-5" />
                                    </Button>
                                </div>
                            </Card>
                        ))
                    )}
                </div>
            </div>

            <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
                <DialogContent className="p-0 sm:max-w-[700px] bg-white rounded-[3rem] overflow-hidden border-none shadow-2xl h-[92vh] flex flex-col">
                    <DialogHeader className="p-8 bg-slate-950 text-white relative shrink-0">
                        <div className="relative z-10 flex items-center justify-between">
                            <div className="flex items-center gap-5">
                                <div className="p-3 bg-blue-600 rounded-3xl shadow-2xl shadow-blue-500/20 ring-4 ring-blue-500/10">
                                    <Truck className="h-8 w-8 text-white" />
                                </div>
                                <div>
                                    <DialogTitle className="font-black text-3xl tracking-tighter uppercase italic leading-none">Logística #{selectedOrder?.sale_id}</DialogTitle>
                                    <p className="text-[11px] text-blue-400 font-black uppercase tracking-[0.3em] mt-2">Biosäni Operational Dashboard</p>
                                </div>
                            </div>
                        </div>
                        <div className="absolute top-0 right-[-20px] p-8 opacity-5">
                            <Package className="w-40 h-40 transform rotate-12" />
                        </div>
                    </DialogHeader>

                    <div className="flex-1 overflow-y-auto custom-scrollbar p-6 md:p-10 space-y-8 bg-slate-50/30 font-bold overflow-x-hidden">
                        {selectedOrder && (
                            <>
                                <div className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-100/80 flex flex-col gap-6 shadow-xl shadow-slate-200/20">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Destinatario Final</p>
                                            <p className="text-base font-black text-slate-900 border-b-2 border-blue-50 pb-2">{selectedOrder.sales?.users?.email}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[10px] font-black text-slate-300 uppercase tracking-[0.2em]">Canal de Contacto</p>
                                            <p className="text-base font-black text-slate-900 border-b-2 border-blue-50 pb-2">
                                                {selectedOrder.sales?.users?.phone || selectedOrder.dest_address?.match(/Tel:\s*(.*)$/)?.[1]?.trim() || "S/N"}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                        <div className="space-y-1">
                                            <p className="text-[9px] font-black text-slate-400 uppercase">Ciudad</p>
                                            <p className="text-xs font-bold text-slate-700">{selectedOrder.sales?.shipping_city || "---"}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[9px] font-black text-slate-400 uppercase">Estado</p>
                                            <p className="text-xs font-bold text-slate-700">{selectedOrder.sales?.shipping_state || "---"}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-[9px] font-black text-slate-400 uppercase">CP</p>
                                            <p className="text-xs font-bold text-slate-700">{selectedOrder.sales?.shipping_zip || "---"}</p>
                                        </div>
                                    </div>

                                    <div className="pt-2">
                                        <div className="flex items-center justify-between mb-3 text-blue-600">
                                            <p className="text-[10px] font-black uppercase tracking-[0.2em] flex items-center gap-2">
                                                <MapPin className="w-4 h-4" /> Punto de Entrega
                                            </p>
                                            {isPickupInStore && (
                                                <Badge className="bg-purple-600 text-white border-none font-black text-[9px] px-3 uppercase">TIENDA (PICK-UP)</Badge>
                                            )}
                                        </div>
                                        <div className={`p-5 rounded-3xl border flex items-center gap-4 ${isPickupInStore ? 'bg-purple-50 border-purple-100 text-purple-700' : 'bg-blue-50/30 border-blue-100'}`}>
                                             <div className="w-10 h-10 bg-white rounded-2xl flex items-center justify-center shadow-sm shrink-0">
                                                {isPickupInStore ? <Store className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
                                             </div>
                                             <p className="text-sm font-bold leading-relaxed italic">
                                                {selectedOrder.dest_address?.replace(/Tel:\s*(.*)$/, '') || "Recolección en Tienda Biosäni"}
                                             </p>
                                        </div>
                                    </div>

                                    <div className="space-y-6 pt-4 border-t border-slate-100">
                                        {selectedOrder.sales?.notes && (
                                            <div className="bg-amber-50/50 p-6 rounded-3xl border-2 border-amber-100/50 relative overflow-hidden group">
                                                <p className="text-[11px] font-black text-amber-600 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                                                    <StickyNote className="w-4 h-4" /> Comentarios del Comprador
                                                </p>
                                                <p className="text-sm font-black text-amber-900/80 italic leading-relaxed relative z-10 shrink-0">"{selectedOrder.sales.notes}"</p>
                                            </div>
                                        )}
                                        <div className="space-y-3">
                                            <p className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2"><Clock className="w-4 h-4 text-blue-400" /> Auditoría de Operaciones</p>
                                            <div className="text-[11px] font-mono bg-slate-900 text-blue-100/80 p-6 rounded-[1.5rem] border border-slate-800 max-h-[160px] overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-inner custom-scrollbar">
                                                {selectedOrder.sales?.all_notes || "// Iniciando secuencia..."}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-[2.5rem] border-2 border-slate-100 overflow-hidden shadow-sm">
                                    <div className="bg-slate-950 px-8 py-4 flex items-center justify-between">
                                        <div className="flex items-center gap-3 text-blue-400"><ShoppingBag className="w-5 h-5" /><span className="text-[11px] font-black uppercase tracking-[0.3em] text-white">Lista de Empaque</span></div>
                                        <Badge className="bg-blue-600 text-white border-none shadow-lg text-[10px] font-black px-4 rounded-full py-1 leading-[normal]">{selectedOrder.sales?.sale_details?.length} ARTÍCULOS</Badge>
                                    </div>
                                    <div className="p-4 space-y-3">
                                        {selectedOrder.sales?.sale_details?.map((detail: any) => (
                                            <div key={detail.id} className="flex items-center justify-between p-4 bg-slate-50/50 rounded-3xl border border-transparent hover:border-slate-100 transition-all">
                                                <div className="flex items-center gap-5">
                                                    <div className="w-16 h-16 rounded-2xl bg-white overflow-hidden border-2 border-slate-100 flex-shrink-0">
                                                        {detail.products?.image_url || detail.products?.image ? (
                                                            <img src={detail.products?.image_url || detail.products?.image} alt={detail.products?.name} className="w-full h-full object-cover" />
                                                        ) : (
                                                            <div className="w-full h-full flex items-center justify-center bg-slate-200"><Package className="w-6 h-6 text-slate-400" /></div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-black text-slate-900 leading-tight mb-2 truncate max-w-[200px]">{detail.products?.name}</p>
                                                        <span className="inline-block px-3 py-1 bg-white text-slate-500 font-mono text-[9px] font-black rounded-lg border border-slate-200">SKU: {detail.products?.sku || 'GENERIC-PROD'}</span>
                                                    </div>
                                                </div>
                                                <span className="text-3xl font-black text-slate-900 tracking-tighter shrink-0">x{detail.quantity}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="pt-4 border-t border-slate-200 pb-20 space-y-6">
                                    {/* FASE 1: PENDING */}
                                    {selectedOrder.status?.toUpperCase() === "PENDING" && (
                                        <div className="p-10 border-4 border-dashed border-blue-200 rounded-[2.5rem] bg-blue-50/40 text-center space-y-6">
                                            <Package className="w-16 h-16 text-blue-600 mx-auto" />
                                            <h4 className="font-black text-slate-900 uppercase text-sm tracking-[0.2em]">Preparación de Almacén</h4>
                                            <Button className="w-full bg-blue-600 hover:bg-blue-700 h-16 rounded-[1.5rem] font-black uppercase text-xs tracking-[0.3em] shadow-xl" onClick={() => handleStatusUpdate("processing")} disabled={isSubmitting}>Surtir Orden de Almacén</Button>
                                        </div>
                                    )}

                                    {/* FASE 2: PROCESSING / RETURNED (DESPACHO O REINTENTO) */}
                                    {(selectedOrder.status?.toUpperCase() === "PROCESSING" || selectedOrder.status?.toUpperCase() === "RETURNED") && (
                                        isPickupInStore ? (
                                            <div className="p-10 border-4 border-dashed border-purple-200 rounded-[2.5rem] bg-purple-50/40 text-center space-y-6">
                                                <Store className="w-16 h-16 text-purple-600 mx-auto" />
                                                <h4 className="font-black text-purple-900 uppercase text-xs tracking-[0.2em]">Listo para Sucursal</h4>
                                                <Button className="w-full bg-purple-600 hover:bg-purple-700 h-16 rounded-[1.5rem] font-black uppercase text-xs tracking-[0.3em] shadow-xl text-white" onClick={() => handleStatusUpdate("pickup")} disabled={isSubmitting}>✅ Poner disponible para entrega</Button>
                                            </div>
                                        ) : (
                                            <div className="space-y-6 animate-in slide-in-from-bottom-5">
                                                <div className="flex items-center justify-between px-4"><span className="text-[12px] font-black text-slate-900 uppercase tracking-[0.3em]">Estrategia de Entrega</span></div>
                                                <RadioGroup value={shippingMethod} onValueChange={(val: any) => setShippingMethod(val)} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    {['store', 'parcel'].map((m) => (
                                                        <div key={m} className={`p-6 border-2 rounded-[2rem] cursor-pointer transition-all flex items-center gap-4 ${shippingMethod === m ? 'border-blue-600 bg-blue-100 shadow-lg' : 'border-slate-100 bg-white hover:border-slate-200'}`}>
                                                            <RadioGroupItem value={m} id={m} className="sr-only" /><div className={`p-3 rounded-2xl ${shippingMethod === m ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-400'}`}>{m === 'store' ? <Store className="w-6 h-6"/> : <MapPin className="w-6 h-6"/>}</div><Label htmlFor={m} className="text-[11px] font-black cursor-pointer uppercase truncate">{m === 'store' ? "Reparto Local" : "Paquetería"}</Label>
                                                        </div>
                                                    ))}
                                                </RadioGroup>
                                                {shippingMethod === 'store' && (
                                                    <div className="p-6 bg-green-50/50 border-2 border-green-100 rounded-[2.5rem] space-y-4">
                                                        <Label className="text-[10px] font-black text-green-700 uppercase tracking-[0.3em]">Repartidor Asignado</Label>
                                                        {canManageAllRepartidors ? (
                                                            <select className="w-full h-14 rounded-[1.2rem] border-2 border-green-100 bg-white px-5 text-sm font-black shadow-sm" value={selectedRepartidor} onChange={e => setSelectedRepartidor(e.target.value)}>
                                                                <option value="">-- Buscar Colaborador --</option>
                                                                {repartidors.map(rep => (<option key={rep.id} value={rep.id}>{rep.full_name || rep.email}</option>))}
                                                            </select>
                                                        ) : (
                                                            <div className="flex items-center gap-4 bg-white p-4 rounded-2xl border-2 border-green-200 shadow-md">
                                                                <div className="w-12 h-12 rounded-xl bg-green-600 flex items-center justify-center text-white"><UserCheck className="w-6 h-6" /></div>
                                                                <div><p className="text-[10px] font-black text-green-700 uppercase tracking-widest">Responsable</p><p className="text-base font-black text-slate-900">{user?.full_name}</p></div>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                                {shippingMethod === 'parcel' && (
                                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-6 bg-slate-100 rounded-[2rem] border border-slate-200 shadow-inner">
                                                        <div className="space-y-1">
                                                            <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Courier</Label>
                                                            <Input className="h-12 rounded-xl border-none shadow-sm" placeholder="DHL/FedEx" value={trackingCompany} onChange={e => setTrackingCompany(e.target.value)} />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <Label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">GuÃa</Label>
                                                            <Input className="h-12 rounded-xl border-none shadow-sm" placeholder="Rastreo" value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} />
                                                        </div>
                                                        <div className="space-y-1">
                                                            <Label className="text-[10px] font-black text-blue-600 uppercase tracking-widest">Costo GuÃa ($)</Label>
                                                            <Input type="number" className="h-12 rounded-xl border-none shadow-md bg-white font-black" placeholder="0.00" value={manualShippingCost} onChange={e => setManualShippingCost(e.target.value)} />
                                                        </div>
                                                    </div>
                                                )}
                                                <Button className="w-full bg-blue-600 hover:bg-blue-700 h-16 font-black rounded-[2rem] shadow-xl uppercase text-xs tracking-[0.3em]" onClick={() => handleStatusUpdate("shipped")} disabled={isSubmitting || (shippingMethod === 'store' && !selectedRepartidor)}>Confirmar Envío</Button>
                                            </div>
                                        )
                                    )}

                                    {/* FASE FINAL: SHIPPED / PICKUP */}
                                    {(selectedOrder.status?.toUpperCase() === "SHIPPED" || selectedOrder.status?.toUpperCase() === "PICKUP") && (
                                        <div className="space-y-6">
                                            <div className="p-8 bg-blue-50/50 rounded-[2.5rem] border-2 border-blue-100 flex items-center gap-4">
                                                <div className="p-3 bg-white rounded-2xl shadow-sm text-blue-600"><Truck className="w-6 h-6 animate-pulse" /></div>
                                                <p className="text-sm font-black text-blue-900 leading-tight italic">Paquete en ruta de entrega o disponible en sucursal.</p>
                                            </div>
                                            
                                            <div className="grid grid-cols-1 gap-4">
                                                <Textarea 
                                                    placeholder="Notas de entrega o incidencias..." 
                                                    value={shippingNotes} 
                                                    onChange={e => setShippingNotes(e.target.value)} 
                                                    className="min-h-[100px] rounded-[1.5rem] text-sm font-bold border-2 border-slate-100 shadow-inner" 
                                                />
                                                
                                                <Button 
                                                    className="w-full bg-green-600 hover:bg-green-700 h-16 font-black rounded-[1.5rem] shadow-xl uppercase text-xs tracking-[0.3em] flex items-center justify-center gap-3" 
                                                    onClick={() => handleStatusUpdate("delivered")} 
                                                    disabled={isSubmitting}
                                                >
                                                    <CheckCircle2 className="w-5 h-5" /> Confirmar Entrega Exitosa
                                                </Button>

                                                <div className="grid grid-cols-2 gap-4">
                                                    <Button 
                                                        variant="outline" 
                                                        className="h-14 font-black rounded-[1.2rem] uppercase text-[10px] tracking-widest border-2 border-orange-200 text-orange-600 hover:bg-orange-50 flex items-center justify-center gap-2"
                                                        onClick={() => handleStatusUpdate("returned")}
                                                        disabled={isSubmitting}
                                                    >
                                                        <RotateCcw className="w-4 h-4" /> Incidencia / Regresar Almacén
                                                    </Button>
                                                    
                                                    <Button 
                                                        variant="outline" 
                                                        className="h-14 font-black rounded-[1.2rem] uppercase text-[10px] tracking-widest border-2 border-red-200 text-red-600 hover:bg-red-50 flex items-center justify-center gap-2"
                                                        onClick={handleCancelAndRestock}
                                                        disabled={isSubmitting}
                                                    >
                                                        <Trash2 className="w-4 h-4" /> Cancelar y Devolver Stock
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* FASE CANCELADA */}
                                    {selectedOrder.status?.toUpperCase() === "CANCELLED" && (
                                        <div className="p-10 bg-red-50 border-4 border-dashed border-red-200 rounded-[2.5rem] text-center space-y-4">
                                            <Trash2 className="w-16 h-16 text-red-500 mx-auto" />
                                            <h4 className="font-black text-red-900 uppercase text-sm tracking-widest leading-normal">Operación Cancelada</h4>
                                            <p className="text-xs text-red-600 font-bold italic">Los artículos han sido reintegrados al stock del inventario.</p>
                                        </div>
                                    )}
                                </div>
                            </>
                        )}
                    </div>

                    <DialogFooter className="px-8 py-6 bg-slate-50 border-t border-slate-200 shrink-0">
                        <Button variant="outline" onClick={() => setSelectedOrder(null)} className="w-full rounded-[1.5rem] font-black h-14 uppercase text-xs tracking-[0.3em] border-2 border-slate-200 bg-white hover:bg-slate-900 hover:text-white transition-all shadow-md">Cerrar Dashboard</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default function EnviosPage() {
    return <Suspense fallback={<div className="flex h-screen items-center justify-center bg-slate-50"><Loader2 className="animate-spin h-10 w-10 text-blue-600" /></div>}><EnviosContent /></Suspense>;
}
