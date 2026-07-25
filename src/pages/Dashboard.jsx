import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { Package, Plus, Trash2, Edit, X, Store, ShoppingBag, DollarSign, TrendingUp, Tag, BarChart3, Star } from 'lucide-react'

export default function Dashboard() {
  const { user } = useAuth()
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [coupons, setCoupons] = useState([])
  const [reviews, setReviews] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [showCouponForm, setShowCouponForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', price: '', compare_price: '', image_url: '', category: 'Electronics', stock: '10', images: '' })
  const [couponForm, setCouponForm] = useState({ code: '', description: '', discount_type: 'percentage', discount_value: '', min_order: '0', max_uses: '', expires_at: '' })
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('analytics')

  useEffect(() => {
    if (user) { fetchAll() }
  }, [user])

  const fetchAll = async () => {
    setLoading(true)
    const [p, o, c, r] = await Promise.all([
      supabase.from('products').select('*').eq('seller_id', user.id).order('created_at', { ascending: false }),
      supabase.from('orders').select('*').eq('seller_id', user.id).order('created_at', { ascending: false }),
      supabase.from('coupons').select('*').eq('seller_id', user.id),
      supabase.from('reviews').select('*').in('product_id', (await supabase.from('products').select('id').eq('seller_id', user.id)).data?.map(x => x.id) || ['none'])
    ])
    setProducts(p.data || [])
    setOrders(o.data || [])
    setCoupons(c.data || [])
    setReviews(r.data || [])
    setLoading(false)
  }

  const handleProductSubmit = async (e) => {
    e.preventDefault()
    const productData = {
      name: form.name,
      description: form.description,
      price: parseFloat(form.price),
      compare_price: form.compare_price ? parseFloat(form.compare_price) : null,
      image_url: form.image_url,
      images: form.images ? form.images.split(',').map(s => s.trim()).filter(Boolean) : [],
      category: form.category,
      stock: parseInt(form.stock) || 0,
      seller_id: user.id,
      seller_name: user.email
    }
    if (editing) {
      await supabase.from('products').update(productData).eq('id', editing.id)
    } else {
      await supabase.from('products').insert(productData)
    }
    setForm({ name: '', description: '', price: '', compare_price: '', image_url: '', category: 'Electronics', stock: '10', images: '' })
    setShowForm(false)
    setEditing(null)
    fetchAll()
  }

  const handleEdit = (product) => {
    setForm({
      name: product.name, description: product.description || '', price: product.price,
      compare_price: product.compare_price || '', image_url: product.image_url || '',
      category: product.category || 'Electronics', stock: product.stock || 0,
      images: product.images?.join(', ') || ''
    })
    setEditing(product)
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (!confirm('Delete this product?')) return
    await supabase.from('products').delete().eq('id', id)
    fetchAll()
  }

  const handleCouponSubmit = async (e) => {
    e.preventDefault()
    await supabase.from('coupons').insert({
      code: couponForm.code.toUpperCase(),
      description: couponForm.description,
      discount_type: couponForm.discount_type,
      discount_value: parseFloat(couponForm.discount_value),
      min_order: parseFloat(couponForm.min_order),
      max_uses: couponForm.max_uses ? parseInt(couponForm.max_uses) : null,
      expires_at: couponForm.expires_at || null,
      seller_id: user.id
    })
    setCouponForm({ code: '', description: '', discount_type: 'percentage', discount_value: '', min_order: '0', max_uses: '', expires_at: '' })
    setShowCouponForm(false)
    fetchAll()
  }

  const deleteCoupon = async (id) => {
    await supabase.from('coupons').delete().eq('id', id)
    fetchAll()
  }

  const updateOrderStatus = async (id, status) => {
    await supabase.from('orders').update({ status }).eq('id', id)
    fetchAll()
  }

  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0)
  const avgRating = products.length ? products.reduce((s, p) => s + (p.rating_avg || 0), 0) / products.length : 0
  const totalSold = orders.reduce((sum, o) => sum + (o.items?.reduce((s, i) => s + (i.quantity || 0), 0) || 0), 0)
  const revenueByStatus = { pending: 0, processing: 0, shipped: 0, delivered: 0 }
  orders.forEach(o => { if (revenueByStatus[o.status] !== undefined) revenueByStatus[o.status] += o.total || 0 })

  if (!user) return <div className="text-center py-24"><Store className="w-16 h-16 text-slate-200 mx-auto mb-4" /><h2 className="text-xl font-bold text-slate-900">Sign in required</h2></div>

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Seller Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back, {user.email}</p>
        </div>
        <div className="flex gap-2">
          <button onClick={() => { setShowCouponForm(!showCouponForm); setShowForm(false) }} className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-700 px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-50 transition-colors">
            <Tag className="w-4 h-4" /> Add Coupon
          </button>
          <button onClick={() => { setShowForm(!showForm); setShowCouponForm(false); setEditing(null); setForm({ name: '', description: '', price: '', compare_price: '', image_url: '', category: 'Electronics', stock: '10', images: '' }) }} className="inline-flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-indigo-600 transition-colors">
            <Plus className="w-4 h-4" /> Add Product
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl border border-slate-100 p-1 mb-6 overflow-x-auto">
        {[
          { key: 'analytics', label: 'Analytics', icon: BarChart3 },
          { key: 'products', label: 'Products', icon: Package, count: products.length },
          { key: 'orders', label: 'Orders', icon: ShoppingBag, count: orders.length },
          { key: 'coupons', label: 'Coupons', icon: Tag, count: coupons.length },
          { key: 'reviews', label: 'Reviews', icon: Star, count: reviews.length },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${tab === t.key ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}>
            <t.icon className="w-4 h-4" /> {t.label} {t.count !== undefined && <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.key ? 'bg-white/20' : 'bg-slate-100'}`}>{t.count}</span>}
          </button>
        ))}
      </div>

      {/* Analytics Tab */}
      {tab === 'analytics' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: DollarSign, label: 'Revenue', value: `$${totalRevenue.toFixed(2)}`, color: 'bg-emerald-50 text-emerald-600' },
              { icon: ShoppingBag, label: 'Orders', value: orders.length, color: 'bg-blue-50 text-blue-600' },
              { icon: Package, label: 'Products', value: products.length, color: 'bg-indigo-50 text-indigo-600' },
              { icon: TrendingUp, label: 'Items Sold', value: totalSold, color: 'bg-amber-50 text-amber-600' },
            ].map((stat, i) => (
              <div key={i} className="bg-white rounded-xl border border-slate-100 p-5">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${stat.color}`}><stat.icon className="w-5 h-5" /></div>
                  <div><p className="text-sm text-slate-500">{stat.label}</p><p className="text-xl font-bold text-slate-900">{stat.value}</p></div>
                </div>
              </div>
            ))}
          </div>

          {/* Revenue Breakdown */}
          <div className="bg-white rounded-xl border border-slate-100 p-6 mb-6">
            <h3 className="font-bold text-slate-900 mb-4">Revenue by Status</h3>
            <div className="space-y-3">
              {Object.entries(revenueByStatus).map(([status, revenue]) => (
                <div key={status} className="flex items-center gap-3">
                  <span className="text-sm text-slate-500 w-24 capitalize">{status}</span>
                  <div className="flex-1 bg-slate-100 rounded-full h-3">
                    <div className="bg-indigo-500 h-3 rounded-full transition-all" style={{ width: `${totalRevenue > 0 ? (revenue / totalRevenue) * 100 : 0}%` }} />
                  </div>
                  <span className="text-sm font-semibold text-slate-900 w-20 text-right">${revenue.toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Products */}
          <div className="bg-white rounded-xl border border-slate-100 p-6">
            <h3 className="font-bold text-slate-900 mb-4">Top Products by Rating</h3>
            <div className="space-y-3">
              {[...products].sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0)).slice(0, 5).map(p => (
                <div key={p.id} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-slate-50 rounded-lg overflow-hidden flex-shrink-0">
                    {p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full" />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">{p.name}</p>
                    <p className="text-xs text-slate-500">${p.price?.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                    <span className="font-semibold">{p.rating_avg?.toFixed(1) || '—'}</span>
                    <span className="text-slate-400">({p.rating_count || 0})</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Product Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg p-6 sm:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">{editing ? 'Edit Product' : 'New Product'}</h2>
              <button onClick={() => { setShowForm(false); setEditing(null) }} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <form onSubmit={handleProductSubmit} className="space-y-4">
              <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Product Name</label><input type="text" placeholder="e.g. Wireless Headphones" value={form.name} onChange={e => setForm({...form, name: e.target.value})} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label><textarea placeholder="Describe your product..." value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none" rows={3} /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Price ($)</label><input type="number" step="0.01" placeholder="0.00" value={form.price} onChange={e => setForm({...form, price: e.target.value})} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Compare Price ($)</label><input type="number" step="0.01" placeholder="Optional" value={form.compare_price} onChange={e => setForm({...form, compare_price: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Category</label><select value={form.category} onChange={e => setForm({...form, category: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"><option>Electronics</option><option>Audio</option><option>Fashion</option><option>Home & Kitchen</option><option>Sports & Outdoors</option><option>Books</option><option>Beauty</option><option>Toys & Games</option><option>Automotive</option><option>Pet Supplies</option></select></div>
                <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Stock</label><input type="number" placeholder="0" value={form.stock} onChange={e => setForm({...form, stock: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              </div>
              <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Main Image URL</label><input type="url" placeholder="https://..." value={form.image_url} onChange={e => setForm({...form, image_url: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Additional Images (comma-separated URLs)</label><input type="text" placeholder="https://... , https://..." value={form.images} onChange={e => setForm({...form, images: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              <div className="flex gap-3 pt-2">
                <button type="submit" className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-indigo-600 transition-colors">{editing ? 'Update' : 'Create'} Product</button>
                <button type="button" onClick={() => { setShowForm(false); setEditing(null) }} className="px-6 py-3 border border-slate-200 rounded-xl font-semibold hover:bg-slate-50">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Coupon Form Modal */}
      {showCouponForm && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 sm:p-8 shadow-2xl">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-slate-900">New Coupon</h2>
              <button onClick={() => setShowCouponForm(false)} className="p-2 hover:bg-slate-100 rounded-lg"><X className="w-5 h-5 text-slate-500" /></button>
            </div>
            <form onSubmit={handleCouponSubmit} className="space-y-4">
              <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Code</label><input type="text" placeholder="e.g. SAVE20" value={couponForm.code} onChange={e => setCouponForm({...couponForm, code: e.target.value})} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none uppercase" /></div>
              <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label><input type="text" placeholder="e.g. 20% off" value={couponForm.description} onChange={e => setCouponForm({...couponForm, description: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Type</label><select value={couponForm.discount_type} onChange={e => setCouponForm({...couponForm, discount_type: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none"><option value="percentage">Percentage</option><option value="fixed">Fixed Amount</option></select></div>
                <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Value</label><input type="number" step="0.01" placeholder="e.g. 20" value={couponForm.discount_value} onChange={e => setCouponForm({...couponForm, discount_value: e.target.value})} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Min Order ($)</label><input type="number" step="0.01" value={couponForm.min_order} onChange={e => setCouponForm({...couponForm, min_order: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
                <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Max Uses</label><input type="number" placeholder="Unlimited" value={couponForm.max_uses} onChange={e => setCouponForm({...couponForm, max_uses: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              </div>
              <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Expires At</label><input type="datetime-local" value={couponForm.expires_at} onChange={e => setCouponForm({...couponForm, expires_at: e.target.value})} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
              <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-indigo-600 transition-colors">Create Coupon</button>
            </form>
          </div>
        </div>
      )}

      {/* Products Tab */}
      {tab === 'products' && (
        <div className="space-y-3">
          {products.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-12 text-center"><Package className="w-12 h-12 text-slate-200 mx-auto mb-3" /><p className="text-slate-500">No products yet</p></div>
          ) : products.map((p, i) => (
            <div key={p.id} className="bg-white rounded-xl border border-slate-100 p-4 sm:p-5 flex items-center gap-4">
              <div className="w-16 h-16 bg-slate-50 rounded-xl overflow-hidden flex-shrink-0">{p.image_url ? <img src={p.image_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center"><Package className="w-6 h-6 text-slate-300" /></div>}</div>
              <div className="flex-1 min-w-0"><h3 className="font-semibold text-slate-900 truncate">{p.name}</h3><p className="text-sm text-slate-500">{p.category} · Stock: {p.stock}</p><p className="text-sm font-bold text-indigo-600">${p.price?.toFixed(2)}</p></div>
              <div className="flex items-center gap-1">
                <button onClick={() => handleEdit(p)} className="p-2.5 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"><Edit className="w-4 h-4" /></button>
                <button onClick={() => handleDelete(p.id)} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"><Trash2 className="w-4 h-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-12 text-center"><ShoppingBag className="w-12 h-12 text-slate-200 mx-auto mb-3" /><p className="text-slate-500">No orders yet</p></div>
          ) : orders.map(o => (
            <div key={o.id} className="bg-white rounded-xl border border-slate-100 p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <div><p className="text-xs text-slate-400 font-mono">#{o.id?.slice(0, 8)}</p><p className="text-sm text-slate-500">{new Date(o.created_at).toLocaleDateString()}</p></div>
                <div className="flex items-center gap-3">
                  <select value={o.status} onChange={e => updateOrderStatus(o.id, e.target.value)} className="text-xs font-semibold border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="pending">Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option>
                  </select>
                  <span className="font-bold text-slate-900">${o.total?.toFixed(2)}</span>
                </div>
              </div>
              {o.coupon_code && <p className="text-xs text-emerald-600 mt-2">Coupon: {o.coupon_code}</p>}
            </div>
          ))}
        </div>
      )}

      {/* Coupons Tab */}
      {tab === 'coupons' && (
        <div className="space-y-3">
          {coupons.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-12 text-center"><Tag className="w-12 h-12 text-slate-200 mx-auto mb-3" /><p className="text-slate-500">No coupons yet</p></div>
          ) : coupons.map(c => (
            <div key={c.id} className="bg-white rounded-xl border border-slate-100 p-4 sm:p-5 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900 font-mono">{c.code}</p>
                <p className="text-sm text-slate-500">{c.description} · {c.discount_type === 'percentage' ? `${c.discount_value}% off` : `$${c.discount_value} off`}</p>
                <p className="text-xs text-slate-400 mt-1">Min: ${c.min_order} · Used: {c.used_count}/{c.max_uses || '∞'}</p>
              </div>
              <button onClick={() => deleteCoupon(c.id)} className="p-2.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"><Trash2 className="w-4 h-4" /></button>
            </div>
          ))}
        </div>
      )}

      {/* Reviews Tab */}
      {tab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-12 text-center"><Star className="w-12 h-12 text-slate-200 mx-auto mb-3" /><p className="text-slate-500">No reviews yet</p></div>
          ) : reviews.map(r => (
            <div key={r.id} className="bg-white rounded-xl border border-slate-100 p-4 sm:p-5">
              <div className="flex items-center gap-2 mb-2">
                <div className="flex">{[1,2,3,4,5].map(s => <Star key={s} className={`w-3 h-3 ${s <= r.rating ? 'fill-amber-400 text-amber-400' : 'fill-slate-200 text-slate-200'}`} />)}</div>
                <span className="text-xs text-slate-400">by {r.user_name}</span>
              </div>
              {r.title && <p className="font-semibold text-sm text-slate-900">{r.title}</p>}
              <p className="text-sm text-slate-600 mt-1">{r.comment}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
