import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { products as productsAPI, orders as ordersAPI, coupons as couponsAPI, analytics as analyticsAPI, stores } from '../lib/api'
import { Package, Plus, Trash2, Edit, X, Store, ShoppingBag, DollarSign, TrendingUp, Tag, BarChart3, Star } from 'lucide-react'

export default function Dashboard() {
  const { user, store } = useAuth()
  const [products, setProducts] = useState([])
  const [orders, setOrders] = useState([])
  const [coupons, setCoupons] = useState([])
  const [analytics, setAnalytics] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showCouponForm, setShowCouponForm] = useState(false)
  const [showStoreForm, setShowStoreForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', description: '', price: '', compare_price: '', image_url: '', category: 'Electronics', stock: '10', images: '' })
  const [couponForm, setCouponForm] = useState({ code: '', description: '', discount_type: 'percentage', discount_value: '', min_order: '0', max_uses: '' })
  const [storeForm, setStoreForm] = useState({ name: '', description: '' })
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('analytics')

  useEffect(() => {
    if (user) fetchAll()
  }, [user])

  const fetchAll = async () => {
    setLoading(true)
    try {
      if (!store) {
        setLoading(false)
        return
      }
      const [p, o, c, a] = await Promise.all([
        productsAPI.list({ page: 1 }).catch(() => ({ products: [] })),
        ordersAPI.list({ page: 1 }).catch(() => ({ orders: [] })),
        couponsAPI.list().catch(() => []),
        analyticsAPI.overview().catch(() => null),
      ])
      setProducts(p.products || [])
      setOrders(o.orders || [])
      setCoupons(Array.isArray(c) ? c : [])
      setAnalytics(a)
    } catch {}
    setLoading(false)
  }

  const handleCreateStore = async (e) => {
    e.preventDefault()
    try {
      await stores.create({ name: storeForm.name, description: storeForm.description })
      setShowStoreForm(false)
      window.location.reload()
    } catch (err) { alert(err.message) }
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
    }
    try {
      if (editing) {
        await productsAPI.update(editing.id, productData)
      } else {
        await productsAPI.create(productData)
      }
      setForm({ name: '', description: '', price: '', compare_price: '', image_url: '', category: 'Electronics', stock: '10', images: '' })
      setShowForm(false)
      setEditing(null)
      fetchAll()
    } catch (err) { alert(err.message) }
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
    try { await productsAPI.remove(id); fetchAll() } catch {}
  }

  const handleCouponSubmit = async (e) => {
    e.preventDefault()
    try {
      await couponsAPI.create({
        code: couponForm.code.toUpperCase(),
        description: couponForm.description,
        discount_type: couponForm.discount_type,
        discount_value: parseFloat(couponForm.discount_value),
        min_order: parseFloat(couponForm.min_order),
        max_uses: couponForm.max_uses ? parseInt(couponForm.max_uses) : null,
      })
      setCouponForm({ code: '', description: '', discount_type: 'percentage', discount_value: '', min_order: '0', max_uses: '' })
      setShowCouponForm(false)
      fetchAll()
    } catch (err) { alert(err.message) }
  }

  const deleteCoupon = async (id) => {
    try { await couponsAPI.remove(id); fetchAll() } catch {}
  }

  const updateOrderStatus = async (id, status) => {
    try { await ordersAPI.update(id, { status }); fetchAll() } catch {}
  }

  if (!user) return <div className="text-center py-24"><Store className="w-16 h-16 text-slate-200 mx-auto mb-4" /><h2 className="text-xl font-bold text-slate-900">Sign in required</h2></div>

  if (!store) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <Store className="w-16 h-16 text-slate-200 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Create Your Store</h2>
        <p className="text-slate-500 mb-6">Set up your store to start selling on ShopNest.</p>
        {showStoreForm ? (
          <form onSubmit={handleCreateStore} className="bg-white rounded-2xl border border-slate-100 p-6 text-left space-y-4">
            <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Store Name</label><input type="text" value={storeForm.name} onChange={e => setStoreForm({...storeForm, name: e.target.value})} required className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" /></div>
            <div><label className="block text-sm font-semibold text-slate-700 mb-1.5">Description</label><textarea value={storeForm.description} onChange={e => setStoreForm({...storeForm, description: e.target.value})} rows={3} className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none" /></div>
            <div className="flex gap-3"><button type="submit" className="flex-1 bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-indigo-600 transition-colors">Create Store</button><button type="button" onClick={() => setShowStoreForm(false)} className="px-6 py-3 border border-slate-200 rounded-xl font-semibold hover:bg-slate-50">Cancel</button></div>
          </form>
        ) : (
          <button onClick={() => setShowStoreForm(true)} className="bg-slate-900 text-white px-8 py-4 rounded-2xl font-bold hover:bg-indigo-600 transition-colors">Create Store</button>
        )}
      </div>
    )
  }

  const totalRevenue = analytics?.total_revenue || orders.reduce((sum, o) => sum + (o.total || 0), 0)
  const totalProducts = analytics?.total_products || products.length
  const totalOrders = analytics?.total_orders || orders.length
  const totalSold = orders.reduce((sum, o) => sum + (o.items?.reduce((s, i) => s + (i.quantity || 0), 0) || 0), 0)

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Seller Dashboard</h1>
          <p className="text-slate-500 mt-1">{store.name} · <span className="capitalize">{store.plan} plan</span></p>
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

      <div className="flex gap-1 bg-white rounded-xl border border-slate-100 p-1 mb-6 overflow-x-auto">
        {[
          { key: 'analytics', label: 'Analytics', icon: BarChart3 },
          { key: 'products', label: 'Products', icon: Package, count: products.length },
          { key: 'orders', label: 'Orders', icon: ShoppingBag, count: orders.length },
          { key: 'coupons', label: 'Coupons', icon: Tag, count: coupons.length },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all whitespace-nowrap ${tab === t.key ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}>
            <t.icon className="w-4 h-4" /> {t.label} {t.count !== undefined && <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.key ? 'bg-white/20' : 'bg-slate-100'}`}>{t.count}</span>}
          </button>
        ))}
      </div>

      {tab === 'analytics' && (
        <>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {[
              { icon: DollarSign, label: 'Revenue', value: `$${totalRevenue.toFixed(2)}`, color: 'bg-emerald-50 text-emerald-600' },
              { icon: ShoppingBag, label: 'Orders', value: totalOrders, color: 'bg-blue-50 text-blue-600' },
              { icon: Package, label: 'Products', value: totalProducts, color: 'bg-indigo-50 text-indigo-600' },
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

          <div className="bg-white rounded-xl border border-slate-100 p-6">
            <h3 className="font-bold text-slate-900 mb-4">Plan Info</h3>
            <p className="text-sm text-slate-600">Current plan: <span className="font-semibold capitalize">{store.plan}</span></p>
            <p className="text-sm text-slate-500 mt-1">Products: {totalProducts} / {store.plan === 'enterprise' ? '∞' : store.plan === 'growth' ? '500' : store.plan === 'starter' ? '100' : '25'}</p>
          </div>
        </>
      )}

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
              <button type="submit" className="w-full bg-slate-900 text-white py-3 rounded-xl font-semibold hover:bg-indigo-600 transition-colors">Create Coupon</button>
            </form>
          </div>
        </div>
      )}

      {tab === 'products' && (
        <div className="space-y-3">
          {products.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-12 text-center"><Package className="w-12 h-12 text-slate-200 mx-auto mb-3" /><p className="text-slate-500">No products yet</p></div>
          ) : products.map(p => (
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

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-100 p-12 text-center"><ShoppingBag className="w-12 h-12 text-slate-200 mx-auto mb-3" /><p className="text-slate-500">No orders yet</p></div>
          ) : orders.map(o => (
            <div key={o.id} className="bg-white rounded-xl border border-slate-100 p-4 sm:p-5">
              <div className="flex items-center justify-between">
                <div><p className="text-xs text-slate-400 font-mono">#{o.order_number || o.id?.slice(0, 8)}</p><p className="text-sm text-slate-500">{new Date(o.created_at).toLocaleDateString()}</p></div>
                <div className="flex items-center gap-3">
                  <select value={o.status} onChange={e => updateOrderStatus(o.id, e.target.value)} className="text-xs font-semibold border border-slate-200 rounded-lg px-2.5 py-1.5 bg-white focus:ring-2 focus:ring-indigo-500 outline-none">
                    <option value="pending">Pending</option><option value="processing">Processing</option><option value="shipped">Shipped</option><option value="delivered">Delivered</option>
                  </select>
                  <span className="font-bold text-slate-900">${o.total?.toFixed(2)}</span>
                </div>
              </div>
              {o.customer_email && <p className="text-xs text-slate-500 mt-2">{o.customer_name || ''} {o.customer_email}</p>}
              {o.coupon_code && <p className="text-xs text-emerald-600 mt-1">Coupon: {o.coupon_code}</p>}
            </div>
          ))}
        </div>
      )}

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
    </div>
  )
}
