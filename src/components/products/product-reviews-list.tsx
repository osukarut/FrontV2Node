'use client';

import { useEffect, useState } from 'react';
import { Star, MessageSquare } from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog';
import Image from 'next/image';

export function ProductReviewsList({ productId }: { productId: number }) {
    const [reviews, setReviews] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [summary, setSummary] = useState({ average: 0, total: 0 });

    useEffect(() => {
        fetchReviews();
    }, [productId]);

    const fetchReviews = async () => {
        try {
            const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/reviews/product/${productId}`);
            if (res.ok) {
                const data = await res.json();
                setReviews(data);
                
                if (data.length > 0) {
                    const sum = data.reduce((acc: number, r: any) => acc + r.rating, 0);
                    setSummary({ average: sum / data.length, total: data.length });
                }
            }
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="animate-pulse h-32 bg-slate-100 rounded-xl"></div>;
    if (reviews.length === 0) return null; // No reviews to show yet

    const renderStars = (rating: number) => {
        return Array.from({ length: 5 }).map((_, i) => (
            <Star key={i} className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-slate-200'}`} />
        ));
    };

    return (
        <div className="mt-16 border-t border-slate-100 pt-10">
            <div className="flex flex-col md:flex-row gap-10">
                {/* Summary Section */}
                <div className="md:w-1/3 space-y-4">
                    <h3 className="text-2xl font-bold text-slate-900">Opiniones de clientes</h3>
                    <div className="flex items-center gap-4">
                        <span className="text-5xl font-black text-slate-900">{summary.average.toFixed(1)}</span>
                        <div>
                            <div className="flex mb-1">{renderStars(Math.round(summary.average))}</div>
                            <p className="text-sm text-slate-500">Basado en {summary.total} calificaciones</p>
                        </div>
                    </div>
                </div>

                {/* Reviews List */}
                <div className="md:w-2/3 space-y-6">
                    {reviews.map(r => (
                        <div key={r.id} className="pb-6 border-b border-slate-100 last:border-0">
                            <div className="flex items-center gap-3 mb-3">
                                <Avatar className="h-10 w-10 border border-slate-200">
                                    <AvatarImage src={r.users?.avatar_url ? `${process.env.NEXT_PUBLIC_API_URL}${r.users.avatar_url}` : undefined} />
                                    <AvatarFallback className="bg-blue-50 text-blue-600 font-bold">
                                        {r.users?.full_name?.charAt(0) || 'U'}
                                    </AvatarFallback>
                                </Avatar>
                                <div>
                                    <p className="font-bold text-slate-800 text-sm">{r.users?.full_name || 'Usuario Verificado'}</p>
                                    <div className="flex items-center gap-2">
                                        <div className="flex">{renderStars(r.rating)}</div>
                                        <span className="text-[10px] text-slate-400">• {new Date(r.created_at).toLocaleDateString('es-MX', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
                                    </div>
                                </div>
                            </div>

                            {r.comment && (
                                <p className="text-slate-600 text-sm leading-relaxed mb-3">{r.comment}</p>
                            )}

                            {r.images && r.images.length > 0 && (
                                <div className="flex gap-3">
                                    {r.images.map((img: any) => (
                                        <Dialog key={img.id}>
                                            <DialogTrigger asChild>
                                                <div className="relative h-24 w-24 rounded-xl overflow-hidden cursor-pointer border border-slate-200 hover:border-blue-400 hover:shadow-md transition-all">
                                                    <Image src={`${process.env.NEXT_PUBLIC_API_URL}${img.image_url}`} alt="Review Photo" fill className="object-cover" />
                                                </div>
                                            </DialogTrigger>
                                            <DialogContent className="max-w-3xl border-0 p-0 bg-transparent shadow-none">
                                                <div className="relative w-full h-[80vh] rounded-2xl overflow-hidden bg-black/50 backdrop-blur-xl">
                                                    <Image src={`${process.env.NEXT_PUBLIC_API_URL}${img.image_url}`} alt="Review Photo Full" fill className="object-contain" />
                                                </div>
                                            </DialogContent>
                                        </Dialog>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
