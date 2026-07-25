import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { products as productsAPI, reviews as reviewsAPI } from '../lib/api'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import StarRating from '../components/StarRating'
import { ShoppingCart, ChevronLeft, ChevronRight, X, ArrowLeft } from 'lucide-react'

export default function ProductDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => { fetchProduct(); fetchReviews() }, [id])

  const fetchProduct = async () => {
    try { const data = await productsAPI.get(id); setProduct(data) } catch { setProduct(null) }
    setLoading(false)
  }

  const fetchReviews = async () => {
    try { const data = await reviewsAPI.list(id); setReviews(Array.isArray(data) ? data : []) } catch { setReviews([]) }
  }

  const handleAddToCart = () => { addToCart(product, quantity); setAdded(true); setTimeout(() => setAdded(false), 1500) }

  const submitReview = async (e) => {
    e.preventDefault()
    if (!user) return
    setSubmitting(true)
    try {
      await reviewsAPI.create(id, { email: user.email || '', name: user.email || 'Anonymous', rating: reviewRating, title: reviewTitle, comment: reviewComment })
      setReviewTitle(''); setReviewComment(''); setReviewRating(5); fetchProduct(); fetchReviews()
    } catch {}
    setSubmitting(false)
  }

  const images = product?.images?.length ? product.images : product?.image_url ? [product.image_url] : []

  if (loading) return <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 text-center text-[#86868b] text-sm">Loading...</div>
  if (!product) return <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 text-center text-[#86868b] text-sm">Product not found</div>

  return (
    <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-8">
      <Link to="/products" className="inline-flex items-center gap-1.5 text-xs text-[#0071e3] hover:underline mb-6 font-medium">
        <ArrowLeft className="w-3.5 h-3.5" /> Back to products
      </Link>

      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16">
        <div>
          <div className="aspect-square bg-[#f5f5f7] rounded-2xl overflow-hidden cursor-zoom-in relative group" onClick={() => images.length > 1 && setGalleryOpen(true)}>
            {images.length > 0 ? (
              <img src={images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-[48px] font-bold text-[#d2d2d7]">{product.name?.[0]}</div>
            )}
            {images.length > 1 && (
              <>
                <button onClick={(e) => { e.stopPropagation(); setActiveImage(Math.max(0, activeImage - 1)) }} className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"><ChevronLeft className="w-4 h-4" /></button>
                <button onClick={(e) => { e.stopPropagation(); setActiveImage(Math.min(images.length - 1, activeImage + 1)) }} className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/80 backdrop-blur-sm p-2 rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-sm"><ChevronRight className="w-4 h-4" /></button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 mt-3">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)} className={`w-16 h-16 rounded-lg overflow-hidden border-2 transition-all ${activeImage === i ? 'border-[#0071e3]' : 'border-transparent hover:border-[#d2d2d7]'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="lg:pt-4">
          {product.category && <p className="text-[11px] font-medium text-[#6e6e73] uppercase tracking-wider mb-2">{product.category}</p>}
          <h1 className="text-[28px] sm:text-[36px] font-bold text-[#1d1d1f] tracking-[-0.02em] leading-tight">{product.name}</h1>
          <div className="mt-2"><StarRating rating={product.rating_avg} count={product.rating_count} size="md" /></div>
          <p className="text-[28px] font-bold text-[#1d1d1f] mt-5 tracking-[-0.02em]">${product.price?.toFixed(2)}</p>
          {product.compare_price > product.price && (
            <p className="text-sm text-[#86868b] line-through mt-0.5">${product.compare_price?.toFixed(2)}</p>
          )}
          <p className="text-sm text-[#6e6e73] mt-4 leading-relaxed">{product.description}</p>

          <div className="mt-4">
            {product.stock > 0 ? (
              <span className="text-xs text-[#34c759] font-medium">In stock ({product.stock} available)</span>
            ) : (
              <span className="text-xs text-[#e30000] font-medium">Out of stock</span>
            )}
          </div>

          <div className="flex items-center gap-3 mt-6">
            <div className="flex items-center bg-[#f5f5f7] rounded-xl">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-3.5 py-2.5 hover:bg-[#e8e8ed] rounded-l-xl transition-colors text-sm font-medium">-</button>
              <span className="w-10 text-center text-sm font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="px-3.5 py-2.5 hover:bg-[#e8e8ed] rounded-r-xl transition-colors text-sm font-medium">+</button>
            </div>
            <button onClick={handleAddToCart} disabled={product.stock <= 0} className={`flex-1 py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all ${added ? 'bg-[#34c759] text-white' : 'bg-[#0071e3] text-white hover:bg-[#0077ED]'} disabled:opacity-40`}>
              <ShoppingCart className="w-4 h-4" /> {added ? 'Added!' : 'Add to Cart'}
            </button>
          </div>

          <div className="flex gap-6 mt-8 pt-6 border-t border-[#d2d2d7]/40">
            <div className="flex items-center gap-1.5 text-xs text-[#6e6e73]">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M8.25 18.75a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 0 1-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m3 0H21a.75.75 0 0 0 .75-.75V11.25a3 3 0 0 0-3-3h-1.5l-1.72-4.575A1.5 1.5 0 0 0 15.15 2.25H8.85a1.5 1.5 0 0 0-1.43 1.05L5.7 7.875H3.75a3 3 0 0 0-3 3v5.625c0 .621.504 1.125 1.125 1.125h1.5" /></svg>
              Free shipping over $50
            </div>
            <div className="flex items-center gap-1.5 text-xs text-[#6e6e73]">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z" /></svg>
              Secure checkout
            </div>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16 border-t border-[#d2d2d7]/40 pt-10">
        <h2 className="text-[24px] font-bold text-[#1d1d1f] tracking-[-0.02em] mb-6">Customer Reviews</h2>
        {user ? (
          <form onSubmit={submitReview} className="bg-[#f5f5f7] rounded-2xl p-6 mb-8">
            <h3 className="text-sm font-semibold text-[#1d1d1f] mb-3">Write a Review</h3>
            <StarRating rating={reviewRating} interactive onChange={setReviewRating} size="lg" />
            <input type="text" placeholder="Review title" value={reviewTitle} onChange={e => setReviewTitle(e.target.value)} className="w-full mt-3 px-4 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-sm focus:ring-2 focus:ring-[#0071e3] outline-none" />
            <textarea placeholder="Share your experience..." value={reviewComment} onChange={e => setReviewComment(e.target.value)} rows={3} className="w-full mt-2 px-4 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-sm focus:ring-2 focus:ring-[#0071e3] outline-none resize-none" />
            <button type="submit" disabled={submitting} className="mt-3 bg-[#0071e3] text-white px-5 py-2 rounded-xl text-sm font-medium hover:bg-[#0077ED] disabled:opacity-40 transition-colors">
              {submitting ? 'Posting...' : 'Post Review'}
            </button>
          </form>
        ) : (
          <p className="text-sm text-[#6e6e73] mb-8"><Link to="/auth" className="text-[#0071e3] font-medium hover:underline">Sign in</Link> to write a review</p>
        )}

        {reviews.length === 0 ? (
          <p className="text-sm text-[#86868b] text-center py-12">No reviews yet. Be the first!</p>
        ) : (
          <div className="space-y-3">
            {reviews.map(review => (
              <div key={review.id} className="bg-[#f5f5f7] rounded-2xl p-5">
                <StarRating rating={review.rating} size="xs" />
                {review.title && <h4 className="text-sm font-semibold text-[#1d1d1f] mt-2">{review.title}</h4>}
                <p className="text-sm text-[#6e6e73] mt-1">{review.comment}</p>
                <p className="text-xs text-[#86868b] mt-2">by {review.customer_name || 'Anonymous'} · {new Date(review.created_at).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {galleryOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={() => setGalleryOpen(false)}>
          <button onClick={() => setGalleryOpen(false)} className="absolute top-4 right-4 text-white/60 hover:text-white p-2"><X className="w-6 h-6" /></button>
          <button onClick={(e) => { e.stopPropagation(); setActiveImage(Math.max(0, activeImage - 1)) }} className="absolute left-4 text-white/60 hover:text-white p-3"><ChevronLeft className="w-8 h-8" /></button>
          <img src={images[activeImage]} alt="" className="max-w-[90vw] max-h-[90vh] object-contain" onClick={e => e.stopPropagation()} />
          <button onClick={(e) => { e.stopPropagation(); setActiveImage(Math.min(images.length - 1, activeImage + 1)) }} className="absolute right-4 text-white/60 hover:text-white p-3"><ChevronRight className="w-8 h-8" /></button>
          <div className="absolute bottom-4 text-white/40 text-xs">{activeImage + 1} / {images.length}</div>
        </div>
      )}
    </div>
  )
}
