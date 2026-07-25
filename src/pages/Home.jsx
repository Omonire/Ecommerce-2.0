import { useState, useEffect, lazy, Suspense } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { products as productsAPI } from '../lib/api'
import ProductCard from '../components/ProductCard'
import { PageTransition, FadeInView, StaggerContainer, StaggerItem, MagneticButton } from '../components/Animations'
import { ArrowRight, Zap } from 'lucide-react'

const SideRays = lazy(() => import('../components/SideRays'))

const stats = [
  { value: '10K+', label: 'Products' },
  { value: '5K+', label: 'Sellers' },
  { value: '50K+', label: 'Happy Customers' },
  { value: '4.9', label: 'Avg Rating' },
]

const categories = [
  { name: 'Electronics', emoji: '💻' },
  { name: 'Audio', emoji: '🎧' },
  { name: 'Fashion', emoji: '👟' },
  { name: 'Home', emoji: '🏠' },
  { name: 'Sports', emoji: '⚽' },
  { name: 'Beauty', emoji: '✨' },
]

export default function Home() {
  const [featured, setFeatured] = useState([])

  useEffect(() => {
    productsAPI.list({ page: 1 }).then(data => setFeatured(data.products || [])).catch(() => {})
  }, [])

  return (
    <PageTransition>
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#f5f5f7]" style={{ minHeight: '600px' }}>
        <div className="absolute inset-0 z-0">
          <ErrorBoundaryWebGL>
            <Suspense fallback={null}>
              <SideRays speed={2} rayColor1="#0071e3" rayColor2="#5856d6" intensity={1.2} spread={2} origin="top-right" tilt={5} saturation={1.2} blend={0.5} falloff={2} opacity={0.6} />
            </Suspense>
          </ErrorBoundaryWebGL>
        </div>
        <div className="relative z-10 flex items-center" style={{ minHeight: '600px' }}>
          <div className="max-w-[1200px] mx-auto px-5 sm:px-8 w-full">
            <div className="max-w-2xl">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1, ease: [0.28, 0.11, 0.32, 1] }} className="inline-flex items-center gap-1.5 bg-[#0071e3]/10 rounded-full px-3 py-1 mb-6">
                <Zap className="w-3 h-3 text-[#0071e3]" />
                <span className="text-[11px] font-medium text-[#0071e3]">New collections dropping weekly</span>
              </motion.div>
              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2, ease: [0.28, 0.11, 0.32, 1] }} className="text-[52px] sm:text-[68px] lg:text-[80px] font-bold text-[#1d1d1f] leading-[1.05] tracking-[-0.03em] mb-5">
                Build your store.<br />
                <span className="text-[#0071e3]">Sell anything.</span>
              </motion.h1>
              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.35, ease: [0.28, 0.11, 0.32, 1] }} className="text-lg text-[#6e6e73] mb-8 max-w-lg leading-relaxed">
                ShopNest gives you a beautiful online store in minutes. Add products, customize your theme, and start selling — all in one place.
              </motion.p>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.5, ease: [0.28, 0.11, 0.32, 1] }} className="flex flex-wrap gap-3">
                <Link to="/auth">
                  <MagneticButton className="inline-flex items-center gap-2 bg-[#0071e3] text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#0077ED] transition-colors">
                    Start Selling <ArrowRight className="w-4 h-4" />
                  </MagneticButton>
                </Link>
                <Link to="/products">
                  <MagneticButton className="inline-flex items-center gap-2 bg-[#1d1d1f] text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#1d1d1f]/80 transition-colors">
                    Browse Products
                  </MagneticButton>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-[#d2d2d7]/40">
        <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
          <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 divide-x divide-[#d2d2d7]/40">
            {stats.map((stat, i) => (
              <StaggerItem key={i} className="py-6 px-5 text-center">
                <span className="text-xl font-semibold text-[#1d1d1f] tracking-[-0.02em]">{stat.value}</span>
                <p className="text-xs text-[#6e6e73] mt-0.5">{stat.label}</p>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 py-16 sm:py-20">
        <FadeInView>
          <h2 className="text-[32px] sm:text-[40px] font-bold text-[#1d1d1f] tracking-[-0.03em] text-center mb-2">Shop by Category</h2>
          <p className="text-[#6e6e73] text-center mb-10 text-sm">Find what you're looking for</p>
        </FadeInView>
        <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat, i) => (
            <StaggerItem key={i}>
              <Link to="/products">
                <div className="bg-[#f5f5f7] rounded-2xl p-6 text-center cursor-pointer hover:bg-[#e8e8ed] transition-colors duration-300">
                  <span className="text-3xl mb-3 block">{cat.emoji}</span>
                  <span className="text-xs font-medium text-[#1d1d1f]">{cat.name}</span>
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Featured Products */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pb-16 sm:pb-20">
        <FadeInView>
          <h2 className="text-[32px] sm:text-[40px] font-bold text-[#1d1d1f] tracking-[-0.03em] text-center mb-2">Featured Products</h2>
          <p className="text-[#6e6e73] text-center mb-10 text-sm">Handpicked for you</p>
        </FadeInView>
        {featured.length > 0 ? (
          <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-4 gap-y-8">
            {featured.map(product => (
              <StaggerItem key={product.id}><ProductCard product={product} /></StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <div className="text-center py-24">
            <p className="text-[#6e6e73]">No products yet. Be the first seller on ShopNest!</p>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="max-w-[1200px] mx-auto px-5 sm:px-8 pb-20">
        <FadeInView>
          <div className="relative overflow-hidden rounded-3xl bg-[#1d1d1f] p-10 sm:p-14 text-white">
            <div className="relative z-10 max-w-lg">
              <h2 className="text-[32px] sm:text-[40px] font-bold mb-3 tracking-[-0.03em] leading-tight">Start Selling Today</h2>
              <p className="text-[#a1a1a6] mb-8 text-sm leading-relaxed">Create your online store in minutes. List products and reach customers worldwide.</p>
              <Link to="/auth">
                <MagneticButton className="inline-flex items-center gap-2 bg-[#0071e3] text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-[#0077ED] transition-colors">
                  Get Started <ArrowRight className="w-4 h-4" />
                </MagneticButton>
              </Link>
            </div>
            <div className="absolute -top-20 -right-20 w-72 h-72 bg-[#0071e3]/20 rounded-full blur-3xl" />
            <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-[#5856d6]/20 rounded-full blur-3xl" />
          </div>
        </FadeInView>
      </section>
    </PageTransition>
  )
}

function ErrorBoundaryWebGL({ children }) {
  const [error, setError] = useState(false)
  if (error) return null
  return <ErrorBoundaryImpl onError={() => setError(true)}>{children}</ErrorBoundaryImpl>
}

import { Component } from 'react'
class ErrorBoundaryImpl extends Component {
  state = { error: false }
  static getDerivedStateFromError() { return { error: true } }
  componentDidCatch() { this.props.onError?.() }
  render() { return this.state.error ? null : this.props.children }
}
