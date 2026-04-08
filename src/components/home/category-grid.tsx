'use client';

import Link from 'next/link';
import Image from 'next/image';
import { resolveImageUrl } from '@/components/ui/image-uploader';

interface Category {
    category_id: number;
    name: string;
    slug: string;
    image_url?: string;
}

interface CategoryGridProps {
    categories: Category[];
}

export function CategoryGrid({ categories }: CategoryGridProps) {
    // Tomar solo las primeras 6 para el grid de la home
    const displayCategories = categories.slice(0, 6);

    return (
        <section className="py-16 bg-white">
            <div className="container mx-auto px-4">
                <div className="flex flex-col items-center mb-10 text-center">
                    <span className="text-blue-600 font-black text-xs uppercase tracking-[0.3em] mb-4">Navegación Visual</span>
                    <h2 className="font-headline text-3xl md:text-5xl font-black text-slate-900 tracking-tight">
                        Busca por Especialidad
                    </h2>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-8">
                    {displayCategories.map((cat) => (
                        <Link
                            key={cat.category_id}
                            href={`/categorias/${cat.slug}`}
                            className="group flex flex-col items-center space-y-4"
                        >
                            <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-full overflow-hidden border-4 border-white shadow-xl transition-all duration-500 group-hover:scale-110 group-hover:shadow-blue-200 group-hover:border-blue-100">
                                <Image
                                    src={resolveImageUrl(cat.image_url) || cat.image_url || `https://picsum.photos/seed/${cat.slug}/400/400`}
                                    alt={cat.name}
                                    fill
                                    className="object-cover transition-transform duration-700 group-hover:rotate-3"
                                />
                                <div className="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/10 transition-colors" />
                            </div>
                            <h3 className="text-sm md:text-base font-bold text-slate-700 group-hover:text-blue-600 transition-colors text-center">
                                {cat.name}
                            </h3>
                        </Link>
                    ))}
                </div>
            </div>
        </section>
    );
}
