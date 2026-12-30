import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export interface BespokeMeta {
  colorId: string;
  colorName: string;
  colorHex: string;
  fabricName: string;
  silhouetteName: string;
  train: boolean;
}

export interface CartItem {
  key: string;
  productId: string | null;
  name: string;
  subtitle: string;
  price: number;
  image?: string;
  size: string;
  qty: number;
  bespoke?: BespokeMeta;
}

export type NewCartItem = Omit<CartItem, 'qty'>;

interface StoreState {
  entered: boolean;
  cartOpen: boolean;
  searchOpen: boolean;
  quickViewId: string | null;
  menuOpen: boolean;
  lightboxIndex: number | null;
  cart: CartItem[];
  setEntered: (entered: boolean) => void;
  addToCart: (item: NewCartItem, qty?: number) => void;
  updateQty: (key: string, qty: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickView: (id: string) => void;
  closeQuickView: () => void;
  openMenu: () => void;
  closeMenu: () => void;
  openLightbox: (index: number) => void;
  closeLightbox: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set) => ({
      entered: false,
      cartOpen: false,
      searchOpen: false,
      quickViewId: null,
      menuOpen: false,
      lightboxIndex: null,
      cart: [],
      setEntered: (entered) => set({ entered }),
      addToCart: (item, qty = 1) =>
        set((state) => {
          const existing = state.cart.find((entry) => entry.key === item.key);
          if (existing) {
            return {
              cart: state.cart.map((entry) =>
                entry.key === item.key
                  ? { ...entry, qty: Math.min(9, entry.qty + qty) }
                  : entry,
              ),
            };
          }
          return { cart: [...state.cart, { ...item, qty: Math.min(9, Math.max(1, qty)) }] };
        }),
      updateQty: (key, qty) =>
        set((state) => ({
          cart:
            qty < 1
              ? state.cart.filter((entry) => entry.key !== key)
              : state.cart.map((entry) =>
                  entry.key === key ? { ...entry, qty: Math.min(9, Math.floor(qty)) } : entry,
                ),
        })),
      removeItem: (key) => set((state) => ({ cart: state.cart.filter((entry) => entry.key !== key) })),
      clearCart: () => set({ cart: [] }),
      openCart: () =>
        set({
          cartOpen: true,
          searchOpen: false,
          quickViewId: null,
          menuOpen: false,
          lightboxIndex: null,
        }),
      closeCart: () => set({ cartOpen: false }),
      openSearch: () =>
        set({
          searchOpen: true,
          cartOpen: false,
          menuOpen: false,
          quickViewId: null,
          lightboxIndex: null,
        }),
      closeSearch: () => set({ searchOpen: false }),
      openQuickView: (id) =>
        set({
          quickViewId: id,
          searchOpen: false,
          menuOpen: false,
          cartOpen: false,
          lightboxIndex: null,
        }),
      closeQuickView: () => set({ quickViewId: null }),
      openMenu: () =>
        set({
          menuOpen: true,
          cartOpen: false,
          searchOpen: false,
          quickViewId: null,
          lightboxIndex: null,
        }),
      closeMenu: () => set({ menuOpen: false }),
      openLightbox: (index) =>
        set({
          lightboxIndex: index,
          cartOpen: false,
          searchOpen: false,
          menuOpen: false,
          quickViewId: null,
        }),
      closeLightbox: () => set({ lightboxIndex: null }),
    }),
    {
      name: 'etheree-bag-v1',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ cart: state.cart }),
    },
  ),
);

export const selectCartCount = (state: StoreState) =>
  state.cart.reduce((total, item) => total + item.qty, 0);

export const selectSubtotal = (state: StoreState) =>
  state.cart.reduce((total, item) => total + item.price * item.qty, 0);

export const FREE_SHIPPING_THRESHOLD = 2500;
export const SHIPPING_FEE = 35;
