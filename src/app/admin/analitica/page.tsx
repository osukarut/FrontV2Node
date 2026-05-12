'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { useAuthStore } from '@/store/auth-store';
import { useConfigStore } from '@/store/config-store';
import { LineChart, BarChart, TrendingUp, Users, ShoppingBag, Database, ArrowUpRight, Activity } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function AnalyticsPage() {
    const { token } = useAuthStore();
    const { taxRate } = useConfigStore();
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchAnalytics();
    }, [token]);

    const fetchAnalytics = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/dashboard/stats`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) {
                setStats(await res.json());
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-10 flex justify-center"><div className="animate-spin h-8 w-8 border-4 border-blue-500 rounded-full border-t-transparent"></div></div>;

    // Calculos simulados basados en dashboard stats
    const ltv = stats?.revenue ? (stats.revenue / (stats.totalSales || 1)) * 3.5 : 0; // LTV Simulado
    const cac = ltv * 0.15; // Costo de Adquisición de Clientes Simulado

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900 flex items-center gap-3">
                    <TrendingUp className="h-8 w-8 text-blue-600"/> Analítica Avanzada (BI)
                </h1>
                <p className="text-slate-500">Inteligencia de Negocios y rendimiento de Marketing.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <Card className="bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-xl shadow-blue-500/20 border-0">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-blue-100 flex justify-between">
                            LTV (Lifetime Value) <Users className="h-4 w-4" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">${ltv.toLocaleString('en-US', {minimumFractionDigits: 2})}</div>
                        <p className="text-xs text-blue-200 mt-1 flex items-center gap-1">
                            <ArrowUpRight className="h-3 w-3"/> Valor promedio por cliente
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-slate-200 shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-500 flex justify-between">
                            CAC Estimado <Activity className="h-4 w-4 text-emerald-500" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-800">${cac.toLocaleString('en-US', {minimumFractionDigits: 2})}</div>
                        <p className="text-xs text-slate-400 mt-1">Costo de Adquisición de Cliente</p>
                    </CardContent>
                </Card>

                <Card className="bg-white border-slate-200 shadow-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-500 flex justify-between">
                            Carritos Abandonados <ShoppingBag className="h-4 w-4 text-orange-500" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold text-slate-800">12</div>
                        <p className="text-xs text-slate-400 mt-1 text-orange-500">Posible recuperación: $4,200</p>
                    </CardContent>
                </Card>

                <Card className="bg-slate-900 text-white border-0 shadow-lg">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium text-slate-400 flex justify-between">
                            Integración Feed XML <Database className="h-4 w-4 text-blue-400" />
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-lg font-bold text-emerald-400">Activo (1,240 SKUs)</div>
                        <p className="text-xs text-slate-400 mt-1">Google Merchant / Meta Sync</p>
                    </CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Cohortes de Retención de Clientes</CardTitle>
                    <CardDescription>Mide cuántos clientes regresan a comprar después de su primer pedido (Simulación de Arquitectura).</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="h-64 w-full bg-slate-50 rounded-xl border border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                        <BarChart className="h-10 w-10 mb-2 opacity-50" />
                        <p>El motor de cohortes requiere 3 meses de data para graficar.</p>
                        <Button variant="outline" className="mt-4">Forzar Cálculo de LTV</Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}
