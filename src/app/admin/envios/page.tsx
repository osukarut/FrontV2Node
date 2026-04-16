"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useAuthStore } from "@/store/auth-store";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Loader2, Package, Truck, Home, MapPin, Clock, Search, AlertCircle, CheckCircle2, MoreVertical, ExternalLink, Calendar, PlusCircle, AlertTriangle, ArrowRight, Store, MessageSquare, XCircle } from 'lucide-react';
import { toast } from "sonner";

interface Shipment {
    id: number;
    sale_id: number;
    status: string;
    delivery_type?: string;
    tracking_code?: string;
    carrier?: string;
    dest_address?: string;
    dest_city?: string;
    dest_state?: string;
    dest_zip?: string;
    notes?: string;
    customer_name?: string;
    customer_rfc?: string;
    created_at: string;
    sales: {
        id: number;
        total_amount: number;
        payment_status: string;
        customer_email?: string;
        user_id: number;
        users: {
            email: string;
            full_name?: string;
        };
        sale_details: Array<{
            id: number;
            quantity: number;
            unit_price: number;
            products: {
                id: number;
                name: string;
                sku: string;
            } | null;
        }>;
    };
}

function EnviosContent() {
    const { token, user } = useAuthStore();
    const [shipments, setShipments] = useState<Shipment[]>([]);
    const [loading, setLoading] = useState(true);
    const [selectedOrder, setSelectedOrder] = useState<Shipment | null>(null);
    const [shippingMethod, setShippingMethod] = useState<'store' | 'parcel' | 'pickup'>('store');
    const [trackingNumber, setTrackingNumber] = useState('');
    const [trackingCompany, setTrackingCompany] = useState('');
    const [shippingNotes, setShippingNotes] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Pagination & Filter
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [filterStatus, setFilterStatus] = useState("all");
    const ITEMS_PER_PAGE = 20;

    const searchParams = useSearchParams();

    const fetchShipments = async (pageToFetch: number = 1) => {
        if (!token) return;
        setLoading(true);
        try {
            const skip = (pageToFetch - 1) * ITEMS_PER_PAGE;
            let url = `${process.env.NEXT_PUBLIC_API_URL}/api/v1/shipping/shipments?skip=${skip}&limit=${ITEMS_PER_PAGE}`;
            if (filterStatus !== "all") url += `&status=${filterStatus}`;

            const res = await fetch(url, {
                headers: { "Authorization": `Bearer ${token}` }
            });
            if (!res.ok) throw new Error("Error fetching shipments");
            const data = await res.json();
            setShipments(data);
            setHasMore(data.length === ITEMS_PER_PAGE);
            setPage(pageToFetch);

            const openOrderId = searchParams.get('open_order');
            if (openOrderId) {
                const found = data.find((s: Shipment) => s.id.toString() === openOrderId);
                if (found) setSelectedOrder(found);
            }
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchShipments(1);
    }, [token, filterStatus]);

    const handleStatusUpdate = async (newStatus: string) => {
        if (!selectedOrder) return;
        setIsSubmitting(true);
        try {
            const finalTrackingNumber = newStatus === 'shipped' && shippingMethod === 'parcel' ? trackingNumber : 'N/A';
            let finalTrackingCompany = trackingCompany;
            if (newStatus === 'shipped') {
                if (shippingMethod === 'store') finalTrackingCompany = 'REPARTO_LOCAL_BIOSANI';
                else if (shippingMethod === 'pickup') finalTrackingCompany = 'MOSTRADOR';
            }

            const reqBody = {
                status: newStatus,
                tracking_code: finalTrackingNumber,
                carrier: finalTrackingCompany,
                notes: shippingNotes || `Logística por: ${user?.full_name}`,
                sale_id: selectedOrder.sale_id
            };

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/shipping/${selectedOrder.id}/status`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify(reqBody),
            });
            if (!res.ok) throw new Error("Error actualizando logística");
            
            // Si el estatus es devuelto, el backend debería manejar la reposición de stock.
            // Pero para asegurar consistencia inmediata en esta versión, 
            // la lógica de reposición se ha reforzado en el backend.
            
            toast.success(`Orden #${selectedOrder.id} - Fase logística actualizada.`);

            fetchShipments(page);

            setSelectedOrder(null);
            setTrackingNumber('');
            setTrackingCompany('');
            setShippingNotes('');
            setShippingMethod('store');
        } catch (err: any) {
            toast.error(err.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "delivered": return <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200">Entregado</Badge>;
            case "shipped": return <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100 border-blue-200">Embarcado</Badge>;
            case "processing": return <Badge className="bg-orange-100 text-orange-700 hover:bg-orange-100 border-orange-200">Empacando</Badge>;
            case "pending": return <Badge className="bg-slate-100 text-slate-700 hover:bg-slate-100 border-slate-200">En Espera</Badge>;
            case "pickup": return <Badge className="bg-purple-100 text-purple-700 hover:bg-purple-100 border-purple-200">En Tienda</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    const getShippingIcon = (s: Shipment) => {
        const addr = s.dest_address || "";
        if (!addr || addr.toLowerCase() === "pickup" || s.status === "pickup" || s.carrier === "MOSTRADOR") {
            return <div title="Recoger en Tienda" className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-purple-100 text-purple-600 shadow-sm border border-purple-200"><Store className="h-4 w-4" /></div>;
        }
        if (s.carrier && s.carrier !== "REPARTO_LOCAL_BIOSANI" && s.carrier !== "MOSTRADOR") {
            return <div title="Paquetería Externa" className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-600 shadow-sm border border-blue-200"><Package className="h-4 w-4" /></div>;
        }
        return <div title="Reparto Local" className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-amber-100 text-amber-600 shadow-sm border border-amber-200"><Truck className="h-4 w-4" /></div>;
    };

    return (
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="p-2 sm:p-3 bg-blue-600 rounded-xl sm:rounded-2xl shadow-lg shadow-blue-100 flex-shrink-0">
                        <Truck className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">Gestión de Envíos</h1>
                        <p className="text-xs sm:text-sm text-slate-500 mt-1">Control de logística y entregas de Biosäni</p>
                    </div>
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                    <Button
                        variant={filterStatus === "all" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFilterStatus("all")}
                    >
                        Todos
                    </Button>
                    <Button
                        variant={filterStatus === "pending" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFilterStatus("pending")}
                    >
                        Pendientes
                    </Button>
                    <Button
                        variant={filterStatus === "shipped" ? "default" : "outline"}
                        size="sm"
                        onClick={() => setFilterStatus("shipped")}
                    >
                        En Camino
                    </Button>
                </div>
            </div>

            <Card className="border-slate-100 shadow-sm overflow-hidden">
                <CardHeader>
                    <CardTitle className="text-lg">Órdenes de Envío</CardTitle>
                    <CardDescription>Listado de todas las órdenes que requieren gestión logística.</CardDescription>
                </CardHeader>
                <CardContent className="p-0">
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-slate-50">
                                <TableRow>
                                    <TableHead className="w-[80px]">Orden</TableHead>
                                    <TableHead className="w-[70px] text-center">Tipo</TableHead>
                                    <TableHead>Cliente / Fecha</TableHead>
                                    <TableHead className="hidden lg:table-cell">Contenido (Paquete)</TableHead>
                                    <TableHead>Estado</TableHead>
                                    <TableHead className="text-right px-6">Acciones</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    <TableRow><TableCell colSpan={6} className="text-center py-20"><Loader2 className="animate-spin h-8 w-8 mx-auto text-slate-300" /></TableCell></TableRow>
                                ) : shipments.length === 0 ? (
                                    <TableRow><TableCell colSpan={6} className="text-center py-20 text-slate-400">No hay envíos pendientes.</TableCell></TableRow>
                                ) : shipments.map((s) => (
                                    <TableRow key={s.sale_id} className="hover:bg-slate-50/50 transition-colors">
                                        <TableCell className="font-mono text-xs font-bold whitespace-nowrap px-4">#{s.sale_id}</TableCell>
                                        <TableCell className="px-2 text-center align-middle">
                                            {getShippingIcon(s)}
                                        </TableCell>
                                        <TableCell className="px-4">
                                            <div className="flex items-center gap-2 mb-1">
                                                <div className="text-sm font-semibold text-slate-700 truncate max-w-[120px] sm:max-w-[150px]">
                                                    {s.sales?.users?.email || "Sin email"}
                                                </div>
                                            </div>
                                            <div className="text-[10px] text-slate-400 flex items-center gap-1 mt-0.5">
                                                <Clock className="h-3 w-3" />
                                                {new Date(s.created_at).toLocaleDateString()}
                                            </div>
                                        </TableCell>
                                        <TableCell className="hidden lg:table-cell px-4">
                                            <div className="space-y-1">
                                                {s.sales?.sale_details?.map((item, idx) => (
                                                    <div key={idx} className="text-[11px] text-slate-600 flex items-center gap-2">
                                                        <Badge variant="outline" className="h-4 px-1 text-[9px] bg-blue-50 text-blue-700 border-blue-100">{item.quantity}x</Badge>
                                                        <span className="truncate max-w-[180px]">{item.products?.name}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </TableCell>
                                        <TableCell className="whitespace-nowrap px-4">{getStatusBadge(s.status)}</TableCell>
                                        <TableCell className="text-right px-6 space-x-1 sm:space-x-2">
                                            <Button variant="outline" size="sm" onClick={() => setSelectedOrder(s)} className="h-8 px-2 sm:px-3 text-xs sm:text-sm">
                                                Gestionar
                                            </Button>
                                            {(s.status === "delivered") && (
                                                <CheckCircle2 className="inline-block h-4 w-4 text-green-600 align-middle ml-1" />
                                            )}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                </CardContent>
                <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50">
                    <span className="text-xs text-slate-500 italic">Página {page}</span>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={page <= 1 || loading}
                            onClick={() => fetchShipments(page - 1)}
                            className="rounded-xl h-9 px-4"
                        >
                            Anterior
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={!hasMore || loading}
                            onClick={() => fetchShipments(page + 1)}
                            className="rounded-xl h-9 px-4"
                        >
                            Siguiente
                        </Button>
                    </div>
                </div>
            </Card>

            <Dialog open={!!selectedOrder} onOpenChange={(open) => {
                if (!open) {
                    setSelectedOrder(null);
                    setTrackingNumber('');
                    setTrackingCompany('');
                    setShippingNotes('');
                    setShippingMethod('store'); // default safe value
                }
            }}>
                <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto bg-white">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2"><Truck className="w-5 h-5 text-blue-600" /> Gestión de Envío - Orden #{selectedOrder?.id}</DialogTitle>
                        <DialogDescription>
                            Control de fases de preparación, ruta y entrega.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedOrder && (
                        <div className="space-y-6 py-2">
                            {/* Stepper Logístico */}
                            <div className="mb-6 mt-4 relative px-4">
                                <div className="absolute top-4 left-[10%] w-[80%] h-[2px] bg-slate-100 z-0"></div>
                                <div className="relative z-10 flex justify-between">
                                    {/* Fase 1 */}
                                    <div className="flex flex-col items-center bg-white px-2 cursor-default w-1/4">
                                        <div className="w-8 h-8 rounded-full flex items-center justify-center border-2 border-green-500 bg-green-50 text-green-600 shadow-sm">
                                            <CheckCircle2 className="w-4 h-4" />
                                        </div>
                                        <span className="text-[10px] font-bold text-slate-700 mt-2 text-center leading-tight">Pago<br/>Validado</span>
                                    </div>
                                    {/* Fase 2 */}
                                    <div className="flex flex-col items-center bg-white px-2 cursor-default w-1/4">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shadow-sm transition-colors ${["processing", "shipped", "pickup", "delivered"].includes(selectedOrder.status) ? "border-green-500 bg-green-50 text-green-600" : "border-slate-200 bg-slate-50 text-slate-400"}`}>
                                            <Package className="w-4 h-4" />
                                        </div>
                                        <span className={`text-[10px] font-bold mt-2 text-center leading-tight ${["processing", "shipped", "pickup", "delivered"].includes(selectedOrder.status) ? "text-slate-700" : "text-slate-400"}`}>En<br/>Preparación</span>
                                    </div>
                                    {/* Fase 3 */}
                                    <div className="flex flex-col items-center bg-white px-2 cursor-default w-1/4">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shadow-sm transition-colors ${["shipped", "pickup", "delivered"].includes(selectedOrder.status) ? "border-green-500 bg-green-50 text-green-600" : "border-slate-200 bg-slate-50 text-slate-400"}`}>
                                            <Truck className="w-4 h-4" />
                                        </div>
                                        <span className={`text-[10px] font-bold mt-2 text-center leading-tight ${["shipped", "pickup", "delivered"].includes(selectedOrder.status) ? "text-slate-700" : "text-slate-400"}`}>{!selectedOrder.dest_address ? 'Listo en' : 'Ruta /'}<br/>{!selectedOrder.dest_address ? 'Mostrador' : 'Despachado'}</span>
                                    </div>
                                    {/* Fase 4 */}
                                    <div className="flex flex-col items-center bg-white px-2 cursor-default w-1/4">
                                        <div className={`w-8 h-8 rounded-full flex items-center justify-center border-2 shadow-sm transition-colors ${selectedOrder.status === 'delivered' ? "border-green-500 bg-green-50 text-green-600" : "border-slate-200 bg-slate-50 text-slate-400"}`}>
                                            <Home className="w-4 h-4" />
                                        </div>
                                        <span className={`text-[10px] font-bold mt-2 text-center leading-tight ${selectedOrder.status === 'delivered' ? "text-slate-700" : "text-slate-400"}`}>Entrega<br/>Finalizada</span>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-slate-50 p-4 rounded-xl border border-slate-100 grid grid-cols-2 gap-4 shadow-sm">
                                <div className="col-span-1">
                                    <h3 className="font-bold text-slate-700 text-xs uppercase mb-1">Cliente</h3>
                                    <p className="text-sm text-slate-600 truncate">{selectedOrder.sales?.users?.email}</p>
                                </div>
                                <div className="col-span-1 border-l border-slate-200 pl-4">
                                    <h3 className="font-bold text-slate-700 text-xs uppercase mb-1">Estatus Pago</h3>
                                    <Badge className={selectedOrder.sales?.payment_status === 'approved' ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}>
                                        {selectedOrder.sales?.payment_status}
                                    </Badge>
                                </div>

                                <div className="col-span-2 pt-2 border-t border-slate-200">
                                    <h3 className="font-bold text-slate-700 text-xs uppercase mb-2">📦 Contenido del Paquete</h3>
                                    <div className="space-y-2">
                                        {selectedOrder.sales?.sale_details?.map((item) => (
                                            <div key={item.id} className="flex justify-between items-center bg-white p-2 rounded border border-slate-100">
                                                <div className="flex items-center gap-2">
                                                    <Badge variant="outline" className="font-bold text-blue-600">{item.quantity}x</Badge>
                                                    <span className="text-xs font-semibold text-slate-700">{item.products?.name || "Producto desconocido"}</span>
                                                </div>
                                                <span className="text-[10px] text-slate-400 font-mono">{item.products?.sku}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {selectedOrder.customer_rfc && selectedOrder.customer_rfc !== "N/A" && (
                                    <div className="col-span-2 pt-2 border-t border-slate-200">
                                        <div className="bg-blue-600/5 p-2 px-3 rounded-lg border border-blue-200/50 flex justify-between items-center">
                                            <span className="text-[10px] font-bold text-blue-700 uppercase">Solicita Factura (RFC):</span>
                                            <span className="font-mono text-xs font-bold text-blue-900 bg-white px-2 py-0.5 rounded shadow-sm">{selectedOrder.customer_rfc}</span>
                                        </div>
                                    </div>
                                )}

                                <div className="col-span-2 pt-2 border-t border-slate-200">
                                    <h3 className="font-bold text-slate-700 text-xs uppercase flex items-center gap-1 mb-1">
                                        <MapPin className="h-3 w-3 text-slate-400" /> Dirección de Entrega
                                    </h3>
                                    <p className="text-sm text-slate-600">{selectedOrder.dest_address || "Pick-up / Recoger en Sucursal"}</p>
                                </div>
                                {selectedOrder.notes && (
                                    <div className="col-span-2 pt-2 border-t border-slate-200">
                                        <h3 className="font-bold text-slate-700 text-xs uppercase flex items-center gap-1 mb-2">
                                            <MessageSquare className="h-3 w-3 text-slate-400" /> Historial de Notas
                                        </h3>
                                        <div className="text-slate-700 bg-amber-50/80 p-3 rounded-lg border border-amber-200/50 whitespace-pre-wrap font-mono text-xs leading-relaxed max-h-[140px] overflow-y-auto w-full break-words shadow-inner">
                                            {selectedOrder.notes}
                                        </div>
                                    </div>
                                )}
                                
                                <div className="col-span-2 pt-2 border-t border-slate-200">
                                    <Label className="text-xs font-bold text-slate-700 uppercase">Añadir/Editar Nota de Seguimiento</Label>
                                    <div className="flex gap-2 mt-2">
                                        <Textarea 
                                            placeholder="Escribe una actualización logística..." 
                                            value={shippingNotes} 
                                            onChange={e => setShippingNotes(e.target.value)} 
                                            className="min-h-[60px] text-xs" 
                                        />
                                        <Button 
                                            size="sm" 
                                            variant="secondary" 
                                            className="h-auto bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold"
                                            onClick={() => handleStatusUpdate(selectedOrder.status.toLowerCase())}
                                            disabled={isSubmitting || !shippingNotes}
                                        >
                                            Guardar
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {selectedOrder.status === "pending" && (
                                <div className="space-y-5 bg-white border border-slate-200 p-6 rounded-xl shadow-sm text-center">
                                    <div className="mx-auto w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mb-4 border border-blue-100">
                                        <Package className="w-6 h-6" />
                                    </div>
                                    <h4 className="text-lg font-bold text-slate-800">Fase 2: Pick & Pack</h4>
                                    <p className="text-sm text-slate-600 max-w-sm mx-auto">El pago de esta orden ha sido validado satisfactoriamente. Inicia el proceso de embalaje para confirmar en bitácora que estamos trabajando en ella.</p>
                                    
                                    <Button className="w-full sm:w-auto mt-4 bg-blue-600 hover:bg-blue-700 h-12 px-8 font-bold" onClick={() => handleStatusUpdate("processing")} disabled={isSubmitting}>
                                        {isSubmitting ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <CheckCircle2 className="w-5 h-5 mr-2" />}
                                        📦 Comenzar a Preparar Paquete
                                    </Button>
                                </div>
                            )}

                            {selectedOrder.status === "processing" && (
                                <div className="space-y-5 animate-in slide-in-from-bottom-4 duration-500">
                                    <h4 className="text-sm font-bold text-slate-800 border-b pb-2">3. Método de Despacho</h4>
                                    
                                    {!selectedOrder.dest_address || selectedOrder.dest_address.toLowerCase() === "pickup" ? (
                                         <div className="bg-purple-50 p-4 border border-purple-200 rounded-lg">
                                            <p className="text-sm text-purple-800 font-bold mb-1">🏪 Pedido para recoger en tienda</p>
                                            <p className="text-xs text-purple-600 mb-3">Notificaremos al cliente que su pedido ya está empacado y lo está esperando en mostrador.</p>
                                            <Button className="w-full bg-purple-600 hover:bg-purple-700 h-14 font-bold" onClick={() => { setShippingMethod('pickup'); handleStatusUpdate("pickup"); }} disabled={isSubmitting}>
                                                {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                                Marcar como Listo Para Recoger
                                            </Button>
                                         </div>
                                    ) : (
                                        <>
                                            <RadioGroup value={shippingMethod} onValueChange={(val: any) => setShippingMethod(val)} className="flex flex-col gap-3">
                                                <div className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-slate-50 cursor-pointer">
                                                    <RadioGroupItem value="store" id="store" className="mt-1" />
                                                    <div>
                                                        <Label htmlFor="store" className="font-semibold cursor-pointer">🛵 Reparto Local (Empleado Biosäni)</Label>
                                                        <p className="text-[11px] text-slate-500 mt-1">El cliente recibirá un correo de que su pedido va en camino y coordinará con el repartidor por WhatsApp.</p>
                                                    </div>
                                                </div>
                                                <div className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-slate-50 cursor-pointer">
                                                    <RadioGroupItem value="parcel" id="parcel" className="mt-1" />
                                                    <div>
                                                        <Label htmlFor="parcel" className="font-semibold cursor-pointer">📦 Paquetería Externa (FedEx, DHL...)</Label>
                                                        <p className="text-[11px] text-slate-500 mt-1">El cliente recibirá un correo con su número de guía unívoco para hacer seguimiento privado.</p>
                                                    </div>
                                                </div>
                                            </RadioGroup>

                                            {shippingMethod === 'parcel' && (
                                                <div className="space-y-4 p-4 bg-blue-50/60 rounded-lg border border-blue-100">
                                                    <div className="space-y-2">
                                                        <Label className="text-xs font-bold text-blue-900 uppercase">Compañía de Paquetería</Label>
                                                        <Input className="bg-white" placeholder="Ej. FedEx, DHL, Estafeta..." value={trackingCompany} onChange={e => setTrackingCompany(e.target.value)} />
                                                    </div>
                                                    <div className="space-y-2">
                                                        <Label className="text-xs font-bold text-blue-900 uppercase">Código de Guía (Tracking)</Label>
                                                        <Input className="bg-white" placeholder="Número de Guía o Rastreo..." value={trackingNumber} onChange={e => setTrackingNumber(e.target.value)} />
                                                    </div>
                                                </div>
                                            )}

                                            <div className="space-y-2">
                                                <Label className="text-xs font-bold text-slate-700 uppercase">Notas Internas de Despacho (Opcional)</Label>
                                                <Textarea placeholder="Ej. Asignado a Repartidor Juan, o número de caja externo..." value={shippingNotes} onChange={e => setShippingNotes(e.target.value)} className="min-h-[80px]" />
                                            </div>

                                            <Button className="w-full bg-blue-600 hover:bg-blue-700 py-6" onClick={() => handleStatusUpdate("shipped")} disabled={isSubmitting || (shippingMethod !== 'store' && shippingMethod !== 'parcel')}>
                                                {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                                {shippingMethod === 'store' ? 'Despachar: Iniciar Ruta Local' : 'Despachar: Entregado a Paquetería'}
                                            </Button>
                                        </>
                                    )}
                                </div>
                            )}

                            {(selectedOrder.status === "shipped" || selectedOrder.status === "pickup") && (
                                <div className="space-y-5 animate-in slide-in-from-bottom-4 duration-500">
                                    <div className="bg-amber-50/80 p-4 rounded-lg border border-amber-200 flex items-start gap-3">
                                        <AlertTriangle className="text-amber-600 w-5 h-5 flex-shrink-0" />
                                        <p className="text-sm text-amber-900 font-medium">El pedido se encuentra actualmente {selectedOrder.status === 'pickup' ? "esperando en mostrador a que el cliente pase por él" : "en camino, en la ruta de reparto o en manos de la paquetería externa"}.</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Label className="text-xs font-bold text-slate-700 uppercase">Notas de Recepción o Entrega Final</Label>
                                        <Textarea placeholder="Ej. Entregado a Juan Pérez en puerta, cliente recibió el paquete con comprobante..." value={shippingNotes} onChange={e => setShippingNotes(e.target.value)} className="min-h-[100px]" />
                                    </div>

                                    <Button className="w-full bg-green-600 hover:bg-green-700 py-6" onClick={() => handleStatusUpdate("delivered")} disabled={isSubmitting}>
                                        {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                                        Marcar Pedido como Entregado / Finalizado
                                    </Button>
                                    
                                    <div className="pt-2">
                                        <Button variant="destructive" className="w-full bg-red-100 hover:bg-red-200 text-red-700 py-6 border border-red-200" onClick={() => {
                                            if(confirm("⚠️ ATENCIÓN: ¿Estás seguro de marcar este envío como Devuelto/Fallido? El paquete regresará físicamente y sus productos se restaurarán al almacén general automáticamente.")) {
                                                handleStatusUpdate("returned");
                                            }
                                        }} disabled={isSubmitting}>
                                            {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <XCircle className="w-5 h-5 mr-2" />}
                                            Falla Logística: Devolver a Almacén Central
                                        </Button>
                                    </div>
                                </div>
                            )}

                            {selectedOrder.status === "delivered" && (
                                <div className="bg-green-50/80 p-6 rounded-lg border border-green-200 text-center space-y-3">
                                    <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto shadow-sm transform hover:scale-110 transition-transform">
                                        <CheckCircle2 className="w-8 h-8 text-green-500" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-green-900 text-lg">Proceso Logístico Finalizado</h4>
                                        <p className="text-sm text-green-700 mt-1 leading-relaxed">Esta orden ya fue marcada como entregada y completada. Toda la trazabilidad está guardada.</p>
                                    </div>
                                </div>
                            )}
                            
                            {(selectedOrder.status === "returned" || selectedOrder.status === "cancelled") && (
                                <div className="bg-red-50/80 p-6 rounded-lg border border-red-200 text-center space-y-3 mt-4">
                                    <div className="bg-white w-16 h-16 rounded-full flex items-center justify-center mx-auto shadow-sm transform hover:scale-110 transition-transform">
                                        <XCircle className="w-8 h-8 text-red-500" />
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-red-900 text-lg">Envío Cancelado / Devuelto</h4>
                                        <p className="text-sm text-red-700 mt-1 leading-relaxed">Este paquete no se entregó y fue retornado. El inventario físico ha sido reestablecido al catálogo principal.</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                    <DialogFooter className="border-t border-slate-100 pt-3">
                        <Button variant="outline" onClick={() => setSelectedOrder(null)}>Cerrar Ventana</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}

export default function EnviosPage() {
    return (
        <Suspense fallback={<div className="flex h-[400px] items-center justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-600" /></div>}>
            <EnviosContent />
        </Suspense>
    );
}
