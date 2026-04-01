import { ShopDynamic } from './shop-dynamic';
import { Product } from '@/components/products/product-grid';

async function getInitialData() {
    const API = `${process.env.NEXT_PUBLIC_API_URL}/api/v1`;
    try {
        const [prodsRes, catsRes] = await Promise.all([
            fetch(`${API}/inventory/?limit=500`, { next: { revalidate: 60 } }),
            fetch(`${API}/categories/`, { next: { revalidate: 60 } })
        ]);

        const prods = prodsRes.ok ? await prodsRes.json() : [];
        const cats = catsRes.ok ? await catsRes.json() : [];

        const formattedProds: Product[] = prods.map((p: any) => ({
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

        return { products: formattedProds, categories: cats };
    } catch (error) {
        return { products: [], categories: [] };
    }
}

export default async function ShopPage() {
    const { products, categories } = await getInitialData();
    return <ShopDynamic initialProducts={products} initialCategories={categories} />;
}
