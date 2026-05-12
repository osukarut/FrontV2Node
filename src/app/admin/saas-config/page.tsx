'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';
import { Loader2, Save, Store, ShieldAlert, Activity, Globe } from 'lucide-react';
import { Switch } from '@/components/ui/switch';

export default function SaasConfigPage() {
    const { token, user } = useAuthStore();
    const { toast } = useToast();
    const router = useRouter();

    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);

    const [config, setConfig] = useState({
        currency_code: 'MXN',
        currency_symbol: '$',
        allow_backorders: false,
        enable_coupons: true,
        enable_reviews: true,
        enable_crm: false,
        min_order_amount: 0.00,
        enable_pickup: false,
        require_rfc: true,
        require_cookie_consent: false,
        privacy_policy_url: '',
        terms_conditions_url: '',
        stock_reservation_hours: 48,
        google_analytics_id: '',
        meta_pixel_id: '',
        whatsapp_number: ''
    });

    useEffect(() => {
        if (!token) {
            router.push('/login');
            return;
        }

        if (!useAuthStore.getState().hasPermission('config:site')) {
            router.push('/admin');
            toast({ title: 'Acceso Denegado', description: 'No tienes permisos para ver esta página.', variant: 'destructive' });
            return;
        }

        fetchData();
    }, [token, user, router]);

    const fetchData = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/site-config`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                const data = await res.json();
                setConfig({
                    currency_code: data.currency_code || 'MXN',
                    currency_symbol: data.currency_symbol || '$',
                    allow_backorders: !!data.allow_backorders,
                    enable_coupons: data.enable_coupons !== undefined ? !!data.enable_coupons : true,
                    enable_reviews: data.enable_reviews !== undefined ? !!data.enable_reviews : true,
                    enable_crm: !!data.enable_crm,
                    min_order_amount: data.min_order_amount || 0.00,
                    enable_pickup: !!data.enable_pickup,
                    require_rfc: data.require_rfc !== undefined ? !!data.require_rfc : true,
                    require_cookie_consent: !!data.require_cookie_consent,
                    privacy_policy_url: data.privacy_policy_url || '',
                    terms_conditions_url: data.terms_conditions_url || '',
                    stock_reservation_hours: data.stock_reservation_hours || 48,
                    google_analytics_id: data.google_analytics_id || '',
                    meta_pixel_id: data.meta_pixel_id || '',
                    whatsapp_number: data.whatsapp_number || ''
                });
            }
        } catch (error) {
            console.error(error);
        } finally {
            setFetching(false);
        }
    };

    const handleSave = async () => {
        setLoading(true);
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/site-config`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(config)
            });

            if (res.ok) {
                toast({ title: 'Éxito', description: 'Configuración SaaS actualizada. Estos cambios aplicarán globalmente.' });
            } else {
                const errorData = await res.json();
                toast({ title: 'Error', description: errorData.detail || 'Error al guardar.', variant: 'destructive' });
            }
        } catch (error: any) {
            toast({ title: 'Error', description: 'Error de conexión.', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };

    if (fetching) {
        return (
            <div className="flex justify-center items-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Motor SaaS (Reglas de Negocio)</h1>
                <p className="text-slate-500">Configuraciones avanzadas White-Label para adaptar el E-commerce a cualquier industria.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                {/* REGLAS COMERCIALES Y CHECKOUT */}
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2"><Store className="h-5 w-5 text-blue-500"/> Comercio y Checkout</CardTitle>
                        <CardDescription>Manejo de monedas, mínimos y datos fiscales.</CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label>Código de Moneda</Label>
                                <Input 
                                    value={config.currency_code}
                                    onChange={(e) => setConfig({...config, currency_code: e.target.value})}
                                    placeholder="Ej: MXN, USD, EUR"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Símbolo</Label>
                                <Input 
                                    value={config.currency_symbol}
                                    onChange={(e) => setConfig({...config, currency_symbol: e.target.value})}
                                    placeholder="Ej: $, €, COP$"
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label>Monto Mínimo de Compra</Label>
                            <Input 
                                type="number"
                                value={config.min_order_amount}
                                onChange={(e) => setConfig({...config, min_order_amount: Number(e.target.value)})}
                            />
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                            <div className="space-y-0.5">
                                <Label>Permitir Backorders</Label>
                                <p className="text-xs text-slate-500">Permitir compras cuando el stock es 0.</p>
                            </div>
                            <Switch checked={config.allow_backorders} onCheckedChange={(v) => setConfig({...config, allow_backorders: v})} />
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                            <div className="space-y-0.5">
                                <Label>Activar Motor de Cupones</Label>
                                <p className="text-xs text-slate-500">Muestra la caja de descuentos en Checkout.</p>
                            </div>
                            <Switch checked={config.enable_coupons} onCheckedChange={(v) => setConfig({...config, enable_coupons: v})} />
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                            <div className="space-y-0.5">
                                <Label>Sistema de Reseñas / Calificaciones</Label>
                                <p className="text-xs text-slate-500">Permite a los usuarios opinar sobre compras entregadas.</p>
                            </div>
                            <Switch checked={config.enable_reviews} onCheckedChange={(v) => setConfig({...config, enable_reviews: v})} />
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50 border-purple-100">
                            <div className="space-y-0.5">
                                <Label className="text-purple-700">Activar Motor CRM y Retención</Label>
                                <p className="text-xs text-slate-500">Inicia el CronJob que envía correos para rescatar carritos abandonados automáticamente.</p>
                            </div>
                            <Switch checked={config.enable_crm} onCheckedChange={(v) => setConfig({...config, enable_crm: v})} />
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                            <div className="space-y-0.5">
                                <Label>Recolección en Tienda</Label>
                                <p className="text-xs text-slate-500">Habilita opción Pickup en Checkout.</p>
                            </div>
                            <Switch checked={config.enable_pickup} onCheckedChange={(v) => setConfig({...config, enable_pickup: v})} />
                        </div>

                        <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                            <div className="space-y-0.5">
                                <Label>Requerir RFC Obligatorio</Label>
                                <p className="text-xs text-slate-500">Pide Datos Fiscales para facturación.</p>
                            </div>
                            <Switch checked={config.require_rfc} onCheckedChange={(v) => setConfig({...config, require_rfc: v})} />
                        </div>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    {/* LEGAL Y COMPLIANCE */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><ShieldAlert className="h-5 w-5 text-red-500"/> Legal & Compliance</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between p-3 border rounded-lg bg-slate-50">
                                <div className="space-y-0.5">
                                    <Label>Banner de Cookies (RGPD)</Label>
                                    <p className="text-xs text-slate-500">Exigir aceptación de cookies al entrar.</p>
                                </div>
                                <Switch checked={config.require_cookie_consent} onCheckedChange={(v) => setConfig({...config, require_cookie_consent: v})} />
                            </div>

                            <div className="space-y-2">
                                <Label>URL Aviso de Privacidad</Label>
                                <Input 
                                    value={config.privacy_policy_url}
                                    onChange={(e) => setConfig({...config, privacy_policy_url: e.target.value})}
                                    placeholder="https://misitio.com/privacidad"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>URL Términos y Condiciones</Label>
                                <Input 
                                    value={config.terms_conditions_url}
                                    onChange={(e) => setConfig({...config, terms_conditions_url: e.target.value})}
                                    placeholder="https://misitio.com/terminos"
                                />
                            </div>
                        </CardContent>
                    </Card>

                    {/* OPERATIVA & MARKETING */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5 text-green-500"/> Operativa & Marketing</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Horas de Retención de Stock (Cron)</Label>
                                <p className="text-xs text-slate-500 mb-2">Tiempo antes de cancelar un pago pendiente.</p>
                                <Input 
                                    type="number"
                                    value={config.stock_reservation_hours}
                                    onChange={(e) => setConfig({...config, stock_reservation_hours: Number(e.target.value)})}
                                />
                            </div>

                            <div className="space-y-2 pt-2 border-t">
                                <Label>Google Analytics ID (Opcional)</Label>
                                <Input 
                                    value={config.google_analytics_id}
                                    onChange={(e) => setConfig({...config, google_analytics_id: e.target.value})}
                                    placeholder="G-XXXXXXXXXX"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Meta Pixel ID (Opcional)</Label>
                                <Input 
                                    value={config.meta_pixel_id}
                                    onChange={(e) => setConfig({...config, meta_pixel_id: e.target.value})}
                                    placeholder="xxxxxxxxxxxxxxx"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Botón Flotante WhatsApp (Número)</Label>
                                <Input 
                                    value={config.whatsapp_number}
                                    onChange={(e) => setConfig({...config, whatsapp_number: e.target.value})}
                                    placeholder="Ej: 521550000000"
                                />
                            </div>
                        </CardContent>
                    </Card>
                </div>

            </div>

            <div className="flex justify-end">
                <Button onClick={handleSave} disabled={loading} size="lg" className="px-8 shadow-lg">
                    {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : <Save className="mr-2 h-5 w-5" />}
                    Guardar Motor SaaS
                </Button>
            </div>
        </div>
    );
}
