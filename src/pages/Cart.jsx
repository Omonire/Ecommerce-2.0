import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { useToast } from '../components/FluxToastStack'
import { publicAPI } from '../lib/api'
import { Trash2, Minus, Plus, ShoppingBag, ArrowLeft, ArrowRight, Tag, X } from 'lucide-react'
import { PageTransition, FadeInView, StaggerContainer, StaggerItem } from '../components/Animations'

export default function Cart() {
  const { cart, removeFromCart, updateQuantity, cartTotal, clearCart } = useCart()
  const { user } = useAuth()
  const { success, error: toastError } = useToast()
  const [loading, setLoading] = useState(false)
  const [couponCode, setCouponCode] = useState('')
  const [couponError, setCouponError] = useState('')
  const [discount, setDiscount] = useState(0)
  const [appliedCoupon, setAppliedCoupon] = useState(null)
  const [shippingAddress, setShippingAddress] = useState({ street: '', city: '', state: '', zip: '' })
  const [showCheckout, setShowCheckout] = useState(false)
  const [customerEmail, setCustomerEmail] = useState('')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')

  const applyCoupon = async () => {
    if (!couponCode.trim()) return
    setCouponError('')
    try {
      const storeSlug = cart[0]?.store_slug || cart[0]?.store_id || ''
      const result = await publicAPI.validateCoupon(storeSlug, couponCode, cartTotal)
      if (result.valid) { setDiscount(result.discount); setAppliedCoupon(result); success('Coupon applied', `${result.code} — $${result.discount.toFixed(2)} discount`) }
    } catch (err) { setCouponError(err.message || 'Invalid coupon code') }
  }

  const removeCoupon = () => { setDiscount(0); setAppliedCoupon(null); setCouponCode('') }

  const handleCheckout = async () => {
    if (!user) { toastError('Sign in required', 'Please sign in to checkout'); return }
    setLoading(true)
    try {
      const storeId = cart[0]?.store_id
      if (!storeId) { toastError('Error', 'No store associated with cart items'); setLoading(false); return }
      await publicAPI.createOrder({ store_id: storeId, email: customerEmail || user.email, name: customerName, phone: customerPhone, items: cart.map(item => ({ product_id: item.id, name: item.name, price: item.price, quantity: item.quantity, image_url: item.image_url })), coupon_code: appliedCoupon?.code, shipping_address: shippingAddress })
      clearCart(); success('Order placed!', 'Your order has been confirmed.'); setShowCheckout(false)
    } catch (err) { toastError('Checkout failed', err.message) }
    setLoading(false)
  }

  const total = cartTotal - discount + (cartTotal - discount > 50 ? 0 : 9.99)

  if (cart.length === 0) {
    return (
      <PageTransition>
        <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16 sm:py-24 text-center">
          <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.5, ease: [0.28, 0.11, 0.32, 1] }}>
            <ShoppingBag className="w-14 h-14 text-[#d2d2d7] mx-auto mb-4" strokeWidth={1} />
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-[28px] font-bold text-[#1d1d1f] mb-1 tracking-[-0.02em]">Your cart is empty</motion.h2>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-sm text-[#6e6e73] mb-6">Add some products to get started</motion.p>
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}>
            <Link to="/products" className="inline-flex items-center gap-2 bg-[#0071e3] text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#0077ED] transition-colors">
              <ArrowLeft className="w-4 h-4" /> Browse Products
            </Link>
          </motion.div>
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="max-w-[960px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <FadeInView><h1 className="text-[32px] sm:text-[40px] font-bold text-[#1d1d1f] tracking-[-0.03em] mb-8">Shopping Cart</h1></FadeInView>
        <div className="grid lg:grid-cols-[1fr_340px] gap-8">
          <div>
            <StaggerContainer className="space-y-2">
              {cart.map(item => (
                <StaggerItem key={item.id}>
                  <div className="bg-[#f5f5f7] rounded-2xl p-4 flex gap-4 items-center">
                    <Link to={`/product/${item.id}`} className="w-18 h-18 bg-white rounded-xl overflow-hidden flex-shrink-0 w-[72px] h-[72px]">
                      {item.image_url ? <img src={item.image_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><ShoppingBag className="w-5 h-5 text-[#d2d2d7]" strokeWidth={1.5} /></div>}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link to={`/product/${item.id}`} className="text-sm font-semibold text-[#1d1d1f] truncate block hover:text-[#0071e3] transition-colors">{item.name}</Link>
                      <p className="text-xs text-[#6e6e73] mt-0.5">${item.price?.toFixed(2)} each</p>
                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center bg-white rounded-lg">
                          <button onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-1.5 hover:bg-[#f5f5f7] rounded-l-lg transition-colors"><Minus className="w-3 h-3 text-[#6e6e73]" /></button>
                          <span className="w-8 text-center text-xs font-semibold">{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-1.5 hover:bg-[#f5f5f7] rounded-r-lg transition-colors"><Plus className="w-3 h-3 text-[#6e6e73]" /></button>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-semibold text-[#1d1d1f]">${(item.price * item.quantity).toFixed(2)}</span>
                          <button onClick={() => { removeFromCart(item.id); success('Removed', `${item.name} removed from cart`) }} className="text-[#86868b] hover:text-[#e30000] transition-colors">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>

          <div className="lg:col-span-1">
            <FadeInView delay={0.2}>
              <div className="bg-[#f5f5f7] rounded-2xl p-6 sticky top-20">
                <h2 className="text-base font-semibold text-[#1d1d1f] mb-4">Order Summary</h2>

                <div className="mb-4">
                  {appliedCoupon ? (
                    <div className="flex items-center justify-between bg-[#34c759]/10 rounded-xl px-3 py-2">
                      <span className="flex items-center gap-1.5 text-xs text-[#34c759]"><Tag className="w-3.5 h-3.5" /> <span className="font-semibold">{appliedCoupon.code}</span> (-${discount.toFixed(2)})</span>
                      <button onClick={removeCoupon} className="text-[#34c759]/60 hover:text-[#34c759]"><X className="w-3.5 h-3.5" /></button>
                    </div>
                  ) : (
                    <div className="flex gap-2">
                      <input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Coupon code" className="flex-1 px-3 py-2 bg-white border border-[#d2d2d7]/60 rounded-xl text-xs focus:ring-2 focus:ring-[#0071e3] outline-none" />
                      <button onClick={applyCoupon} className="px-3.5 py-2 bg-[#1d1d1f] text-white rounded-xl text-xs font-medium hover:bg-[#1d1d1f]/80 transition-colors">Apply</button>
                    </div>
                  )}
                  {couponError && <p className="text-[11px] text-[#e30000] mt-1">{couponError}</p>}
                </div>

                <div className="space-y-2 mb-5">
                  <div className="flex justify-between text-xs"><span className="text-[#6e6e73]">Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span><span className="font-semibold">${cartTotal.toFixed(2)}</span></div>
                  {discount > 0 && <div className="flex justify-between text-xs text-[#34c759]"><span>Discount</span><span className="font-semibold">-${discount.toFixed(2)}</span></div>}
                  <div className="flex justify-between text-xs"><span className="text-[#6e6e73]">Shipping</span><span className="font-semibold text-[#34c759]">{(cartTotal - discount) > 50 ? 'Free' : '$9.99'}</span></div>
                  <div className="border-t border-[#d2d2d7]/40 pt-3 flex justify-between"><span className="font-semibold text-[#1d1d1f]">Total</span><span className="font-bold text-lg text-[#1d1d1f]">${total.toFixed(2)}</span></div>
                </div>

                {showCheckout ? (
                  <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-2.5">
                    <input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Full name" className="w-full px-3.5 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-xs focus:ring-2 focus:ring-[#0071e3] outline-none" />
                    <input value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} placeholder="Email" type="email" className="w-full px-3.5 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-xs focus:ring-2 focus:ring-[#0071e3] outline-none" />
                    <input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="Phone" className="w-full px-3.5 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-xs focus:ring-2 focus:ring-[#0071e3] outline-none" />
                    <input value={shippingAddress.street} onChange={e => setShippingAddress({...shippingAddress, street: e.target.value})} placeholder="Street address" className="w-full px-3.5 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-xs focus:ring-2 focus:ring-[#0071e3] outline-none" />
                    <div className="grid grid-cols-3 gap-2">
                      <input value={shippingAddress.city} onChange={e => setShippingAddress({...shippingAddress, city: e.target.value})} placeholder="City" className="px-3 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-xs focus:ring-2 focus:ring-[#0071e3] outline-none" />
                      <input value={shippingAddress.state} onChange={e => setShippingAddress({...shippingAddress, state: e.target.value})} placeholder="State" className="px-3 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-xs focus:ring-2 focus:ring-[#0071e3] outline-none" />
                      <input value={shippingAddress.zip} onChange={e => setShippingAddress({...shippingAddress, zip: e.target.value})} placeholder="ZIP" className="px-3 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-xs focus:ring-2 focus:ring-[#0071e3] outline-none" />
                    </div>
                    <button onClick={handleCheckout} disabled={loading} className="w-full bg-[#0071e3] text-white py-3 rounded-xl text-sm font-medium hover:bg-[#0077ED] disabled:opacity-40 transition-all flex items-center justify-center gap-2">
                      {loading ? 'Processing...' : <>Place Order — ${total.toFixed(2)} <ArrowRight className="w-4 h-4" /></>}
                    </button>
                    <button onClick={() => setShowCheckout(false)} className="w-full text-xs text-[#6e6e73] hover:text-[#1d1d1f] py-2 transition-colors">Cancel</button>
                  </motion.div>
                ) : (
                  <button onClick={() => user ? setShowCheckout(true) : toastError('Sign in required', 'Please sign in to checkout')} className="w-full bg-[#0071e3] text-white py-3 rounded-xl text-sm font-medium hover:bg-[#0077ED] transition-all flex items-center justify-center gap-2">
                    Checkout <ArrowRight className="w-4 h-4" />
                  </button>
                )}
                <Link to="/products" className="flex items-center justify-center gap-1.5 text-xs text-[#0071e3] hover:underline mt-3 font-medium">
                  <ArrowLeft className="w-3.5 h-3.5" /> Continue Shopping
                </Link>
              </div>
            </FadeInView>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
