import { ShieldCheck } from "lucide-react";

/**
 * Presentation only. Render this card only with real, approved public product data.
 * No purchase or details action is implied by the current webshop.
 */
export type PublishedProductAd = {
  id: string;
  title: string;
  companyName: string;
  category: string;
  description?: string;
  imageUrl?: string;
  priceLabel?: string;
};

export function ProductAdCard({ product }: { product: PublishedProductAd }) {
  return (
    <article className="ws-product-ad" data-testid={`card-product-ad-${product.id}`}>
      <div className="ws-product-ad__visual">
        {product.imageUrl ? (
          <img src={product.imageUrl} alt={product.title} loading="lazy" />
        ) : (
          <div className="ws-product-ad__drawing" aria-hidden="true">
            <span className="ws-product-ad__drawing-ring" />
            <span className="ws-product-ad__drawing-core" />
          </div>
        )}
        <span className="ws-product-ad__corner">Szakmester.hu / Online piac és bérlés</span>
      </div>
      <div className="ws-product-ad__body">
        <div className="ws-product-ad__topline">
          <span>Termékhirdetés</span>
          <ShieldCheck size={20} strokeWidth={1.7} aria-hidden="true" />
        </div>
        <div className="ws-product-ad__middle">
          <span className="ws-product-ad__kicker">{product.category}</span>
          <h3 className="ws-product-ad__title">{product.title}</h3>
          {product.description && <p className="ws-product-ad__description">{product.description}</p>}
        </div>
        <div className="ws-product-ad__footer">
          <div><span className="ws-product-ad__footer-label">Hirdető cég</span><strong>{product.companyName}</strong></div>
          {product.priceLabel && <div><span className="ws-product-ad__footer-label">Ár</span><strong>{product.priceLabel}</strong></div>}
        </div>
      </div>
    </article>
  );
}

/** Structural layout specimen; deliberately contains no product or company data. */
export function ProductAdPreview() {
  return (
    <div className="ws-product-ad ws-product-ad--preview" aria-label="Termékhirdetés vizuális elrendezési előnézete; nem elérhető termék" data-testid="preview-product-ad">
      <div className="ws-product-ad__visual" aria-hidden="true">
        <div className="ws-product-ad__drawing">
          <span className="ws-product-ad__drawing-ring" />
          <span className="ws-product-ad__drawing-core" />
        </div>
        <span className="ws-product-ad__corner">Szakmester.hu / Online piac és bérlés</span>
        <span className="ws-product-ad__visual-caption">Képterület / grafikai jelölés</span>
        <span className="ws-product-ad__preview-stamp">Látványterv<br />nem elérhető termék</span>
      </div>
      <div className="ws-product-ad__body">
        <div className="ws-product-ad__topline">
          <span>Termékhirdetés / elrendezési terv</span>
          <span>Forma / előnézet</span>
        </div>
        <div className="ws-product-ad__middle">
          <span className="ws-product-ad__kicker">Kategória helye</span>
          <h3 className="ws-product-ad__title">Itt kap helyet a termék.</h3>
          <p className="ws-product-ad__description">Ez csak a későbbi hirdetések megjelenését mutatja. Valós termékadatot nem tartalmaz.</p>
        </div>
        <div className="ws-product-ad__footer">
          <div><span className="ws-product-ad__footer-label">Hirdető cég</span><strong>Cég neve helye</strong></div>
          <span className="ws-product-ad__footer-mark" aria-hidden="true">SM.</span>
        </div>
      </div>
    </div>
  );
}