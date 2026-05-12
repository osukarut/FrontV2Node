'use client';

import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogFooter,
    DialogClose,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Info, Clock, CheckCircle2, Building2, Landmark, AlertTriangle } from 'lucide-react';

interface TiendaModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (pickupInStore: boolean) => void;
    loading: boolean;
}

export function TiendaModal({ isOpen, onClose, onConfirm, loading }: TiendaModalProps) {
    const [pickupInStore, setPickupInStore] = useState(false);

    const handleConfirm = () => {
        onConfirm(pickupInStore);
    };

    return (
        <Dialog open={isOpen} onOpenChange={!loading ? onClose : undefined}>
            <DialogContent className="sm:max-w-[600px] w-[95vw] max-h-[90vh] p-0 overflow-hidden flex flex-col rounded-3xl bg-white shadow-2xl">

                {/* Fixed Header */}
                <div className="p-6 pb-4 border-b border-slate-100 bg-white">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-3 text-xl sm:text-2xl font-black text-slate-800 tracking-tight">
                            <span className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                                <Building2 className="text-primary h-5 w-5" />
                            </span>
                            Pagar en Tienda o Banco
                        </DialogTitle>
                    </DialogHeader>
                </div>

                {/* Scrollable Content */}
                <div className="p-6 overflow-y-auto flex-1 space-y-6 bg-slate-50/50">

                    {/* Alerta Importante */}
                    <div className="bg-blue-50/80 border border-blue-200 p-4 rounded-2xl flex gap-4 items-start shadow-sm">
                        <Info className="h-6 w-6 text-blue-600 flex-shrink-0 mt-0.5" />
                        <div className="space-y-1.5">
                            <h4 className="font-bold text-blue-900 leading-none">Instrucciones Importantes</h4>
                            <p className="text-sm text-blue-800/80 leading-relaxed">
                                Al confirmar esta opción, tu pedido quedará en estado <strong className="font-bold">Pendiente de Pago</strong>.
                                Necesitarás realizar el pago para que nuestro equipo pueda verificarlo y autorizar el despacho o la entrega.
                            </p>
                        </div>
                    </div>

                    {/* Tiempos */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="bg-white border text-sm border-slate-200 p-4 rounded-xl space-y-2 shadow-sm">
                            <div className="flex items-center gap-2 font-bold text-slate-800">
                                <Clock className="h-4 w-4 text-amber-500" />
                                Tiempo Límite
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                Dispones de <strong className="text-slate-800">2 días hábiles</strong> para realizar el pago o la orden será cancelada automáticamente.
                            </p>
                        </div>

                        <div className="bg-white border text-sm border-slate-200 p-4 rounded-xl space-y-2 shadow-sm">
                            <div className="flex items-center gap-2 font-bold text-slate-800">
                                <CheckCircle2 className="h-4 w-4 text-green-500" />
                                Validación
                            </div>
                            <p className="text-slate-600 leading-relaxed">
                                Este proceso administrativo de validación del pago puede demorar entre <strong className="text-slate-800">1 y 5 horas</strong> hábiles.
                            </p>
                        </div>
                    </div>

                    {/* Datos Bancarios */}
                    <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4 shadow-sm relative overflow-hidden">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] pointer-events-none">
                            <Landmark className="h-24 w-24" />
                        </div>
                        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                            <h4 className="font-bold flex items-center gap-2 text-slate-800">
                                <Landmark className="h-5 w-5 text-slate-400" />
                                Datos para Transferencia Directa
                            </h4>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-4 text-sm relative z-10">
                            <div className="space-y-1">
                                <div className="text-slate-500 font-medium text-xs uppercase tracking-wider">Banco</div>
                                <div className="font-bold text-slate-800">BBVA</div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-slate-500 font-medium text-xs uppercase tracking-wider">Titular</div>
                                <div className="font-bold text-slate-800 line-clamp-1">Víctor Manuel Hernández Caballero</div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-slate-500 font-medium text-xs uppercase tracking-wider">Número de Cuenta</div>
                                <div className="font-mono font-bold text-slate-800 text-base">0482669978</div>
                            </div>
                            <div className="space-y-1">
                                <div className="text-slate-500 font-medium text-xs uppercase tracking-wider">CLABE Interbancaria</div>
                                <div className="font-mono font-bold text-slate-800 text-sm break-all">012 180004826699787</div>
                            </div>
                        </div>
                    </div>

                    {/* Pickup Option */}
                    <label className={`block p-4 border-2 rounded-2xl cursor-pointer select-none transition-all ${pickupInStore ? "border-primary bg-primary/5 ring-4 ring-primary/10" : "border-slate-200 bg-white hover:border-slate-300 shadow-sm"
                        }`}>
                        <div className="flex items-start gap-4">
                            <div className="mt-0.5">
                                <Checkbox
                                    id="pickup"
                                    checked={pickupInStore}
                                    onCheckedChange={(checked) => setPickupInStore(checked as boolean)}
                                />
                            </div>
                            <div className="space-y-1.5 flex-1">
                                <span className="font-bold text-slate-800 block text-base bg-white/0">Deseo Recoger el Pedido en Sucursal</span>
                                <span className="text-sm text-slate-500 block leading-relaxed">
                                    Si marcas esta opción, no se enviará por paquetería. Deberás acudir a nuestra sucursal una vez que tu pago haya sido validado.
                                </span>
                            </div>
                        </div>
                    </label>

                    {/* Resumen Políticas */}
                    <div className="text-[11px] sm:text-xs text-slate-500 flex flex-col gap-1.5 bg-slate-100/50 p-4 rounded-xl border border-slate-200/50">
                        <span className="font-bold flex items-center gap-1.5 text-slate-600">
                            <AlertTriangle className="h-3.5 w-3.5" /> Políticas Generales:
                        </span>
                        <span>• Los envíos y entregas solo se procesan una vez que el pago esté 100% reflejado en cuenta.</span>
                        <span>• Para recolección en tienda y recepción de paquetería, es obligatorio presentar identificación oficial coincidente.</span>
                    </div>

                </div>

                {/* Fixed Footer */}
                <div className="p-4 sm:p-6 border-t border-slate-100 bg-white">
                    <DialogFooter className="flex-col sm:flex-row gap-3">
                        <DialogClose asChild>
                            <Button type="button" variant="outline" disabled={loading} className="w-full sm:w-auto h-12 rounded-xl text-slate-600 hover:text-slate-800">
                                Cancelar y Volver
                            </Button>
                        </DialogClose>
                        <Button
                            type="button"
                            onClick={handleConfirm}
                            disabled={loading}
                            className="w-full sm:w-auto h-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white shadow-lg shadow-emerald-600/20 font-bold px-8 transition-colors"
                        >
                            {loading ? "Procesando..." : "Entendido, Crear Pedido"}
                        </Button>
                    </DialogFooter>
                </div>

            </DialogContent>
        </Dialog>
    );
}
