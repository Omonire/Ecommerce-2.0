import { useCart } from '../hooks/useCart'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Plus, Check, Heart } from 'lucide-react'
import { useState } from 'react'
import StarRating from './StarRating'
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
    <Link to={`/product/${product.id}`}>
      <motion.div
        whileHover={{ y: -6 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="group bg-white rounded-2xl overflow-hidden border border-slate-100 hover:border-slate-200 shadow-sm hover:shadow-2xl hover:shadow-slate-200/50 transition-shadow duration-300"
      >
        <div className="relative aspect-square bg-gradient-to-br from-slate-50 to-slate-100 overflow-hidden">
          {product.image_url ? (
            <motion.img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-cover"
              whileHover={{ scale: 1.08 }}
              transition={{ duration: 0.5, ease: 'easeOut' }}
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <div className="w-16 h-16 rounded-2xl bg-slate-200 flex items-center justify-center">
                <span className="text-2xl font-bold text-slate-400">{product.name?.[0]}</span>
              </div>
            </div>
          )}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className="absolute top-3 right-3"
          >
            <span className="bg-white/90 backdrop-blur-sm text-slate-700 text-xs font-bold px-3 py-1.5 rounded-full shadow-lg">
              ${product.price?.toFixed(2)}
            </span>
          </motion.div>
          {product.compare_price > product.price && (
            <div className="absolute top-3 left-3">
              <motion.span
                initial={{ x: -20, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-r from-red-500 to-pink-500 text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-lg"
              >
                -{Math.round((1 - product.price / product.compare_price) * 100)}%
              </motion.span>
            </div>
          )}
          {/* Hover overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        </div>
        <div className="p-5">
          {product.category && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-[10px] font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-full uppercase tracking-wider"
            >
              {product.category}
            </motion.span>
          )}
          <h3 className="font-bold text-slate-900 leading-snug line-clamp-2 group-hover:text-indigo-600 transition-colors mt-2">
            {product.name}
          </h3>
          <p className="text-sm text-slate-500 line-clamp-1 mt-1">{product.description}</p>
          <div className="flex items-center gap-2 mt-2">
            {product.rating_avg > 0 && <StarRating rating={product.rating_avg} size="xs" />}
            {product.rating_count > 0 && <span className="text-xs text-slate-400">({product.rating_count})</span>}
          </div>
          <div className="flex items-center justify-between mt-3">
            {product.seller_name && <span className="text-xs text-slate-400 font-medium truncate mr-2">by {product.seller_name}</span>}
            <motion.button
              onClick={handleAdd}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.9 }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-bold transition-all duration-200 flex-shrink-0 ${
                added ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white hover:bg-indigo-600'
              }`}
            >
              {added ? <><Check className="w-4 h-4" /> Added</> : <><Plus className="w-4 h-4" /> Add</>}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </Link>
  )
}
