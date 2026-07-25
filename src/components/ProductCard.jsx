import { useCart } from '../hooks/useCart'
import { Link } from 'react-router-dom'
import { Plus, Check } from 'lucide-react'
import { useState } from 'react'
import { useToast } from './FluxToastStack'

export default function ProductCard({ product }) {
  const { addToCart } = useCart()
  const { success } = useToast()
  const [added, setAdded] = useState(false)

  const handleAdd = (e) => {
    e.preventDefault()
    e.stopPropagation()
    addToCart(product)
    setAdded(true)
    success('Added to cart', `${product.name} has been added to your cart.`)
    setTimeout(() => setAdded(false), 1500)
  }

  return (
    <Link to={`/product/${product.id}`} className="group block">
      <div className="relative bg-[#f5f5f7] rounded-2xl overflow-hidden aspect-square mb-4">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-700 ease-out"
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <span className="text-4xl font-bold text-[#d2d2d7]">{product.name?.[0]}</span>
          </div>
        )}
        {product.compare_price > product.price && (
          <span className="absolute top-3 left-3 bg-[#e30000] text-white text-[10px] font-semibold px-2 py-0.5 rounded-full">
            -{Math.round((1 - product.price / product.compare_price) * 100)}%
          </span>
        )}
      </div>
      <div className="px-0.5">
        {product.category && (
          <p className="text-[11px] font-medium text-[#6e6e73] uppercase tracking-wider mb-1">{product.category}</p>
        )}
        <h3 className="text-sm font-semibold text-[#1d1d1f] leading-snug line-clamp-2 group-hover:text-[#0071e3] transition-colors">
          {product.name}
        </h3>
        <p className="text-xs text-[#6e6e73] mt-1 line-clamp-1">{product.description}</p>
        <div className="flex items-center justify-between mt-2">
          <p className="text-sm font-semibold text-[#1d1d1f]">${product.price?.toFixed(2)}</p>
          <button
            onClick={handleAdd}
            className={`inline-flex items-center justify-center w-7 h-7 rounded-full transition-all duration-300 ${
              added
                ? 'bg-[#34c759] text-white'
                : 'bg-[#0071e3]/10 text-[#0071e3] group-hover:bg-[#0071e3] group-hover:text-white'
            }`}
          >
            {added ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </Link>
  )
}
