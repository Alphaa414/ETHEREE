const ITEMS = [
  'Savoir-faire parisien depuis 1987',
  'Soie & cachemire sourcés en Europe',
  'Chaque pièce numérotée à la main',
  'Livraison signature offerte dès 2 500 €',
  'Retouches offertes à vie',
];

function MarqueeGroup({ hidden = false }: { hidden?: boolean }) {
  return (
    <div className="marquee__group" aria-hidden={hidden || undefined}>
      {ITEMS.map((item) => (
        <span className="marquee__item" key={item}>
          <span className="marquee__text">{item}</span>
          <svg className="marquee__diamond" viewBox="0 0 20 20" aria-hidden="true">
            <path d="M10 1 19 10 10 19 1 10Z" fill="none" stroke="currentColor" strokeWidth="1" />
            <path d="M10 6.5 13.5 10 10 13.5 6.5 10Z" fill="currentColor" />
          </svg>
        </span>
      ))}
    </div>
  );
}

export default function Marquee() {
  return (
    <div className="marquee" role="marquee" aria-label="Les engagements de la Maison ÉTHÉRÉE">
      <div className="marquee__track">
        <MarqueeGroup />
        <MarqueeGroup hidden />
      </div>
    </div>
  );
}
