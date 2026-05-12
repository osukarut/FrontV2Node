'use client';

import { useState, useRef } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useAuthStore } from '@/store/auth-store';
import { useToast } from '@/hooks/use-toast';
import { Star, Upload, X, Loader2, Image as ImageIcon } from 'lucide-react';
import Image from 'next/image';

interface CreateReviewDialogProps {
    productId: number;
    saleId: number;
    productName: string;
    onSuccess?: () => void;
}

export function CreateReviewDialog({ productId, saleId, productName, onSuccess }: CreateReviewDialogProps) {
    const { token } = useAuthStore();
    const { toast } = useToast();
    const [isOpen, setIsOpen] = useState(false);
    
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [images, setImages] = useState<File[]>([]);
    const [previews, setPreviews] = useState<string[]>([]);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (!e.target.files) return;
        const files = Array.from(e.target.files);
        
        if (images.length + files.length > 2) {
            toast({ title: 'Límite excedido', description: 'Solo puedes subir máximo 2 imágenes.', variant: 'destructive' });
            return;
        }

        const validFiles = files.filter(f => {
            if (f.size > 5 * 1024 * 1024) {
                toast({ title: 'Archivo muy grande', description: `${f.name} excede los 5MB permitidos.`, variant: 'destructive' });
                return false;
            }
            if (!['image/jpeg', 'image/png', 'image/webp'].includes(f.type)) {
                toast({ title: 'Formato inválido', description: `${f.name} no es una imagen válida.`, variant: 'destructive' });
                return false;
            }
            return true;
        });

        if (validFiles.length > 0) {
            setImages(prev => [...prev, ...validFiles]);
            const newPreviews = validFiles.map(f => URL.createObjectURL(f));
            setPreviews(prev => [...prev, ...newPreviews]);
        }
    };

    const removeImage = (index: number) => {
        setImages(prev => prev.filter((_, i) => i !== index));
        URL.revokeObjectURL(previews[index]);
        setPreviews(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async () => {
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append('product_id', productId.toString());
            formData.append('sale_id', saleId.toString());
            formData.append('rating', rating.toString());
            if (comment) formData.append('comment', comment);
            
            images.forEach(img => {
                formData.append('images', img);
            });

            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reviews`, {
                method: 'POST',
                headers: { 'Authorization': `Bearer ${token}` }, // FormData does not need Content-Type header
                body: formData
            });

            if (res.ok) {
                toast({ title: '¡Reseña publicada!', description: 'Gracias por tu evaluación. Las imágenes están en proceso de revisión de seguridad.' });
                setIsOpen(false);
                setRating(5);
                setComment('');
                setImages([]);
                setPreviews([]);
                if (onSuccess) onSuccess();
            } else {
                const err = await res.json();
                toast({ title: 'No se pudo publicar', description: err.detail, variant: 'destructive' });
            }
        } catch (e) {
            toast({ title: 'Error de conexión', variant: 'destructive' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="font-semibold text-blue-600 border-blue-200 hover:bg-blue-50">Calificar Producto</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Califica tu experiencia</DialogTitle>
                </DialogHeader>
                <div className="space-y-6 pt-4">
                    <div>
                        <p className="text-sm text-slate-500 mb-2">Producto: <span className="font-bold text-slate-800">{productName}</span></p>
                        <div className="flex items-center gap-2 justify-center py-4 bg-slate-50 rounded-xl border border-slate-100">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <button
                                    key={star}
                                    type="button"
                                    onClick={() => setRating(star)}
                                    className={`transition-all hover:scale-110 focus:outline-none`}
                                >
                                    <Star className={`h-8 w-8 ${star <= rating ? 'fill-yellow-400 text-yellow-400 drop-shadow-sm' : 'text-slate-300'}`} />
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700">Comentario (Opcional)</label>
                        <Textarea 
                            placeholder="¿Qué te pareció el producto?" 
                            value={comment}
                            onChange={(e) => setComment(e.target.value)}
                            rows={3}
                            className="resize-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-slate-700 flex justify-between">
                            <span>Fotos del producto (Opcional)</span>
                            <span className="text-xs text-slate-400">{images.length}/2 permitidas</span>
                        </label>
                        
                        <div className="flex gap-3">
                            {previews.map((preview, index) => (
                                <div key={index} className="relative h-20 w-20 rounded-xl overflow-hidden border border-slate-200 group">
                                    <Image src={preview} alt="Preview" fill className="object-cover" />
                                    <button 
                                        onClick={() => removeImage(index)}
                                        className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity"
                                    >
                                        <X className="text-white h-6 w-6" />
                                    </button>
                                </div>
                            ))}
                            
                            {images.length < 2 && (
                                <button 
                                    onClick={() => fileInputRef.current?.click()}
                                    className="h-20 w-20 flex flex-col items-center justify-center border-2 border-dashed border-slate-300 rounded-xl text-slate-500 hover:border-blue-400 hover:text-blue-500 hover:bg-blue-50 transition-colors"
                                >
                                    <Upload className="h-5 w-5 mb-1" />
                                    <span className="text-[10px] font-medium">Subir</span>
                                </button>
                            )}
                        </div>
                        <input 
                            type="file" 
                            accept="image/jpeg,image/png,image/webp" 
                            multiple 
                            className="hidden" 
                            ref={fileInputRef}
                            onChange={handleImageChange}
                        />
                    </div>

                    <Button onClick={handleSubmit} disabled={loading} className="w-full h-12 font-bold text-base">
                        {loading ? <Loader2 className="mr-2 h-5 w-5 animate-spin"/> : 'Publicar Reseña'}
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
