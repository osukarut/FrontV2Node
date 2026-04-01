import { cache } from 'react';

export const getSiteConfig = cache(async () => {
    try {
        const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/site-config`, {
            next: { revalidate: 3600 } // Cache for 1 hour, standard for site config
        });
        if (res.ok) {
            return await res.json();
        }
    } catch (error) {
        console.error("Error fetching site config:", error);
    }
    return null;
});
