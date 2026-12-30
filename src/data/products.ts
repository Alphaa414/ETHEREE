export type Category = 'Robes' | 'Manteaux' | 'Tailleur' | 'Maille';

export const CATEGORIES: Array<'Tout' | Category> = ['Tout', 'Robes', 'Manteaux', 'Tailleur', 'Maille'];

export interface ProductDetail {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  ref: string;
  name: string;
  category: Category;
  price: number;
  material: string;
  colorName: string;
  colorHex: string;
  badge?: string;
  description: string;
  sizes: string[];
  defaultSize: string;
  image: string;
  details: ProductDetail[];
}

export const PRODUCTS: Product[] = [
  {
    id: 'robe-emeraude',
    ref: 'N° 07 — 01',
    name: 'La Robe Émeraude',
    category: 'Robes',
    price: 1890,
    material: 'Soie sauvage plissée',
    colorName: 'Émeraude',
    colorHex: '#1f4d40',
    badge: 'Nouveauté',
    description:
      "Une colonne de soie sauvage, plissée à la main, qui épouse la silhouette sans jamais la contraindre. Le col licou et le dos nu signent une allure résolument nocturne.",
    sizes: ['34', '36', '38', '40', '42'],
    defaultSize: '38',
    image: '/images/product-robe-emeraude.webp',
    details: [
      { label: 'Matière', value: '100 % soie sauvage — doublure 100 % soie' },
      { label: 'Coupe', value: 'Col licou, plissé soleil, ligne colonne, longueur cheville' },
      { label: 'Savoir-faire', value: 'Plissé et assemblé à la main dans notre atelier parisien' },
      { label: 'Entretien', value: 'Nettoyage à sec par un spécialiste uniquement' },
    ],
  },
  {
    id: 'manteau-nocturne',
    ref: 'N° 07 — 02',
    name: 'Le Manteau Nocturne',
    category: 'Manteaux',
    price: 2450,
    material: 'Laine & cachemire double face',
    colorName: 'Noir encre',
    colorHex: '#111010',
    badge: 'Édition limitée',
    description:
      "Un manteau à la coupe architecturale, taillé dans une laine-cachemire double face d'une main prodigieuse. Porté sur une robe de satin, il enveloppe la silhouette d'une autorité tranquille.",
    sizes: ['34', '36', '38', '40', '42'],
    defaultSize: '38',
    image: '/images/product-manteau.webp',
    details: [
      { label: 'Matière', value: '70 % laine vierge, 30 % cachemire — double face' },
      { label: 'Coupe', value: 'Épaules tombées, manches amples, longueur cheville' },
      { label: 'Savoir-faire', value: 'Assemblage main, bords roulottés, 18 heures de travail' },
      { label: 'Entretien', value: 'Nettoyage à sec spécialiste uniquement' },
    ],
  },
  {
    id: 'tailleur-heritage',
    ref: 'N° 07 — 03',
    name: 'Le Tailleur Héritage',
    category: 'Tailleur',
    price: 1690,
    material: 'Laine froide sable',
    colorName: 'Sable',
    colorHex: '#c9ad8c',
    description:
      "Veste ceinturée à larges revers et pantalon à pinces : le Tailleur Héritage réinterprète les codes du vestiaire masculin avec une nonchalance assumée. Une laine froide sable, lumineuse sous les lumières de la nuit.",
    sizes: ['34', '36', '38', '40', '42'],
    defaultSize: '38',
    image: '/images/product-tailleur.webp',
    details: [
      { label: 'Matière', value: '94 % laine froide, 6 % élasthanne — doublure cupro' },
      { label: 'Coupe', value: 'Veste ceinturée, revers tailleur, pantalon à pinces' },
      { label: 'Savoir-faire', value: 'Montage tailleur traditionnel, essayage inclus en boutique' },
      { label: 'Entretien', value: 'Nettoyage à sec par un spécialiste uniquement' },
    ],
  },
  {
    id: 'cachemire-rouge',
    ref: 'N° 07 — 04',
    name: 'Le Cachemire Rouge',
    category: 'Maille',
    price: 690,
    material: 'Cachemire 100 % — 2 fils',
    colorName: 'Rouge grenat',
    colorHex: '#7a1f2d',
    badge: 'Iconique',
    description:
      "Une maille en cachemire deux fils, d'une douceur enveloppante, travaillée en épaules dénudées et manches longues. Une pièce intime, à porter contre la peau, dans un rouge grenat profond.",
    sizes: ['34', '36', '38', '40', '42'],
    defaultSize: '38',
    image: '/images/product-cachemire.webp',
    details: [
      { label: 'Matière', value: '100 % cachemire de Mongolie intérieure — 2 fils' },
      { label: 'Coupe', value: 'Épaules dénudées, manches longues, côtes fines' },
      { label: 'Savoir-faire', value: 'Tricoté en Italie, finitions main dans notre atelier' },
      { label: 'Entretien', value: 'Lavage à la main à froid, séchage à plat' },
    ],
  },
  {
    id: 'robe-nocturne',
    ref: 'N° 07 — 05',
    name: 'La Robe Nocturne',
    category: 'Robes',
    price: 2150,
    material: 'Velours de soie brodé',
    colorName: 'Noir profond',
    colorHex: '#111010',
    badge: "Pièce d'atelier",
    description:
      "Robe longue en velours de soie, fendue sur la jambe et drapée à la taille. Le col et les manchettes sont brodés de cristaux, dans un esprit joaillier qui évoque les salons d'autrefois.",
    sizes: ['34', '36', '38', '40', '42'],
    defaultSize: '38',
    image: '/images/product-robe-nocturne.webp',
    details: [
      { label: 'Matière', value: '82 % soie, 18 % viscose — broderie cristaux tissés main' },
      { label: 'Coupe', value: 'Col montant, manches longues, drapé latéral, fente haute' },
      { label: 'Savoir-faire', value: 'Broderie réalisée main, 32 heures par pièce' },
      { label: 'Entretien', value: 'Nettoyage à sec spécialiste uniquement' },
    ],
  },
  {
    id: 'pantalon-architecte',
    ref: 'N° 07 — 06',
    name: 'Le Pantalon Architecte',
    category: 'Tailleur',
    price: 780,
    material: 'Coton & laine ivoire',
    colorName: 'Ivoire',
    colorHex: '#e6ddcd',
    description:
      "Taille haute, plis marqués et jambe ample : le Pantalon Architecte dessine une ligne longue et fluide. Son drap de coton et laine ivoire capte la lumière avec une élégance discrète.",
    sizes: ['34', '36', '38', '40', '42'],
    defaultSize: '38',
    image: '/images/product-pantalon.webp',
    details: [
      { label: 'Matière', value: '58 % coton, 42 % laine vierge — drap de laine' },
      { label: 'Coupe', value: 'Taille haute, plis marqués, jambe large, ourlet cassant' },
      { label: 'Savoir-faire', value: 'Coupé et monté dans notre atelier parisien' },
      { label: 'Entretien', value: 'Nettoyage à sec recommandé' },
    ],
  },
];

export const formatEuro = (value: number) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  })
    .format(value)
    .replace(/[\u202F\u00A0]/g, ' ');

export const getProduct = (id: string | null) => PRODUCTS.find((p) => p.id === id) ?? null;
