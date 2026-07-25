import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { stores, orders as ordersAPI } from '../lib/api'
import { Package, Clock, MapPin, Mail, Edit2, Save, X, Eye, Store } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Profile() {
  const { user } = useAuth()
  const [myStore, setMyStore] = useState(null)
  const [orders, setOrders] = useState([])
  const [tab, setTab] = useState('orders')
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState({ name: '', description: '' })
  const [selectedOrder, setSelectedOrder] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => { if (user) fetchData() }, [user])

  const fetchData = async () => {
    setLoading(true)
    try {
      const [storeData] = await Promise.all([stores.mine().catch(() => null)])
      if (storeData) { setMyStore(storeData); setForm({ name: storeData.name || '', description: storeData.description || '' }) }
      try { const data = await ordersAPI.list({ page: 1 }); setOrders(data.orders || []) } catch { setOrders([]) }
    } catch {}
    setLoading(false)
  }

  const saveStore = async () => { try { await stores.updateMine(form); setEditing(false); fetchData() } catch {} }

  if (!user) return <div className="text-center py-24 text-sm text-[#6e6e73]">Please sign in</div>

  const statusColors = { pending: 'bg-[#fff3e0] text-[#e65100]', processing: 'bg-[#e3f2fd] text-[#1565c0]', shipped: 'bg-[#ede7f6] text-[#5e35b1]', delivered: 'bg-[#e8f5e9] text-[#2e7d32]' }

  return (
    <div className="max-w-[800px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
      {/* Profile Header */}
      <div className="bg-[#f5f5f7] rounded-3xl p-6 sm:p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          <div className="w-16 h-16 bg-[#0071e3] rounded-2xl flex items-center justify-center text-white text-xl font-semibold flex-shrink-0">
            {myStore?.name?.[0]?.toUpperCase() || user.email?.[0]?.toUpperCase()}
          </div>
          <div className="flex-1">
            {editing ? (
              <div className="space-y-2.5">
                <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-sm focus:ring-2 focus:ring-[#0071e3] outline-none" placeholder="Store name" />
                <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} className="w-full px-4 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-sm focus:ring-2 focus:ring-[#0071e3] outline-none resize-none" rows={2} placeholder="Description" />
                <div className="flex gap-2">
                  <button onClick={saveStore} className="bg-[#0071e3] text-white px-4 py-2 rounded-xl text-xs font-medium flex items-center gap-1 hover:bg-[#0077ED] transition-colors"><Save className="w-3.5 h-3.5" /> Save</button>
                  <button onClick={() => setEditing(false)} className="px-4 py-2 bg-white border border-[#d2d2d7]/60 rounded-xl text-xs font-medium flex items-center gap-1 hover:bg-[#f5f5f7]"><X className="w-3.5 h-3.5" /> Cancel</button>
                </div>
              </div>
            ) : (
              <>
                <div className="flex items-center gap-2.5">
                  <h1 className="text-[24px] font-bold text-[#1d1d1f] tracking-[-0.02em]">{myStore?.name || 'No Store Yet'}</h1>
                  {myStore && <button onClick={() => setEditing(true)} className="p-1.5 text-[#86868b] hover:text-[#0071e3] hover:bg-[#0071e3]/10 rounded-lg transition-all"><Edit2 className="w-3.5 h-3.5" /></button>}
                </div>
                {myStore?.description && <p className="text-sm text-[#6e6e73] mt-1">{myStore.description}</p>}
                <div className="flex flex-wrap gap-3 mt-2.5 text-xs text-[#6e6e73]">
                  <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {user.email}</span>
                  {myStore && <span className="flex items-center gap-1"><Store className="w-3.5 h-3.5" /> {myStore.slug}.shopnest.vercel.app</span>}
                  {myStore && <span className="flex items-center gap-1 capitalize"><Package className="w-3.5 h-3.5" /> {myStore.plan} plan</span>}
                </div>
                {!myStore && (
                  <Link to="/dashboard" className="inline-flex items-center gap-1.5 mt-3 bg-[#0071e3] text-white px-4 py-2 rounded-full text-xs font-medium hover:bg-[#0077ED] transition-colors">
                    <Store className="w-3.5 h-3.5" /> Create Your Store
                  </Link>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-0.5 bg-[#f5f5f7] rounded-xl p-0.5 mb-6">
        <button onClick={() => setTab('orders')} className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium transition-all ${tab === 'orders' ? 'bg-white text-[#1d1d1f] shadow-sm' : 'text-[#6e6e73]'}`}>
          <Package className="w-3.5 h-3.5" /> Orders <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${tab === 'orders' ? 'bg-[#0071e3]/10 text-[#0071e3]' : 'bg-[#e8e8ed]'}`}>{orders.length}</span>
        </button>
      </div>

      {tab === 'orders' && (
        <div className="space-y-2">
          {orders.length === 0 ? (
            <div className="text-center py-16 bg-[#f5f5f7] rounded-2xl">
              <Package className="w-10 h-10 text-[#d2d2d7] mx-auto mb-2" strokeWidth={1} />
              <p className="text-sm text-[#6e6e73]">No orders yet</p>
            </div>
          ) : orders.map(order => (
            <div key={order.id} className="bg-[#f5f5f7] rounded-2xl p-4">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-xs text-[#86868b] font-mono">#{order.order_number || order.id?.slice(0, 8)}</p>
                  <p className="text-xs text-[#6e6e73] flex items-center gap-1 mt-0.5"><Clock className="w-3 h-3" /> {new Date(order.created_at).toLocaleDateString()}</p>
                </div>
                <div className="flex items-center gap-2.5">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${statusColors[order.status] || ''}`}>{order.status}</span>
                  <span className="text-sm font-semibold text-[#1d1d1f]">${order.total?.toFixed(2)}</span>
                </div>
              </div>
              {selectedOrder === order.id ? (
                <div className="border-t border-[#d2d2d7]/40 pt-2.5 mt-2.5">
                  {order.items?.map((item, i) => (
                    <div key={i} className="flex items-center gap-3 py-1.5">
                      <div className="w-10 h-10 bg-white rounded-lg overflow-hidden flex-shrink-0">
                        {item.image_url ? <img src={item.image_url} alt="" className="w-full h-full object-cover" /> : null}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-semibold text-[#1d1d1f]">{item.name}</p>
                        <p className="text-[11px] text-[#6e6e73]">Qty: {item.quantity} × ${item.price?.toFixed(2)}</p>
                      </div>
                      <p className="text-xs font-semibold">${(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  ))}
                  <button onClick={() => setSelectedOrder(null)} className="text-[11px] text-[#0071e3] font-medium mt-1.5 hover:underline">Hide details</button>
                </div>
              ) : (
                <button onClick={() => setSelectedOrder(order.id)} className="text-[11px] text-[#0071e3] font-medium flex items-center gap-1 mt-1 hover:underline"><Eye className="w-3 h-3" /> View items</button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
