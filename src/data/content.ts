export interface LookbookEntry {
  id: string;
  image: string;
  title: string;
  caption: string;
  place: string;
  alt: string;
}

export const LOOKBOOK: LookbookEntry[] = [
  {
    id: 'heure-bleue',
    image: '/images/lookbook-balcony.webp',
    title: "L'Heure bleue",
    caption: "Le tailleur ivoire et sa rose de tulle, portes-fenêtres ouvertes sur Paris.",
    place: 'Paris 7e — Trocadéro',
    alt: 'Femme en tailleur ivoire tenant une grande fleur de tulle blanc devant la tour Eiffel',
  },
  {
    id: 'audace',
    image: '/images/lookbook-audace.webp',
    title: "L'Audace",
    caption: "Le smoking de laine noire, appuyé sur le balcon d'un immeuble haussmannien.",
    place: 'Paris 3e — Le Marais',
    alt: 'Femme en tailleur sombre sur un balcon parisien en fer forgé',
  },
  {
    id: 'theatre-nuit',
    image: '/images/lookbook-palais.webp',
    title: 'Le Théâtre de la nuit',
    caption: "Escalier d'honneur et lustres de cristal : le décor de notre Collection N° 07.",
    place: 'Opéra — Paris 9e',
    alt: "Grand escalier de palais avec lustre de cristal et verrière",
  },
  {
    id: 'geste',
    image: '/images/lookbook-detail.webp',
    title: 'Le Geste',
    caption: "Gant de chevreau noir et perle de culture, l'accessoire comme signature.",
    place: 'Studio — Paris 3e',
    alt: 'Main gantée de noir portant une bague en perle blanche',
  },
];

export interface Review {
  id: string;
  quote: string;
  name: string;
  city: string;
  piece: string;
  initials: string;
}

export const REVIEWS: Review[] = [
  {
    id: 'camille',
    quote:
      "Un manteau d'une tenue remarquable. La laine est dense, la coupe impeccable — on sent le travail de l'atelier dès qu'on l'enfile.",
    name: 'Camille D.',
    city: 'Paris, France',
    piece: 'Le Manteau Nocturne',
    initials: 'CD',
  },
  {
    id: 'ines',
    quote:
      "J'ai dessiné ma robe dans l'atelier 3D, puis tout a été confirmé avec une Première. Le résultat dépassait ce que j'imaginais pour le gala.",
    name: 'Inès M.',
    city: 'Genève, Suisse',
    piece: 'Robe sur mesure — N° 07',
    initials: 'IM',
  },
  {
    id: 'sofia',
    quote:
      "Le cachemire est d'une douceur rare et le rouge grenat est encore plus profond en vrai. Emballage, conseil, livraison : tout est irréprochable.",
    name: 'Sofia L.',
    city: 'Milan, Italie',
    piece: 'Le Cachemire Rouge',
    initials: 'SL',
  },
];

export interface Stat {
  value: number;
  suffix?: string;
  label: string;
}

export const STATS: Stat[] = [
  { value: 38, label: "années de savoir-faire" },
  { value: 12, label: "artisans d'art à Paris" },
  { value: 100, suffix: '%', label: 'confectionné à la main' },
  { value: 40, label: 'pays où la Maison est portée' },
];

export const SERVICE_PILLARS = [
  {
    id: 'atelier',
    title: 'Fait main à Paris',
    text: 'Chaque pièce est coupée, montée et finie dans notre atelier du Marais.',
  },
  {
    id: 'delivery',
    title: 'Livraison signature',
    text: 'Emballage écrin, remise en main propre ou livraison offerte dès 2 500 €.',
  },
  {
    id: 'alterations',
    title: 'Retouches offertes',
    text: "Essayage privé et retouches à vie sur toutes les pièces d'exception.",
  },
];

export const FOOTER_LINKS = {
  maison: [
    { label: 'La Collection', target: 'collection' },
    { label: "L'Atelier 3D", target: 'atelier' },
    { label: 'Le Lookbook', target: 'lookbook' },
    { label: 'La Maison', target: 'maison' },
  ],
  services: [
    { label: 'Prendre rendez-vous', href: 'mailto:conciergerie@etheree.fr' },
    { label: 'Livraison & retours', href: '#collection' },
    { label: 'Guide des tailles', href: '#collection' },
    { label: 'Entretien des pièces', href: '#maison' },
  ],
};
