import { HomeDynamic } from '@/components/home/home-dynamic';

export interface Product {
  id: string;
  name: string;
  price: number;
  image_url?: string;
  imageId?: string;
  category?: string;
  is_offer?: boolean;
  offer_price?: number;
  description?: string;
  stock?: number;
  images?: any[];
}

async function getFeaturedProducts(limit: number = 10): Promise<Product[]> {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/inventory/?sort=best_selling&limit=${limit}`, {
      next: { revalidate: 10 }
    });
    if (!res.ok) return [];
    const data = await res.json();
    const products = data.products || (Array.isArray(data) ? data : []);
    
    return products.map((item: any) => ({
      id: item.id.toString(),
      name: item.name,
      price: item.price,
      image_url: item.image_url,
      imageId: item.sku,
      category: item.category_id?.toString(),
      is_offer: item.is_offer,
      offer_price: item.offer_price,
      description: item.description,
      stock: item.stock,
      images: item.images || []
    }));
  } catch (error) {
    return [];
  }
}

async function getCategories() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/categories/`, {
      next: { revalidate: 60 }
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    return [];
  }
}

async function getCarouselMedia() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/media/carousel`, {
      next: { revalidate: 10 }
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    return [];
  }
}

async function getSiteConfig() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/site-config`, {
      next: { revalidate: 0 }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (error) {
    return null;
  }
}

async function getHomeFeatures() {
  try {
    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/home-features`, {
      next: { revalidate: 0 }
    });
    if (!res.ok) return [];
    return await res.json();
  } catch (error) {
    return [];
  }
}

export default async function Home() {
  // Iniciamos todas las peticiones en paralelo
  const configPromise = getSiteConfig();
  const carouselPromise = getCarouselMedia();
  const categoriesPromise = getCategories();
  const featuresPromise = getHomeFeatures();

  // Esperamos los resultados básicos
  const [config, carouselMedia, categories, homeFeatures] = await Promise.all([
    configPromise,
    carouselPromise,
    categoriesPromise,
    featuresPromise
  ]);

  // Una vez tenemos el config (o el default), pedimos los productos destacados
  // Esto elimina el waterfall previo donde esperábamos a config ANTES de empezar el resto
  const productsCount = config?.home_products_count || 8;
  const featuredProducts = await getFeaturedProducts(productsCount);

  return (
    <HomeDynamic
      featuredProducts={featuredProducts}
      carouselMedia={carouselMedia}
      categories={categories}
      config={config}
      homeFeatures={homeFeatures}
    />
  );
}