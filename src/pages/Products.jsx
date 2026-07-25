import { useState, useEffect } from 'react'
import { products as productsAPI } from '../lib/api'
import ProductCard from '../components/ProductCard'
import { Search, X, SlidersHorizontal } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { PageTransition, FadeInView, StaggerContainer, StaggerItem } from '../components/Animations'

export default function Products() {
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const [category, setCategory] = useState('All')
  const [sortBy, setSortBy] = useState('newest')
  const [priceRange, setPriceRange] = useState(1000)
  const [minRating, setMinRating] = useState(0)
  const [showFilters, setShowFilters] = useState(false)
  const [total, setTotal] = useState(0)

  useEffect(() => { fetchProducts() }, [])

  const fetchProducts = async () => {
    setLoading(true)
    try {
      const data = await productsAPI.list({ page: 1 })
      setProducts(data.products || [])
      setTotal(data.total || 0)
    } catch { setProducts([]) }
    setLoading(false)
  }

  let filtered = products.filter(p => {
    const matchSearch = !search || p.name?.toLowerCase().includes(search.toLowerCase()) || p.description?.toLowerCase().includes(search.toLowerCase())
    const matchCategory = category === 'All' || p.category === category
    const matchPrice = p.price <= priceRange
    const matchRating = !minRating || (p.rating_avg || 0) >= minRating
    return matchSearch && matchCategory && matchPrice && matchRating
  })

  if (sortBy === 'newest') filtered.sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
  else if (sortBy === 'price-low') filtered.sort((a, b) => a.price - b.price)
  else if (sortBy === 'price-high') filtered.sort((a, b) => b.price - a.price)
  else if (sortBy === 'rating') filtered.sort((a, b) => (b.rating_avg || 0) - (a.rating_avg || 0))

  const allCategories = ['All', ...new Set(products.map(p => p.category).filter(Boolean))]

  return (
    <PageTransition>
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <FadeInView>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-[32px] sm:text-[40px] font-bold text-[#1d1d1f] tracking-[-0.03em]">All Products</h1>
              <p className="text-sm text-[#6e6e73] mt-1">{filtered.length} products found</p>
            </div>
            <button onClick={() => setShowFilters(!showFilters)} className="inline-flex items-center gap-2 px-4 py-2 bg-[#f5f5f7] rounded-full text-xs font-medium text-[#1d1d1f] hover:bg-[#e8e8ed] transition-colors">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Filters
            </button>
          </div>
        </FadeInView>

        <AnimatePresence>
          {showFilters && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3, ease: [0.28, 0.11, 0.32, 1] }} className="overflow-hidden mb-6">
              <div className="bg-[#f5f5f7] rounded-2xl p-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                  <div>
                    <label className="block text-[11px] font-medium text-[#6e6e73] uppercase tracking-wider mb-2">Sort By</label>
                    <select value={sortBy} onChange={e => setSortBy(e.target.value)} className="w-full px-3 py-2.5 bg-white border border-[#d2d2d7]/60 rounded-xl text-sm focus:ring-2 focus:ring-[#0071e3] outline-none">
                      <option value="newest">Newest First</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="rating">Highest Rated</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#6e6e73] uppercase tracking-wider mb-2">Max Price: ${priceRange}</label>
                    <input type="range" min={0} max={1000} step={10} value={priceRange} onChange={e => setPriceRange(parseInt(e.target.value))} className="w-full accent-[#0071e3]" />
                  </div>
                  <div>
                    <label className="block text-[11px] font-medium text-[#6e6e73] uppercase tracking-wider mb-2">Min Rating</label>
                    <div className="flex gap-1.5">
                      {[0, 1, 2, 3, 4].map(r => (
                        <button key={r} onClick={() => setMinRating(r)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${minRating === r ? 'bg-[#0071e3] text-white' : 'bg-white text-[#6e6e73] hover:bg-[#e8e8ed]'}`}>
                          {r === 0 ? 'Any' : `${r}+`}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div className="flex items-end">
                    <button onClick={() => { setSearch(''); setCategory('All'); setSortBy('newest'); setPriceRange(1000); setMinRating(0) }} className="text-xs text-[#0071e3] font-medium hover:underline">Clear all filters</button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <FadeInView delay={0.1}>
          <div className="relative mb-5 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#86868b]" />
            <input type="text" placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-10 py-2.5 bg-[#f5f5f7] border border-transparent rounded-xl text-sm focus:ring-2 focus:ring-[#0071e3] focus:bg-white focus:border-[#d2d2d7] outline-none transition-all placeholder:text-[#86868b]" />
            {search && <button onClick={() => setSearch('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-[#e8e8ed]"><X className="w-3.5 h-3.5 text-[#86868b]" /></button>}
          </div>
        </FadeInView>

        <FadeInView delay={0.15}>
          <div className="flex gap-1.5 overflow-x-auto pb-3 mb-6 -mx-5 px-5 sm:mx-0 sm:px-0" style={{ scrollbarWidth: 'none' }}>
            {allCategories.map(cat => (
              <button key={cat} onClick={() => setCategory(cat)} className={`flex-shrink-0 px-4 py-1.5 rounded-full text-xs font-medium transition-all ${category === cat ? 'bg-[#1d1d1f] text-white' : 'bg-[#f5f5f7] text-[#6e6e73] hover:bg-[#e8e8ed]'}`}>
                {cat}
              </button>
            ))}
          </div>
        </FadeInView>

        {loading ? (
          <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
            {[...Array(8)].map((_, i) => (
              <StaggerItem key={i}>
                <div className="animate-pulse">
                  <div className="aspect-square bg-[#f5f5f7] rounded-2xl mb-4" />
                  <div className="h-3 bg-[#f5f5f7] rounded w-1/3 mb-2" />
                  <div className="h-3.5 bg-[#f5f5f7] rounded w-3/4 mb-1" />
                  <div className="h-3 bg-[#f5f5f7] rounded w-1/2" />
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : filtered.length > 0 ? (
          <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
            {filtered.map(product => (
              <StaggerItem key={product.id}><ProductCard product={product} /></StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="text-center py-24">
            <Search className="w-10 h-10 text-[#d2d2d7] mx-auto mb-3" />
            <h3 className="text-lg font-semibold text-[#1d1d1f] mb-1">No results found</h3>
            <p className="text-sm text-[#6e6e73]">Try adjusting your filters</p>
          </div>
        )}
      </div>
    </PageTransition>
  )
}
