'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/auth-store';
import { Loader2, Plus, Trash2, Tag, Percent, DollarSign, Calendar } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function CouponsPage() {
    const { token, user } = useAuthStore();
    const { toast } = useToast();
    const [coupons, setCoupons] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [isOpen, setIsOpen] = useState(false);

    const [form, setForm] = useState({
        code: '',
        type: 'percentage',
        value: 10,
        min_order_amount: 0,
        max_discount: 0,
        usage_limit: 0,
        is_active: true
    });

    useEffect(() => {
        fetchCoupons();
    }, [token]);

    const fetchCoupons = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/coupons`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setCoupons(await res.json());
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleSave = async () => {
        if (!form.code || !form.value) return toast({ title: 'Error', description: 'Código y Valor son obligatorios', variant: 'destructive' });
        
        setSaving(true);
        try {
            const body = {
                ...form,
                min_order_amount: form.min_order_amount || null,
                max_discount: form.max_discount || null,
                usage_limit: form.usage_limit || null,
            };

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/coupons`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify(body)
            });

            if (res.ok) {
                toast({ title: 'Éxito', description: 'Cupón creado correctamente' });
                setIsOpen(false);
                fetchCoupons();
                setForm({ code: '', type: 'percentage', value: 10, min_order_amount: 0, max_discount: 0, usage_limit: 0, is_active: true });
            } else {
                const error = await res.json();
                toast({ title: 'Error', description: error.detail, variant: 'destructive' });
            }
        } catch (e) {
            toast({ title: 'Error', description: 'Error de red', variant: 'destructive' });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Eliminar este cupón de forma permanente?')) return;
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/coupons/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchCoupons();
            toast({ title: 'Cupón eliminado' });
        } catch (e) {
            toast({ title: 'Error', variant: 'destructive' });
        }
    };

    const toggleStatus = async (coupon: any) => {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/coupons/${coupon.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ is_active: !coupon.is_active })
            });
            fetchCoupons();
        } catch (e) {
            toast({ title: 'Error al cambiar estado', variant: 'destructive' });
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-slate-900">Motor de Descuentos</h1>
                    <p className="text-slate-500">Gestiona códigos de cupones para tus campañas publicitarias.</p>
                </div>
                
                <Dialog open={isOpen} onOpenChange={setIsOpen}>
                    <DialogTrigger asChild>
                        <Button className="font-bold"><Plus className="mr-2 h-4 w-4"/> Crear Cupón</Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Nuevo Código de Descuento</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 pt-4">
                            <div className="space-y-2">
                                <Label>Código Promocional (Mayúsculas)</Label>
                                <Input 
                                    value={form.code} 
                                    onChange={e => setForm({...form, code: e.target.value.toUpperCase()})}
                                    placeholder="Ej. BUENFIN20"
                                />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label>Tipo de Descuento</Label>
                                    <Select value={form.type} onValueChange={(val) => setForm({...form, type: val})}>
                                        <SelectTrigger><SelectValue/></SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="percentage">Porcentaje (%)</SelectItem>
                                            <SelectItem value="fixed">Monto Fijo ($)</SelectItem>
                                            <SelectItem value="free_shipping">Envío Gratis</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label>Valor {form.type === 'percentage' ? '(%)' : '($)'}</Label>
                                    <Input 
                                        type="number" 
                                        value={form.value} 
                                        disabled={form.type === 'free_shipping'}
                                        onChange={e => setForm({...form, value: Number(e.target.value)})}
                                    />
                                </div>
                            </div>

                            <div className="space-y-2">
                                <Label>Monto Mínimo de Compra (Opcional)</Label>
                                <Input 
                                    type="number" 
                                    value={form.min_order_amount} 
                                    onChange={e => setForm({...form, min_order_amount: Number(e.target.value)})}
                                    placeholder="0 = Sin mínimo"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Límite Total de Usos (Opcional)</Label>
                                <Input 
                                    type="number" 
                                    value={form.usage_limit} 
                                    onChange={e => setForm({...form, usage_limit: Number(e.target.value)})}
                                    placeholder="0 = Ilimitado"
                                />
                            </div>

                            <Button onClick={handleSave} disabled={saving} className="w-full">
                                {saving ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : 'Guardar Cupón'}
                            </Button>
                        </div>
                    </DialogContent>
                </Dialog>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow>
                                <TableHead>Estado</TableHead>
                                <TableHead>Código</TableHead>
                                <TableHead>Descuento</TableHead>
                                <TableHead>Mínimo</TableHead>
                                <TableHead>Usos</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={6} className="text-center py-10"><Loader2 className="mx-auto animate-spin"/></TableCell></TableRow>
                            ) : coupons.length === 0 ? (
                                <TableRow><TableCell colSpan={6} className="text-center py-10 text-slate-500">No hay cupones creados.</TableCell></TableRow>
                            ) : (
                                coupons.map((c: any) => (
                                    <TableRow key={c.id}>
                                        <TableCell>
                                            <Switch checked={c.is_active} onCheckedChange={() => toggleStatus(c)} />
                                        </TableCell>
                                        <TableCell>
                                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-sm font-bold bg-slate-100 text-slate-800 tracking-widest">
                                                <Tag className="mr-2 h-3 w-3 text-slate-400"/>
                                                {c.code}
                                            </span>
                                        </TableCell>
                                        <TableCell className="font-bold text-green-600">
                                            {c.type === 'percentage' && `${c.value}% OFF`}
                                            {c.type === 'fixed' && `$${c.value} OFF`}
                                            {c.type === 'free_shipping' && `ENVÍO GRATIS`}
                                        </TableCell>
                                        <TableCell className="text-slate-500 text-sm">
                                            {c.min_order_amount ? `> $${c.min_order_amount}` : 'Sin mínimo'}
                                        </TableCell>
                                        <TableCell className="text-sm">
                                            <span className="font-bold">{c.used_count}</span>
                                            {c.usage_limit ? ` / ${c.usage_limit}` : ' / ∞'}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <Button variant="ghost" size="sm" onClick={() => handleDelete(c.id)} className="text-red-500 hover:text-red-700 hover:bg-red-50">
                                                <Trash2 className="h-4 w-4"/>
                                            </Button>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </div>
    );
}
