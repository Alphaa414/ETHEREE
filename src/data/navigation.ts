export interface NavLink {
  id: string;
  label: string;
  index: string;
}

export const NAV_LINKS: NavLink[] = [
  { id: 'collection', label: 'Collection', index: '01' },
  { id: 'atelier', label: 'Atelier', index: '02' },
  { id: 'lookbook', label: 'Lookbook', index: '03' },
  { id: 'maison', label: 'La Maison', index: '04' },
];
