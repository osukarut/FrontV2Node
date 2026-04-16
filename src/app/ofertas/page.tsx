import { type Product } from "@/components/products/product-grid";
import OffersClient from "./offers-client";

async function getOfferProducts(): Promise<Product[]> {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/?is_offer=true&limit=100`, {
            next: { revalidate: 60 }
        });
        if (!res.ok) return [];
        const data = await res.json();
        const productsList = data.products || (Array.isArray(data) ? data : []);

        return productsList.map((p: any) => ({
            id: p.id.toString(),
            name: p.name,
            price: p.price,
            image_url: p.image_url,
            imageId: p.sku,
            category: p.category_id?.toString(),
            is_offer: true,
            offer_price: p.offer_price,
            description: p.description,
            stock: p.stock,
            images: p.images || [],
        }));
    } catch (err) {
        return [];
    }
}

export default async function OffersPage() {
    const products = await getOfferProducts();
    return <OffersClient initialProducts={products} />;
}
