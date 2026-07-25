import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import StarRating from '../components/StarRating'
import { ShoppingCart, Heart, ChevronLeft, ChevronRight, X, Truck, Shield, ArrowLeft, Send, Trash2 } from 'lucide-react'

export default function ProductDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { addToCart } = useCart()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [wishlist, setWishlist] = useState(false)
  const [galleryOpen, setGalleryOpen] = useState(false)
  const [activeImage, setActiveImage] = useState(0)
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  // Review form
  const [reviewRating, setReviewRating] = useState(5)
  const [reviewTitle, setReviewTitle] = useState('')
  const [reviewComment, setReviewComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    fetchProduct()
    fetchReviews()
  }, [id])

  useEffect(() => {
    if (user) checkWishlist()
  }, [user, id])

  const fetchProduct = async () => {
    const { data } = await supabase.from('products').select('*').eq('id', id).single()
    setProduct(data)
    setLoading(false)
  }

  const fetchReviews = async () => {
    const { data } = await supabase.from('reviews').select('*').eq('product_id', id).order('created_at', { ascending: false })
    setReviews(data || [])
  }

  const checkWishlist = async () => {
    const { data } = await supabase.from('wishlist').select('id').eq('user_id', user.id).eq('product_id', id).single()
    setWishlist(!!data)
  }

  const toggleWishlist = async () => {
    if (!user) return
    if (wishlist) {
      await supabase.from('wishlist').delete().eq('user_id', user.id).eq('product_id', id)
    } else {
      await supabase.from('wishlist').insert({ user_id: user.id, product_id: id })
    }
    setWishlist(!wishlist)
  }

  const handleAddToCart = () => {
    addToCart(product, quantity)
    setAdded(true)
    setTimeout(() => setAdded(false), 1500)
  }

  const submitReview = async (e) => {
    e.preventDefault()
    if (!user) return
    setSubmitting(true)
    await supabase.from('reviews').insert({
      product_id: id,
      user_id: user.id,
      user_name: user.email,
      rating: reviewRating,
      title: reviewTitle,
      comment: reviewComment
    })
    // Update product rating
    const { data: allReviews } = await supabase.from('reviews').select('rating').eq('product_id', id)
    if (allReviews) {
      const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length
      await supabase.from('products').update({ rating_avg: avg, rating_count: allReviews.length }).eq('id', id)
    }
    setReviewTitle('')
    setReviewComment('')
    setReviewRating(5)
    fetchProduct()
    fetchReviews()
    setSubmitting(false)
  }

  const deleteReview = async (reviewId) => {
    await supabase.from('reviews').delete().eq('id', reviewId)
    fetchReviews()
    fetchProduct()
  }

  const images = product?.images?.length ? product.images : product?.image_url ? [product.image_url] : []

  if (loading) return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500">Loading...</div>
  if (!product) return <div className="max-w-7xl mx-auto px-4 py-16 text-center text-slate-500">Product not found</div>

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/products" className="inline-flex items-center gap-2 text-sm text-slate-500 hover:text-slate-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to products
      </Link>

      <div className="grid lg:grid-cols-2 gap-10">
        {/* Image Gallery */}
        <div>
          <div
            className="aspect-square bg-slate-50 rounded-2xl overflow-hidden cursor-zoom-in relative group"
            onClick={() => images.length > 1 && setGalleryOpen(true)}
          >
            {images.length > 0 ? (
              <img src={images[activeImage]} alt={product.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-300 text-6xl font-bold">{product.name?.[0]}</div>
            )}
            {images.length > 1 && (
              <>
                <button onClick={(e) => { e.stopPropagation(); setActiveImage(Math.max(0, activeImage - 1)) }} className="absolute left-3 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button onClick={(e) => { e.stopPropagation(); setActiveImage(Math.min(images.length - 1, activeImage + 1)) }} className="absolute right-3 top-1/2 -translate-y-1/2 bg-white/90 backdrop-blur p-2 rounded-full shadow-lg opacity-0 group-hover:opacity-100 transition-opacity">
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
          {images.length > 1 && (
            <div className="flex gap-2 mt-4">
              {images.map((img, i) => (
                <button key={i} onClick={() => setActiveImage(i)} className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${activeImage === i ? 'border-indigo-500' : 'border-transparent hover:border-slate-200'}`}>
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div>
          {product.category && <span className="text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full">{product.category}</span>}
          <h1 className="text-3xl font-bold text-slate-900 mt-3 mb-2">{product.name}</h1>
          <StarRating rating={product.rating_avg} count={product.rating_count} size="md" />
          <p className="text-3xl font-bold text-slate-900 mt-4">${product.price?.toFixed(2)}</p>
          {product.compare_price > product.price && (
            <p className="text-sm text-slate-400 line-through mt-1">${product.compare_price?.toFixed(2)}</p>
          )}
          <p className="text-slate-600 mt-4 leading-relaxed">{product.description}</p>

          {product.seller_name && (
            <p className="text-sm text-slate-500 mt-4">Sold by <span className="font-semibold text-slate-700">{product.seller_name}</span></p>
          )}

          {/* Stock */}
          <div className="mt-4">
            {product.stock > 0 ? (
              <span className="text-sm text-emerald-600 font-medium">In stock ({product.stock} available)</span>
            ) : (
              <span className="text-sm text-red-500 font-medium">Out of stock</span>
            )}
          </div>

          {/* Quantity & Add to Cart */}
          <div className="flex items-center gap-4 mt-6">
            <div className="flex items-center bg-slate-100 rounded-xl">
              <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="px-4 py-3 hover:bg-slate-200 rounded-l-xl transition-colors font-semibold">-</button>
              <span className="w-12 text-center font-semibold">{quantity}</span>
              <button onClick={() => setQuantity(quantity + 1)} className="px-4 py-3 hover:bg-slate-200 rounded-r-xl transition-colors font-semibold">+</button>
            </div>
            <button
              onClick={handleAddToCart}
              disabled={product.stock <= 0}
              className={`flex-1 py-3.5 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all ${
                added ? 'bg-emerald-500 text-white' : 'bg-slate-900 text-white hover:bg-indigo-600'
              } disabled:opacity-50`}
            >
              <ShoppingCart className="w-5 h-5" />
              {added ? 'Added!' : 'Add to Cart'}
            </button>
            <button onClick={toggleWishlist} className={`p-3.5 rounded-xl border transition-all ${wishlist ? 'bg-red-50 border-red-200 text-red-500' : 'border-slate-200 text-slate-400 hover:text-red-500 hover:border-red-200'}`}>
              <Heart className={`w-5 h-5 ${wishlist ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Trust badges */}
          <div className="flex gap-6 mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Truck className="w-4 h-4" /> Free shipping over $50
            </div>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Shield className="w-4 h-4" /> Secure checkout
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="mt-16 border-t border-slate-100 pt-10">
        <h2 className="text-2xl font-bold text-slate-900 mb-8">Customer Reviews</h2>

        {/* Review Form */}
        {user ? (
          <form onSubmit={submitReview} className="bg-white rounded-2xl border border-slate-100 p-6 mb-8">
            <h3 className="font-semibold text-slate-900 mb-4">Write a Review</h3>
            <StarRating rating={reviewRating} interactive onChange={setReviewRating} size="lg" />
            <input
              type="text"
              placeholder="Review title"
              value={reviewTitle}
              onChange={e => setReviewTitle(e.target.value)}
              className="w-full mt-4 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
            />
            <textarea
              placeholder="Share your experience..."
              value={reviewComment}
              onChange={e => setReviewComment(e.target.value)}
              rows={3}
              className="w-full mt-3 px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
            />
            <button type="submit" disabled={submitting} className="mt-3 bg-slate-900 text-white px-6 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-600 disabled:opacity-50 flex items-center gap-2">
              <Send className="w-4 h-4" /> {submitting ? 'Posting...' : 'Post Review'}
            </button>
          </form>
        ) : (
          <p className="text-slate-500 mb-8"><Link to="/auth" className="text-indigo-600 font-semibold hover:underline">Sign in</Link> to write a review</p>
        )}

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <p className="text-slate-500 text-center py-12">No reviews yet. Be the first!</p>
        ) : (
          <div className="space-y-4">
            {reviews.map(review => (
              <div key={review.id} className="bg-white rounded-xl border border-slate-100 p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <StarRating rating={review.rating} size="xs" />
                    {review.title && <h4 className="font-semibold text-slate-900 mt-2">{review.title}</h4>}
                    <p className="text-sm text-slate-600 mt-1">{review.comment}</p>
                    <p className="text-xs text-slate-400 mt-2">by {review.user_name} · {new Date(review.created_at).toLocaleDateString()}</p>
                  </div>
                  {user?.id === review.user_id && (
                    <button onClick={() => deleteReview(review.id)} className="p-2 text-slate-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox Gallery */}
      {galleryOpen && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center" onClick={() => setGalleryOpen(false)}>
          <button onClick={() => setGalleryOpen(false)} className="absolute top-4 right-4 text-white p-2 hover:bg-white/10 rounded-lg"><X className="w-6 h-6" /></button>
          <button onClick={(e) => { e.stopPropagation(); setActiveImage(Math.max(0, activeImage - 1)) }} className="absolute left-4 text-white p-3 hover:bg-white/10 rounded-full"><ChevronLeft className="w-8 h-8" /></button>
          <img src={images[activeImage]} alt="" className="max-w-[90vw] max-h-[90vh] object-contain rounded-lg" onClick={e => e.stopPropagation()} />
          <button onClick={(e) => { e.stopPropagation(); setActiveImage(Math.min(images.length - 1, activeImage + 1)) }} className="absolute right-4 text-white p-3 hover:bg-white/10 rounded-full"><ChevronRight className="w-8 h-8" /></button>
          <div className="absolute bottom-4 text-white/60 text-sm">{activeImage + 1} / {images.length}</div>
        </div>
      )}
    </div>
  )
}
