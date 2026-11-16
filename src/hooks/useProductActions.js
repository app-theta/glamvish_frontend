'use client';

import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useQuickView } from '@/context/QuickViewContext';
import { useToast } from '@/context/ToastContext';
import { useBusiness } from '@/context/BusinessContext';
import { openSideCart } from '@/lib/ui';

/** Add to cart / wishlist / quick view - the same actions on every card. */
export function useProductActions() {
  const cart = useCart();
  const wish = useWishlist();
  const qv = useQuickView();
  const toast = useToast();
  const { features } = useBusiness();

  const addToCart = (product, qty = 1, barcode) => {
    cart.add(product, qty, barcode);
    // "open cart" on: the side cart slides in (the design's behaviour); off: a toast
    if (features.open_cart) openSideCart();
    else toast('Added to cart');
  };

  const toggleWish = (product) => {
    toast(wish.toggle(product) ? 'Added to wishlist' : 'Removed from wishlist');
  };

  return { addToCart, toggleWish, isWished: wish.has, quickView: qv.open, wishlistOn: features.user_wishlist };
}
