import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'
import { User, Package, Heart, Clock, MapPin, Phone, Mail, Edit2, Save, X, Eye } from 'lucide-react'
import StarRating from '../components/StarRating'
import { Link } from 'react-router-dom'

export default function Profile() {
  const { user } = useAuth()
  const [profile, setProfile] = useState(null)
  const [orders, setOrders] = useState([])
  const [wishlistItems, setWishlistItems] = useState([])
  const [tab, setTab] = useState('orders')
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ full_name: '', bio: '', location: '', phone: '' })
  const [selectedOrder, setSelectedOrder] = useState(null)

  useEffect(() => {
    if (user) {
      fetchProfile()
      fetchOrders()
      fetchWishlist()
    }
  }, [user])

  const fetchProfile = async () => {
    let { data } = await supabase.from('profiles').select('*').eq('id', user.id).single()
    if (!data) {
      await supabase.from('profiles').insert({ id: user.id, full_name: user.email?.split('@')[0] })
      const { data: fresh } = await supabase.from('profiles').select('*').eq('id', user.id).single()
      setProfile(fresh)
      setForm({ full_name: fresh?.full_name || '', bio: fresh?.bio || '', location: fresh?.location || '', phone: fresh?.phone || '' })
      return
    }
    setProfile(data)
    setForm({ full_name: data?.full_name || '', bio: data?.bio || '', location: data?.location || '', phone: data?.phone || '' })
  }

  const fetchOrders = async () => {
    const { data } = await supabase.from('orders').select('*').eq('user_id', user.id).order('created_at', { ascending: false })
    setOrders(data || [])
  }

  const fetchWishlist = async () => {
    const { data } = await supabase.from('wishlist').select('*, products(*)').eq('user_id', user.id)
    setWishlistItems(data || [])
  }

  const saveProfile = async () => {
    await supabase.from('profiles').update(form).eq('id', user.id)
    setEditing(false)
    fetchProfile()
  }

  const removeFromWishlist = async (productId) => {
    await supabase.from('wishlist').delete().eq('user_id', user.id).eq('product_id', productId)
    fetchWishlist()
  }

  if (!user) return <div className="text-center py-24 text-slate-500">Please sign in</div>

  const statusColors = { pending: 'bg-amber-50 text-amber-700', processing: 'bg-blue-50 text-blue-700', shipped: 'bg-purple-50 text-purple-700', delivered: 'bg-emerald-50 text-emerald-700' }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      {/* Profile Header */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 sm:p-8 mb-8">
        <div className="flex flex-col sm:flex-row items-start gap-6">
          <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-3xl font-bold flex-shrink-0">
            {profile?.full_name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            {editing ? (
              <div className="space-y-3">
                <input value={form.full_name} onChange={e => setForm({...form, full_name: e.target.value})} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Full name" />
                <textarea value={form.bio} onChange={e => setForm({...form, bio: e.target.value})} className="w-full px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none" rows={2} placeholder="Bio" />
                <div className="grid grid-cols-2 gap-3">
                  <input value={form.location} onChange={e => setForm({...form, location: e.target.value})} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Location" />
                  <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none" placeholder="Phone" />
                </div>
                <div className="flex gap-2">
                  <button onClick={saveProfile} className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-1"><Save className="w-4 h-4" /> Save</button>
                  <button onClick={() => setEditing(false)} className="px-4 py-2 border rounded-xl text-sm font-semibold flex items-center gap-1"><X className="w-4 h-4" /> Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-slate-900">{profile?.full_name || 'Unnamed'}</h1>
                  <button onClick={() => setEditing(true)} className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"><Edit2 className="w-4 h-4" /></button>
                </div>
                {profile?.bio && <p className="text-slate-500 mt-1">{profile.bio}</p>}
                <div className="flex flex-wrap gap-4 mt-3 text-sm text-slate-500">
                  <span className="flex items-center gap-1"><Mail className="w-4 h-4" /> {user.email}</span>
                  {profile?.location && <span className="flex items-center gap-1"><MapPin className="w-4 h-4" /> {profile.location}</span>}
                  {profile?.phone && <span className="flex items-center gap-1"><Phone className="w-4 h-4" /> {profile.phone}</span>}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-white rounded-xl border border-slate-100 p-1 mb-6">
        {[
          { key: 'orders', label: 'Orders', icon: Package, count: orders.length },
          { key: 'wishlist', label: 'Wishlist', icon: Heart, count: wishlistItems.length },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all ${tab === t.key ? 'bg-slate-900 text-white' : 'text-slate-500 hover:text-slate-900'}`}>
            <t.icon className="w-4 h-4" /> {t.label}
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${tab === t.key ? 'bg-white/20' : 'bg-slate-100'}`}>{t.count}</span>
          </button>
        ))}
      </div>

      {/* Orders Tab */}
      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-100">
              <Package className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500">No orders yet</p>
            </div>
          ) : orders.map(order => (
            <div key={order.id} className="bg-white rounded-xl border border-slate-100 p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-slate-400 font-mono">#{order.id?.slice(0, 8)}</p>
                  <p className="text-sm text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${statusColors[order.status] || ''}`}>{order.status}</span>
                  <span className="font-bold text-slate-900">${order.total?.toFixed(2)}</span>
                </div>
              </div>
              {selectedOrder === order.id ? (
                <div className="border-t border-slate-100 pt-3 mt-3">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 py-2">
                      <div className="w-12 h-12 bg-slate-50 rounded-lg overflow-hidden flex-shrink-0">
                        {item.image_url ? <img src={item.image_url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-semibold">{item.name}</p>
                        <p className="text-xs text-slate-500">Qty: {item.quantity} × ${item.price?.toFixed(2)}</p>
                      </div>
                      <p className="text-sm font-bold">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                  <button onClick={() => setSelectedOrder(null)} className="text-xs text-indigo-600 font-semibold mt-2">Hide details</button>
                </div>
              ) : (
                <button onClick={() => setSelectedOrder(order.id)} className="text-xs text-indigo-600 font-semibold flex items-center gap-1 mt-1"><Eye className="w-3 h-3" /> View items</button>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Wishlist Tab */}
      {tab === 'wishlist' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {wishlistItems.length === 0 ? (
            <div className="col-span-full text-center py-16 bg-white rounded-2xl border border-slate-100">
              <Heart className="w-12 h-12 text-slate-200 mx-auto mb-3" />
              <p className="text-slate-500">Your wishlist is empty</p>
            </div>
          ) : wishlistItems.map(w => {
            const p = w.products
            if (!p) return null
            return (
              <div key={w.id} className="bg-white rounded-xl border border-slate-100 overflow-hidden group">
                <Link to={`/product/${p.id}`}>
                  <div className="aspect-square bg-slate-50 overflow-hidden">
                    {p.image_url ? <img src={p.image_url} alt={p.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" /> : <div className="w-full h-full flex items-center justify-center text-slate-300 text-4xl font-bold">{p.name?.[0]}</div>}
                  </div>
                </Link>
                <div className="p-4">
                  <Link to={`/product/${p.id}`} className="font-semibold text-slate-900 hover:text-indigo-600 line-clamp-1">{p.name}</Link>
                  <p className="text-indigo-600 font-bold mt-1">${p.price?.toFixed(2)}</p>
                  <button onClick={() => removeFromWishlist(p.id)} className="mt-2 text-xs text-red-500 hover:text-red-600 font-medium">Remove</button>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
