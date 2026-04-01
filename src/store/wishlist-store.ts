import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { useAuthStore } from './auth-store';

export interface WishlistItem {
    productId: string;
}

interface WishlistState {
    items: WishlistItem[];
    addItem: (productId: string) => void;
    removeItem: (productId: string) => void;
    isInWishlist: (productId: string) => boolean;
    syncWithServer: () => Promise<void>;
    clearLocal: () => void;
}

export const useWishlistStore = create<WishlistState>()(
    persist(
        (set, get) => ({
            items: [],
            addItem: async (productId: string) => {
                const { items } = get();
                if (!items.find(i => i.productId === productId)) {
                    set({ items: [...items, { productId }] });

                    // Try to sync with server if logged in
                    const token = useAuthStore.getState().token;
                    if (token) {
                        try {
                            await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/wishlist/`, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Authorization': `Bearer ${token}`
                                },
                                body: JSON.stringify({ product_id: parseInt(productId) })
                            });
                        } catch (e) {
                            console.error("Failed to sync wishlist addition to server", e);
                        }
                    }
                }
            },
            removeItem: async (productId: string) => {
                set({ items: get().items.filter(i => i.productId !== productId) });

                // Try to remove from server if logged in
                const token = useAuthStore.getState().token;
                if (token) {
                    try {
                        await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/wishlist/${productId}`, {
                            method: 'DELETE',
                            headers: {
                                'Authorization': `Bearer ${token}`
                            }
                        });
                    } catch (e) {
                        console.error("Failed to sync wishlist removal to server", e);
                    }
                }
            },
            isInWishlist: (productId: string) => {
                return get().items.some(i => i.productId === productId);
            },
            clearLocal: () => {
                set({ items: [] });
            },
            syncWithServer: async () => {
                const token = useAuthStore.getState().token;
                if (!token) return;

                try {
                    const { items: localItems } = get();

                    // Sync local items to server
                    const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/v1/wishlist/sync`, {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                            'Authorization': `Bearer ${token}`
                        },
                        body: JSON.stringify(localItems.map(i => ({ product_id: parseInt(i.productId) })))
                    });

                    if (res.ok) {
                        const serverItems = await res.json();
                        // Update local state with server state
                        set({ items: serverItems.map((item: any) => ({ productId: item.product_id.toString() })) });
                    }
                } catch (e) {
                    console.error("Failed to sync wishlist with server", e);
                }
            }
        }),
        {
            name: 'biosani-wishlist',
        }
    )
);
