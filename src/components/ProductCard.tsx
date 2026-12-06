import { MapPin, ArrowUpRight } from 'lucide-react'
import type { Product } from '../data/products'

export default function ProductCard({ product }: { product: Product }) {
  return (
    <article className="product-card">
      <div className="product-image-wrap">
        <img src={product.image} alt={product.name} />
        <span className="product-tag">{product.tag}</span>
        <button className="save-button" aria-label={`Save ${product.name}`}>♡</button>
      </div>
      <div className="product-content">
        <span className="eyebrow">{product.category}</span>
        <h3>{product.name}</h3>
        <p className="origin"><MapPin size={14} /> {product.origin}, South Sudan</p>
        <div className="product-meta"><span>Available quantity</span><strong>{product.quantity}</strong></div>
        <div className="product-footer"><div><small>Indicative pricing</small><strong>{product.price}</strong></div><a href="#contact" aria-label={`View ${product.name}`}><ArrowUpRight size={19} /></a></div>
      </div>
    </article>
  )
}
