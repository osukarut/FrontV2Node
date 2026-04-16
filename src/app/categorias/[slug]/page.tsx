import { CategoryDynamic } from './category-dynamic';
import { Product } from '@/components/products/product-grid';

async function getCategoryData(slug: string) {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/by-slug/${slug}`, {
            next: { revalidate: 60 }
        });
        if (!res.ok) return null;
        return await res.json();
    } catch (error) {
        return null;
    }
}

async function getCategoryProducts(categoryId: number) {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/?category_id=${categoryId}&limit=100`, {
            next: { revalidate: 60 }
        });
        if (!res.ok) return [];
        return await res.json();
    } catch (error) {
        return [];
    }
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const category = await getCategoryData(slug);

    let products: Product[] = [];
    if (category) {
        const data = await getCategoryProducts(category.category_id);
        const productsList = data.products || (Array.isArray(data) ? data : []);
        
        products = productsList.map((p: any) => ({
            id: p.id.toString(),
            name: p.name,
            price: p.price,
            image_url: p.image_url,
            imageId: p.sku,
            category: p.category_id?.toString(),
            is_offer: p.is_offer,
            offer_price: p.offer_price,
            description: p.description,
            stock: p.stock,
            images: p.images || [],
        }));
    }

    return <CategoryDynamic category={category} initialProducts={products} />;
}
