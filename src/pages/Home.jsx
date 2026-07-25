import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import ProductCard from '../components/ProductCard'
import SideRays from '../components/SideRays'
import { PageTransition, FadeInView, StaggerContainer, StaggerItem, MagneticButton } from '../components/Animations'
import { ArrowRight, Sparkles, Shield, Truck, Headphones, ChevronRight, Star, Zap } from 'lucide-react'

const stats = [
  { value: '10K+', label: 'Products' },
  { value: '5K+', label: 'Sellers' },
  { value: '50K+', label: 'Happy Customers' },
  { value: '4.9', label: 'Avg Rating', icon: Star },
]

const categories = [
  { name: 'Electronics', emoji: '💻', color: 'from-blue-500 to-cyan-400' },
  { name: 'Audio', emoji: '🎧', color: 'from-purple-500 to-pink-400' },
  { name: 'Fashion', emoji: '👟', color: 'from-orange-500 to-amber-400' },
  { name: 'Home', emoji: '🏠', color: 'from-emerald-500 to-teal-400' },
  { name: 'Sports', emoji: '⚽', color: 'from-red-500 to-rose-400' },
  { name: 'Beauty', emoji: '✨', color: 'from-pink-500 to-fuchsia-400' },
]

export default function Home() {
  const [featured, setFeatured] = useState([])

  useEffect(() => {
    supabase.from('products').select('*').limit(8).order('created_at', { ascending: false }).then(({ data }) => setFeatured(data || []))
  }, [])

  return (
    <PageTransition>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950" style={{ height: '650px' }}>
        <SideRays speed={2} rayColor1="#6366f1" rayColor2="#a855f7" intensity={1.8} spread={2.5} origin="top-right" tilt={5} saturation={1.8} blend={0.7} falloff={1.8} opacity={0.9} />
        <div className="absolute inset-0 z-10 flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
            <div className="max-w-3xl">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.1 }}
                className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/10 rounded-full px-5 py-2 mb-8"
              >
                <Zap className="w-4 h-4 text-amber-400" />
                <span className="text-sm text-white/80 font-medium">New collections dropping weekly</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 40 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.2 }}
                className="text-5xl sm:text-6xl lg:text-8xl font-black text-white leading-[0.95] tracking-tight mb-6"
              >
                Find things
                <br />
                <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  you'll love.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.35 }}
                className="text-lg sm:text-xl text-slate-400 mb-10 max-w-xl leading-relaxed"
              >
                A curated marketplace of premium products from independent sellers around the world.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.5 }}
                className="flex flex-wrap gap-4"
              >
                <Link to="/products">
                  <MagneticButton className="inline-flex items-center gap-2 bg-white text-slate-900 px-8 py-4 rounded-2xl font-bold text-base hover:bg-slate-100 transition-colors shadow-lg shadow-white/10">
                    Browse Products <ArrowRight className="w-5 h-5" />
                  </MagneticButton>
                </Link>
                <Link to="/auth">
                  <MagneticButton className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 text-white px-8 py-4 rounded-2xl font-bold text-base hover:bg-white/20 transition-colors">
                    Start Selling
                  </MagneticButton>
                </Link>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Floating particles */}
        <div className="absolute inset-0 z-[2] pointer-events-none overflow-hidden">
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1 h-1 rounded-full bg-white/20"
              style={{ left: `${15 + i * 15}%`, top: `${20 + (i % 3) * 25}%` }}
              animate={{
                y: [-20, 20, -20],
                opacity: [0.2, 0.6, 0.2],
              }}
              transition={{
                duration: 3 + i * 0.5,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: i * 0.3,
              }}
            />
          ))}
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 divide-x divide-slate-100">
            {stats.map((stat, i) => (
              <StaggerItem key={i} className="py-6 px-4 text-center">
                <div className="flex items-center justify-center gap-1">
                  <span className="text-2xl font-black text-slate-900">{stat.value}</span>
                  {stat.icon && <Star className="w-5 h-5 fill-amber-400 text-amber-400" />}
                </div>
                <p className="text-sm text-slate-500 mt-1">{stat.label}</p>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <FadeInView>
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Shop by Category</h2>
              <p className="text-slate-500 mt-1">Find what you're looking for</p>
            </div>
            <Link to="/products" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </FadeInView>

        <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map((cat, i) => (
            <StaggerItem key={i}>
              <Link to="/products">
                <motion.div
                  whileHover={{ y: -6, scale: 1.02 }}
                  whileTap={{ scale: 0.97 }}
                  className="bg-white rounded-2xl border border-slate-100 p-5 text-center cursor-pointer group hover:shadow-xl hover:border-slate-200 transition-shadow"
                >
                  <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                    {cat.emoji}
                  </div>
                  <span className="text-sm font-semibold text-slate-700">{cat.name}</span>
                </motion.div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerContainer>
      </section>

      {/* Features */}
      <section className="bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <StaggerContainer className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { icon: Truck, title: 'Free Shipping', desc: 'On orders over $50', color: 'text-blue-500 bg-blue-50' },
              { icon: Shield, title: 'Secure Payment', desc: '100% protected checkout', color: 'text-emerald-500 bg-emerald-50' },
              { icon: Headphones, title: '24/7 Support', desc: 'Always here to help', color: 'text-purple-500 bg-purple-50' },
              { icon: Sparkles, title: 'Curated Quality', desc: 'Hand-picked products', color: 'text-amber-500 bg-amber-50' },
            ].map((item, i) => (
              <StaggerItem key={i} className="flex items-center gap-4">
                <motion.div
                  whileHover={{ rotate: 10, scale: 1.1 }}
                  className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${item.color}`}
                >
                  <item.icon className="w-6 h-6" />
                </motion.div>
                <div>
                  <p className="text-sm font-bold text-slate-900">{item.title}</p>
                  <p className="text-xs text-slate-500">{item.desc}</p>
                </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <FadeInView>
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Featured Products</h2>
              <p className="text-slate-500 mt-1">Handpicked for you</p>
            </div>
            <Link to="/products" className="hidden sm:inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700">
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </FadeInView>

        {featured.length > 0 ? (
          <StaggerContainer className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {featured.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard product={product} />
              </StaggerItem>
            ))}
          </StaggerContainer>
        ) : (
          <FadeInView>
            <div className="text-center py-24 bg-white rounded-2xl border border-slate-100">
              <Sparkles className="w-12 h-12 text-slate-200 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-slate-900 mb-1">No products yet</h3>
              <p className="text-slate-500">Be the first seller on PraiseEkhator!</p>
            </div>
          </FadeInView>
        )}
      </section>

      {/* CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <FadeInView>
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 p-8 sm:p-12 text-white"
          >
            <div className="absolute inset-0 opacity-20">
              <div className="absolute -top-20 -right-20 w-64 h-64 bg-white rounded-full blur-3xl" />
              <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-white rounded-full blur-3xl" />
            </div>
            <div className="relative z-10 max-w-xl">
              <h2 className="text-3xl sm:text-4xl font-black mb-4">Start Selling Today</h2>
              <p className="text-white/80 mb-8 text-lg">Join thousands of sellers on PraiseEkhator. List your products and reach customers worldwide.</p>
              <Link to="/auth">
                <MagneticButton className="inline-flex items-center gap-2 bg-white text-slate-900 px-8 py-4 rounded-2xl font-bold hover:bg-slate-100 transition-colors shadow-lg">
                  Get Started <ArrowRight className="w-5 h-5" />
                </MagneticButton>
              </Link>
            </div>
          </motion.div>
        </FadeInView>
      </section>
    </PageTransition>
  )
}
