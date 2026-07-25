import { useState, useEffect } from 'react'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import { Search, X, SlidersHorizontal } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageTransition, FadeInView, StaggerContainer, StaggerItem } from '../components/Animations'

export default function Products() {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [sortBy, setSortBy] = useState('newest')
  const [priceRange, setPriceRange] = useState(1000)
  const [minRating, setMinRating] = useState(0)
  const [showFilters, setShowFilters] = useState(false)

  useEffect(() => {
    Promise.all([
      supabase.from('products').select('*').order('created_at', { ascending: false }),
      supabase.from('categories').select('*').order('sort_order')
    ]).then(([p, c]) => {
      setProducts(p.data || [])
      setCategories(c.data || [])
      setLoading(false)
    })
  }, [])

  let filtered = products.filter(p => {
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase()) || p.seller_name?.toLowerCase().includes(search.toLowerCase())
    const matchCategory = category === 'All' || p.category === category
    const matchPrice = p.price <= priceRange
    const matchRating = !minRating || (p.rating_avg || 0) >= minRating
    return matchSearch && matchCategory && matchPrice && matchRating
  })

  if (sortBy === 'newest') filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  else if (sortBy === 'price-low') filtered.sort((a, b) => a.price - b.price)
  else if (sortBy === 'price-high') filtered.sort((a, b) => b.price - a.price)
  else if (sortBy === 'rating') filtered.sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0))

  const allCategories = ['All', ...categories.map(c => c.name)]

  return (
    <PageTransition>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
        <FadeInView>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl sm:text-4xl font-black text-slate-900">All Products</h1>
              <p className="text-slate-500 mt-1">{filtered.length} products found</p>
            </div>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} onClick={() => setShowFilters(!showFilters)} className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-bold hover:bg-slate-50 transition-colors shadow-sm">
              <SlidersHorizontal className="w-4 h-4" /> Filters
            </motion.button>
          </div>
        </FadeInView>

        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ opacity: 0, height: 0, marginBottom: 0 }}
              animate={{ opacity: 1, height: 'auto', marginBottom: 24 }}
              exit={{ opacity: 0, height: 0, marginBottom: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="overflow-hidden"
            >
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-lg shadow-slate-100/50">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Sort By</label>
                    <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none">
                      <option value="newest">Newest First</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="rating">Highest Rated</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Max Price: ${priceRange}</label>
                    <input type="range" min={0} max={1000} step={10} value={priceRange} onChange={e => setPriceRange(parseInt(e.target.value))} className="w-full accent-indigo-600" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-2">Min Rating</label>
                    <div className="flex gap-2">
                      {[0, 1, 2, 3, 4].map(r => (
                        <motion.button key={r} whileTap={{ scale: 0.9 }} onClick={() => setMinRating(r)} className={`px-3 py-2 rounded-xl text-sm font-bold transition-all ${minRating === r ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/25' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                          {r === 0 ? 'Any' : `${r}+`}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-end">
                    <motion.button whileTap={{ scale: 0.95 }} onClick={() => { setSearch(''); setCategory('All'); setSortBy('newest'); setPriceRange(1000); setMinRating(0) }} className="text-sm text-indigo-600 font-bold hover:text-indigo-700">Clear all filters</motion.button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <FadeInView delay={0.1}>
          <div className="relative mb-6 max-w-xl">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            <input type="text" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-12 pr-12 py-3.5 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none transition-all placeholder:text-slate-400 shadow-sm" />
            {search && <motion.button initial={{ scale: 0 }} animate={{ scale: 1 }} onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-100"><X className="w-4 h-4 text-slate-400" /></motion.button>}
          </div>
        </FadeInView>

        <FadeInView delay={0.15}>
          <div className="flex gap-2 overflow-x-auto pb-4 mb-6 -mx-4 px-4 sm:mx-0 sm:px-0 scrollbar-hide">
            {allCategories.map(cat => (
              <motion.button key={cat} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setCategory(cat)} className={`flex-shrink-0 px-5 py-2.5 rounded-full text-sm font-bold transition-all ${category === cat ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'}`}>
                {cat}
              </motion.button>
            ))}
          </div>
        </FadeInView>

        {loading ? (
          <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {[...Array(8)].map((_, i) => (
              <StaggerItem key={i}>
                <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden animate-pulse">
                  <div className="aspect-square bg-slate-100" />
                  <div className="p-5 space-y-3">
                    <div className="h-4 bg-slate-100 rounded w-3/4" />
                    <div className="h-3 bg-slate-100 rounded w-full" />
                    <div className="h-3 bg-slate-100 rounded w-1/2" />
                  </div>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : filtered.length > 0 ? (
          <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {filtered.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <FadeInView>
            <div className="text-center py-24 bg-white rounded-2xl border border-slate-100">
              <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-slate-900 mb-1">No results found</h3>
              <p className="text-slate-500">Try adjusting your filters</p>
            </div>
          </FadeInView>
        )}
      </div>
    </PageTransition>
  )
}
