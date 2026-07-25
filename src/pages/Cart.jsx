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
      if (result.valid) {
        setDiscount(result.discount)
        setAppliedCoupon(result)
        success('Coupon applied', `${result.code} — $${result.discount.toFixed(2)} discount`)
      }
    } catch (err) {
      setCouponError(err.message || 'Invalid coupon code')
    }
  }

  const removeCoupon = () => { setDiscount(0); setAppliedCoupon(null); setCouponCode('') }

  const handleCheckout = async () => {
    if (!user) { toastError('Sign in required', 'Please sign in to checkout'); return }
    setLoading(true)
    try {
      const storeId = cart[0]?.store_id
      if (!storeId) { toastError('Error', 'No store associated with cart items'); setLoading(false); return }
      await publicAPI.createOrder({
        store_id: storeId,
        email: customerEmail || user.email,
        name: customerName,
        phone: customerPhone,
        items: cart.map(item => ({
          product_id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image_url: item.image_url,
        })),
        coupon_code: appliedCoupon?.code,
        shipping_address: shippingAddress,
      })
      clearCart()
      success('Order placed!', 'Your order has been confirmed.')
      setShowCheckout(false)
    } catch (err) {
      toastError('Checkout failed', err.message)
    }
    setLoading(false)
  }

  const total = cartTotal - discount + (cartTotal - discount > 50 ? 0 : 9.99)

  if (cart.length === 0) {
    return (
      <PageTransition>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 200, damping: 15 }}>
            <div className="w-24 h-24 bg-slate-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="w-12 h-12 text-slate-300" />
            </div>
          </motion.div>
          <motion.h2 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-3xl font-black text-slate-900 mb-2">Your cart is empty</motion.h2>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="text-slate-500 mb-8">Add some products to get started</motion.p>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
            <Link to="/products" className="inline-flex items-center gap-2 bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-slate-800 transition-colors">
              <ArrowLeft className="w-5 h-5" /> Browse Products
            </Link>
          </motion.div>
        </div>
      </PageTransition>
    )
  }

  return (
    <PageTransition>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <FadeInView><h1 className="text-3xl font-black text-slate-900 mb-8">Shopping Cart</h1></FadeInView>
        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <StaggerContainer className="space-y-3">
              {cart.map(item => (
                <StaggerItem key={item.id}>
                  <motion.div layout className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 flex gap-4 hover:shadow-lg hover:border-slate-200 transition-all">
                    <Link to={`/product/${item.id}`} className="w-20 h-20 sm:w-24 sm:h-24 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0">
                      {item.image_url ? <img src={item.image_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><ShoppingBag className="w-6 h-6 text-slate-300" /></div>}
                    </Link>
                    <div className="flex-1 min-w-0">
                      <Link to={`/product/${item.id}`} className="font-bold text-slate-900 truncate hover:text-indigo-600">{item.name}</Link>
                      <p className="text-sm text-slate-500 mt-0.5">${item.price?.toFixed(2)} each</p>
                      <div className="flex items-center justify-between mt-3">
                        <div className="flex items-center bg-slate-100 rounded-xl">
                          <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateQuantity(item.id, item.quantity - 1)} className="p-2 hover:bg-slate-200 rounded-l-xl transition-colors"><Minus className="w-3.5 h-3.5 text-slate-600" /></motion.button>
                          <span className="w-10 text-center text-sm font-bold">{item.quantity}</span>
                          <motion.button whileTap={{ scale: 0.85 }} onClick={() => updateQuantity(item.id, item.quantity + 1)} className="p-2 hover:bg-slate-200 rounded-r-xl transition-colors"><Plus className="w-3.5 h-3.5 text-slate-600" /></motion.button>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="font-bold text-slate-900">${(item.price * item.quantity).toFixed(2)}</span>
                          <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={() => { removeFromCart(item.id); success('Removed', `${item.name} removed from cart`) }} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                            <Trash2 className="w-4 h-4" />
                          </motion.button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                </StaggerItem>
              ))}
            </StaggerContainer>
          </div>

          <div className="lg:col-span-1">
            <FadeInView delay={0.2}>
              <div className="bg-white rounded-3xl border border-slate-100 p-6 sticky top-24 shadow-lg shadow-slate-100/50">
                <h2 className="text-lg font-black text-slate-900 mb-4">Order Summary</h2>

                <div className="mb-4">
                  {appliedCoupon ? (
                    <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="flex items-center justify-between bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2.5">
                      <span className="flex items-center gap-2 text-sm text-emerald-700"><Tag className="w-4 h-4" /> <span className="font-bold">{appliedCoupon.code}</span> (-${discount.toFixed(2)})</span>
                      <button onClick={removeCoupon} className="text-emerald-500 hover:text-emerald-700"><X className="w-4 h-4" /></button>
                    </motion.div>
                  ) : (
                    <div className="flex gap-2">
                      <input value={couponCode} onChange={e => setCouponCode(e.target.value)} placeholder="Coupon code" className="flex-1 px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                      <motion.button whileTap={{ scale: 0.95 }} onClick={applyCoupon} className="px-4 py-2.5 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-indigo-600 transition-colors">Apply</motion.button>
                    </div>
                  )}
                  {couponError && <p className="text-xs text-red-500 mt-1">{couponError}</p>}
                </div>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between text-sm"><span className="text-slate-500">Subtotal ({cart.reduce((s, i) => s + i.quantity, 0)} items)</span><span className="font-bold">${cartTotal.toFixed(2)}</span></div>
                  {discount > 0 && <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="flex justify-between text-sm text-emerald-600"><span>Discount</span><span className="font-bold">-${discount.toFixed(2)}</span></motion.div>}
                  <div className="flex justify-between text-sm"><span className="text-slate-500">Shipping</span><span className="font-bold text-emerald-600">{(cartTotal - discount) > 50 ? 'Free' : '$9.99'}</span></div>
                  <div className="border-t border-slate-100 pt-3 flex justify-between"><span className="font-black text-slate-900">Total</span><span className="font-black text-xl text-slate-900">${total.toFixed(2)}</span></div>
                </div>

                {showCheckout ? (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="space-y-3">
                    <input value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Full name" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                    <input value={customerEmail} onChange={e => setCustomerEmail(e.target.value)} placeholder="Email" type="email" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                    <input value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="Phone" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                    <input value={shippingAddress.street} onChange={e => setShippingAddress({...shippingAddress, street: e.target.value})} placeholder="Street address" className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                    <div className="grid grid-cols-3 gap-2">
                      <input value={shippingAddress.city} onChange={e => setShippingAddress({...shippingAddress, city: e.target.value})} placeholder="City" className="px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                      <input value={shippingAddress.state} onChange={e => setShippingAddress({...shippingAddress, state: e.target.value})} placeholder="State" className="px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                      <input value={shippingAddress.zip} onChange={e => setShippingAddress({...shippingAddress, zip: e.target.value})} placeholder="ZIP" className="px-3 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" />
                    </div>
                    <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleCheckout} disabled={loading} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-2xl font-bold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25">
                      {loading ? 'Processing...' : <>Place Order — ${total.toFixed(2)} <ArrowRight className="w-5 h-5" /></>}
                    </motion.button>
                    <button onClick={() => setShowCheckout(false)} className="w-full text-sm text-slate-500 hover:text-slate-700 py-2">Cancel</button>
                  </motion.div>
                ) : (
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={() => user ? setShowCheckout(true) : toastError('Sign in required', 'Please sign in to checkout')} className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-2xl font-bold hover:from-indigo-700 hover:to-purple-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25">
                    Checkout <ArrowRight className="w-5 h-5" />
                  </motion.button>
                )}
                <Link to="/products" className="flex items-center justify-center gap-2 text-sm text-slate-500 hover:text-slate-700 mt-4 transition-colors">
                  <ArrowLeft className="w-4 h-4" /> Continue Shopping
                </Link>
              </div>
            </FadeInView>
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
