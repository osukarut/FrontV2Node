'use client';

import { createContext, useContext, useReducer, ReactNode, useMemo, useState, useEffect } from 'react';
import { type Product } from '@/components/products/product-grid';
import { useToast } from '@/hooks/use-toast';
import { useConfigStore } from '@/store/config-store';
import { useAuthStore } from '@/store/auth-store';
import api from '@/lib/api';

// Types
export interface CartItem extends Product {
  quantity: number;
}

interface CartState {
  items: CartItem[];
}

interface CartContextType extends CartState {
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  itemCount: number;
  cartTotal: number;
  cartSubtotal: number;
  cartDiscounts: number;
  coupon: any | null;
  applyCoupon: (coupon: any) => void;
  removeCoupon: () => void;
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: { product: Product; quantity: number } }
  | { type: 'REMOVE_ITEM'; payload: { productId: string } }
  | { type: 'UPDATE_QUANTITY'; payload: { productId: string; quantity: number } }
  | { type: 'CLEAR_CART' };

// Reducer
const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { product, quantity } = action.payload;
      const existingItemIndex = state.items.findIndex(item => item.id === product.id);
      if (existingItemIndex > -1) {
        const updatedItems = [...state.items];
        updatedItems[existingItemIndex].quantity += quantity;
        return { ...state, items: updatedItems };
      }
      return { ...state, items: [...state.items, { ...product, quantity }] };
    }
    case 'REMOVE_ITEM': {
      return {
        ...state,
        items: state.items.filter(item => item.id !== action.payload.productId),
      };
    }
    case 'UPDATE_QUANTITY': {
      const { productId, quantity } = action.payload;
      if (quantity < 1) {
        return {
          ...state,
          items: state.items.filter(item => item.id !== productId)
        }
      }
      return {
        ...state,
        items: state.items.map(item =>
          item.id === productId ? { ...item, quantity } : item
        ),
      };
    }
    case 'CLEAR_CART':
      return { ...state, items: [] };
    default:
      return state;
  }
};

// Context
const CartContext = createContext<CartContextType | undefined>(undefined);

// Provider
export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  const [isHydrated, setIsHydrated] = useState(false);
  const [coupon, setCoupon] = useState<any | null>(null);
  const { toast } = useToast();

  const { token } = useAuthStore();

  // 1. Cargar desde LocalStorage al iniciar
  useEffect(() => {
    const savedCart = localStorage.getItem('biosani_cart');
    if (savedCart) {
      try {
        const parsed = JSON.parse(savedCart);
        if (Array.isArray(parsed) && parsed.length > 0) {
          parsed.forEach(item => {
            dispatch({ type: 'ADD_ITEM', payload: { product: item, quantity: item.quantity } });
          });
        }
      } catch (e) {
        console.error("Error al cargar el carrito persistente", e);
      }
    }
    setIsHydrated(true);
  }, []);

  // 2. Guardar en LocalStorage y Backend cuando cambie
  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem('biosani_cart', JSON.stringify(state.items));

      // Generar o recuperar ID de Sesión anónima
      let sessionId = localStorage.getItem('biosani_session_id');
      if (!sessionId) {
        sessionId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
        localStorage.setItem('biosani_session_id', sessionId);
      }

      // Sync to backend (Debounced 2 segundos) para el Motor de Retención (CRM)
      const timeout = setTimeout(() => {
        // Usamos nuestro objeto 'api' para que el interceptor global maneje los 401
        api.post('/api/v1/cart/sync', { 
            sessionId, 
            items: state.items 
        }).catch(err => {
            // El interceptor ya maneja el 401, aquí solo logueamos otros errores
            if (err.response?.status !== 401) {
                console.error("Error sincronizando carrito:", err);
            }
        });
      }, 2000);

      return () => clearTimeout(timeout);
    }
  }, [state.items, isHydrated, token]);

  const addToCart = (product: Product, quantity = 1) => {
    // Bloqueo de seguridad: Si no hay token, mandamos a login
    if (!token) {
        if (typeof window !== 'undefined') {
            window.location.href = '/login?redirect=' + encodeURIComponent(window.location.pathname);
        }
        return;
    }
    dispatch({ type: 'ADD_ITEM', payload: { product, quantity } });
  };

  const removeFromCart = (productId: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: { productId } });
    toast({
      title: "Producto Eliminado",
      description: "El producto ha sido eliminado de tu carrito.",
      variant: "destructive"
    })
  };

  const updateQuantity = (productId: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
    setCoupon(null);
  };

  const applyCoupon = (newCoupon: any) => setCoupon(newCoupon);
  const removeCoupon = () => setCoupon(null);

  const itemCount = useMemo(() => {
    return state.items.reduce((total, item) => total + item.quantity, 0);
  }, [state.items]);

  const { taxRate } = useConfigStore();
  const taxMultiplier = 1 + (taxRate / 100);

  const cartSubtotal = useMemo(() => {
    return state.items.reduce((total, item) => {
      const priceWithIva = item.has_iva ? item.price * taxMultiplier : item.price;
      return total + priceWithIva * item.quantity;
    }, 0);
  }, [state.items, taxMultiplier]);

  const cartTotal = useMemo(() => {
    let total = state.items.reduce((acc, item) => {
      const basePrice = item.is_offer && item.offer_price ? item.offer_price : item.price;
      const priceWithIva = item.has_iva ? basePrice * taxMultiplier : basePrice;
      return acc + priceWithIva * item.quantity;
    }, 0);

    if (coupon) {
        if (coupon.type === 'percentage') {
            let discountAmount = total * (coupon.value / 100);
            if (coupon.max_discount && discountAmount > coupon.max_discount) discountAmount = coupon.max_discount;
            total -= discountAmount;
        } else if (coupon.type === 'fixed') {
            total -= coupon.value;
        }
    }

    return Math.max(0, total); // Nunca menor a 0
  }, [state.items, taxMultiplier, coupon]);

  const cartDiscounts = useMemo(() => {
    return cartSubtotal - cartTotal;
  }, [cartSubtotal, cartTotal]);

  const value = {
    items: state.items,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    itemCount,
    cartTotal,
    cartSubtotal,
    cartDiscounts,
    coupon,
    applyCoupon,
    removeCoupon
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

// Hook
export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
