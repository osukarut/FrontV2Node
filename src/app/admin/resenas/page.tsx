'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useToast } from '@/hooks/use-toast';
import { useAuthStore } from '@/store/auth-store';
import { Loader2, Trash2, Edit, Star, Image as ImageIcon, CheckCircle, XCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import Image from 'next/image';

export default function ReviewsAdminPage() {
    const { token } = useAuthStore();
    const { toast } = useToast();
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    
    // Modal Edit states
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [currentReview, setCurrentReview] = useState<any>(null);
    const [editComment, setEditComment] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchReviews();
    }, [token]);

    const fetchReviews = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reviews/admin/all`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (res.ok) setReviews(await res.json());
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('¿Eliminar esta reseña permanentemente? (Borrará el texto, calificación y fotos)')) return;
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reviews/admin/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });
            fetchReviews();
            toast({ title: 'Reseña eliminada' });
        } catch (e) {
            toast({ title: 'Error', variant: 'destructive' });
        }
    };

    const handleSaveEdit = async () => {
        setSaving(true);
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reviews/admin/${currentReview.id}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ comment: editComment, status: editComment ? 'approved' : 'approved' }) // Borrar texto si está vacío
            });
            setIsEditOpen(false);
            fetchReviews();
            toast({ title: 'Reseña actualizada' });
        } catch (e) {
            toast({ title: 'Error al actualizar', variant: 'destructive' });
        } finally {
            setSaving(false);
        }
    };

    const handleImageApproval = async (reviewId: number, imageId: number, isApproved: boolean) => {
        try {
            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reviews/admin/${reviewId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ image_approvals: { [imageId]: isApproved } })
            });
            fetchReviews();
            toast({ title: isApproved ? 'Imagen aprobada' : 'Imagen rechazada' });
        } catch (e) {
            toast({ title: 'Error', variant: 'destructive' });
        }
    };

    const renderStars = (rating: number) => {
        return Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-300'}`} />
        ));
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight text-slate-900">Moderación de Reseñas</h1>
                <p className="text-slate-500">Administra calificaciones, edita comentarios y aprueba fotos de clientes.</p>
            </div>

            <Card>
                <CardContent className="p-0">
                    <Table>
                        <TableHeader className="bg-slate-50">
                            <TableRow>
                                <TableHead>Producto</TableHead>
                                <TableHead>Cliente & Orden</TableHead>
                                <TableHead>Calificación</TableHead>
                                <TableHead>Comentario / Fotos</TableHead>
                                <TableHead className="text-right">Acciones</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {loading ? (
                                <TableRow><TableCell colSpan={5} className="text-center py-10"><Loader2 className="mx-auto animate-spin"/></TableCell></TableRow>
                            ) : reviews.length === 0 ? (
                                <TableRow><TableCell colSpan={5} className="text-center py-10 text-slate-500">No hay reseñas registradas.</TableCell></TableRow>
                            ) : (
                                reviews.map((r: any) => (
                                    <TableRow key={r.id}>
                                        <TableCell className="max-w-[200px]">
                                            <p className="font-semibold text-sm truncate">{r.product?.name || 'Producto Desconocido'}</p>
                                            <p className="text-xs text-slate-500">SKU: {r.product?.sku}</p>
                                        </TableCell>
                                        <TableCell>
                                            <p className="font-medium text-sm">{r.user?.full_name}</p>
                                            <p className="text-xs text-blue-600">Orden: #{r.sale?.reference}</p>
                                        </TableCell>
                                        <TableCell>
                                            <div className="flex">{renderStars(r.rating)}</div>
                                        </TableCell>
                                        <TableCell className="max-w-[300px]">
                                            {r.comment ? (
                                                <p className="text-sm text-slate-700 italic truncate mb-2">"{r.comment}"</p>
                                            ) : (
                                                <p className="text-xs text-slate-400 mb-2">Sin texto</p>
                                            )}
                                            
                                            {r.images && r.images.length > 0 && (
                                                <div className="flex gap-2">
                                                    {r.images.map((img: any) => (
                                                        <div key={img.id} className="relative group rounded-md overflow-hidden border">
                                                            <div className="h-12 w-12 relative">
                                                                <Image src={`${process.env.NEXT_PUBLIC_API_URL}${img.image_url}`} alt="Review img" fill className="object-cover" />
                                                            </div>
                                                            <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-1 transition-opacity">
                                                                <button onClick={() => handleImageApproval(r.id, img.id, true)} className="text-green-400 hover:text-green-300"><CheckCircle className="h-4 w-4"/></button>
                                                                <button onClick={() => handleImageApproval(r.id, img.id, false)} className="text-red-400 hover:text-red-300"><XCircle className="h-4 w-4"/></button>
                                                            </div>
                                                            {!img.is_approved && <Badge variant="destructive" className="absolute top-0 right-0 text-[8px] px-1 py-0 scale-75">!</Badge>}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="ghost" size="sm" onClick={() => { setCurrentReview(r); setEditComment(r.comment || ''); setIsEditOpen(true); }}>
                                                    <Edit className="h-4 w-4 text-blue-500"/>
                                                </Button>
                                                <Button variant="ghost" size="sm" onClick={() => handleDelete(r.id)}>
                                                    <Trash2 className="h-4 w-4 text-red-500"/>
                                                </Button>
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ))
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>

            <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Editar Comentario de Reseña</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 pt-4">
                        <Textarea 
                            rows={4} 
                            value={editComment} 
                            onChange={e => setEditComment(e.target.value)} 
                            placeholder="Borra el texto para dejar solo la calificación por estrellas."
                        />
                        <div className="flex justify-end gap-2">
                            <Button variant="outline" onClick={() => setIsEditOpen(false)}>Cancelar</Button>
                            <Button onClick={handleSaveEdit} disabled={saving}>
                                {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Guardar Cambios'}
                            </Button>
                        </div>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
