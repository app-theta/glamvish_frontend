'use client';

/* Glamvish's own pieces that the reels page (views/Reels.jsx) plugs into - the page itself is
   the same reels design as the AppTheta storefront templates. Texts are English: in Bangla
   mode LangContext swaps them from src/i18n/bn.js like every other word on the site. */
import { reels } from '@/api/endpoints';
import { useAuth } from '@/context/AuthContext';
import { useBusiness } from '@/context/BusinessContext';
import { priceParts } from '@/utils/product';

export const reelsApi = { ...reels, detail: reels.show };

const TEXT = {
  title: 'Reels',
  like: 'Like',
  details: 'View details',
  views: 'views',
  close: 'Close',
  mute: 'Mute',
  unmute: 'Unmute',
  prev: 'Previous reel',
  next: 'Next reel',
  empty: 'No data found',
  retry: 'Try again',
};

export function useReelsEnv() {
  const { isLoggedIn } = useAuth();
  const { features, currencySymbol } = useBusiness();
  return {
    isAuthed: isLoggedIn,
    enabled: Boolean(features.product_reels),
    text: TEXT,
    // the same price line the product cards show
    price: (product) => priceParts(product, currencySymbol).text,
  };
}
