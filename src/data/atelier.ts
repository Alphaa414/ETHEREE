import type { NewCartItem } from '../store/useStore';

export type SilhouetteId = 'colonne' | 'bal';
export type FabricId = 'soie' | 'velours' | 'lame';
export type ColorId = 'bordeaux' | 'emeraude' | 'minuit' | 'ivoire' | 'or';

export interface AtelierConfig {
  silhouette: SilhouetteId;
  fabric: FabricId;
  color: ColorId;
  size: string;
  train: boolean;
}

export interface SilhouetteOption {
  id: SilhouetteId;
  name: string;
  tagline: string;
  price: number;
  /** morph target: 0 = colonne, 1 = bal */
  morph: number;
}

export const SILHOUETTES: SilhouetteOption[] = [
  { id: 'colonne', name: 'Colonne', tagline: 'Fluide, épurée', price: 0, morph: 0 },
  { id: 'bal', name: 'Bal', tagline: 'Ample, théâtrale', price: 900, morph: 1 },
];

export interface FabricOption {
  id: FabricId;
  name: string;
  note: string;
  price: number;
}

export const FABRICS: FabricOption[] = [
  { id: 'soie', name: 'Soie duchesse', note: 'Éclat satiné', price: 0 },
  { id: 'velours', name: 'Velours', note: 'Profondeur mate', price: 450 },
  { id: 'lame', name: 'Lamé', note: 'Reflets métalliques', price: 650 },
];

export interface CoutureColor {
  id: ColorId;
  name: string;
  hex: string;
  sheen: string;
}

export const COUTURE_COLORS: CoutureColor[] = [
  { id: 'bordeaux', name: 'Bordeaux', hex: '#6f2230', sheen: '#cf6a7a' },
  { id: 'emeraude', name: 'Émeraude', hex: '#1f4d40', sheen: '#72b9a2' },
  { id: 'minuit', name: 'Minuit', hex: '#16203a', sheen: '#7187c9' },
  { id: 'ivoire', name: 'Ivoire', hex: '#e8decc', sheen: '#fff8ea' },
  { id: 'or', name: 'Or antique', hex: '#c7a56a', sheen: '#ffe7b5' },
];

export const ATELIER_SIZES = ['34', '36', '38', '40', '42'];
export const ATELIER_BASE_PRICE = 3200;
export const TRAIN_PRICE = 600;

export const DEFAULT_ATELIER_CONFIG: AtelierConfig = {
  silhouette: 'bal',
  fabric: 'soie',
  color: 'bordeaux',
  size: '38',
  train: true,
};

export const getSilhouette = (id: SilhouetteId) =>
  SILHOUETTES.find((item) => item.id === id) ?? SILHOUETTES[0]!;
export const getFabric = (id: FabricId) => FABRICS.find((item) => item.id === id) ?? FABRICS[0]!;
export const getColor = (id: ColorId) =>
  COUTURE_COLORS.find((item) => item.id === id) ?? COUTURE_COLORS[0]!;

export function atelierPrice(config: AtelierConfig): number {
  return (
    ATELIER_BASE_PRICE +
    getSilhouette(config.silhouette).price +
    getFabric(config.fabric).price +
    (config.train ? TRAIN_PRICE : 0)
  );
}

export function buildBespokeCartItem(config: AtelierConfig): NewCartItem {
  const silhouette = getSilhouette(config.silhouette);
  const fabric = getFabric(config.fabric);
  const color = getColor(config.color);
  return {
    key: `bespoke-${config.silhouette}-${config.fabric}-${config.color}-${config.size}-${config.train ? 'train' : 'sans-train'}`,
    productId: null,
    name: 'Robe sur mesure — N° 07',
    subtitle: `${silhouette.name} · ${fabric.name} · ${color.name}`,
    price: atelierPrice(config),
    size: config.size,
    bespoke: {
      colorId: color.id,
      colorName: color.name,
      colorHex: color.hex,
      fabricName: fabric.name,
      silhouetteName: silhouette.name,
      train: config.train,
    },
  };
}
