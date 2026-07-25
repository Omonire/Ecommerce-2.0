import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { ShoppingCart, User, LogOut, Store, Menu, X, Heart } from 'lucide-react'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const { cartCount } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const isActive = (path) => location.pathname === path

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/80 border-b border-slate-100">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2.5 group">
            <motion.div whileHover={{ rotate: 10, scale: 1.1 }} className="w-9 h-9 bg-slate-900 rounded-xl flex items-center justify-center transition-transform">
              <Store className="w-5 h-5 text-white" />
            </motion.div>
            <span className="text-lg font-black tracking-tight text-slate-900">PraiseEkhator</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {[
              { to: '/', label: 'Home' },
              { to: '/products', label: 'Products' },
              ...(user ? [{ to: '/dashboard', label: 'Dashboard' }, { to: '/profile', label: 'Profile' }] : [])
            ].map(link => (
              <Link key={link.to} to={link.to} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${isActive(link.to) ? 'bg-slate-900 text-white shadow-lg shadow-slate-900/20' : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'}`}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {user ? (
              <>
                <Link to="/wishlist" className="p-2.5 rounded-xl hover:bg-slate-100 transition-colors text-slate-600 hover:text-red-500">
                  <Heart className="w-5 h-5" />
                </Link>
                <Link to="/cart" className="relative p-2.5 rounded-xl hover:bg-slate-100 transition-colors text-slate-600 hover:text-slate-900">
                  <ShoppingCart className="w-5 h-5" />
                  <AnimatePresence>
                    {cartCount > 0 && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -top-0.5 -right-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 text-white text-[10px] font-bold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1 shadow-lg shadow-indigo-500/30">
                        {cartCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
                <div className="w-px h-6 bg-slate-200 mx-1" />
                <Link to="/profile">
                  <motion.div whileHover={{ scale: 1.1 }} className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-indigo-500/20">
                    {user.email?.[0]?.toUpperCase()}
                  </motion.div>
                </Link>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }} onClick={signOut} className="p-2 text-slate-400 hover:text-red-500 rounded-xl hover:bg-red-50 transition-all">
                  <LogOut className="w-4 h-4" />
                </motion.button>
              </>
            ) : (
              <Link to="/auth">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="inline-flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-indigo-500/25">
                  <User className="w-4 h-4" /> Sign In
                </motion.button>
              </Link>
            )}
          </div>

          <motion.button whileTap={{ scale: 0.9 }} onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-2 rounded-xl hover:bg-slate-100">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </motion.button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="md:hidden overflow-hidden"
            >
              <div className="pb-4 space-y-1">
                <Link to="/" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-100">Home</Link>
                <Link to="/products" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-100">Products</Link>
                {user && <>
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-100">Dashboard</Link>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-100">Profile</Link>
                  <Link to="/wishlist" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-100">Wishlist</Link>
                  <Link to="/cart" onClick={() => setMobileOpen(false)} className="block px-4 py-2.5 rounded-xl text-sm font-bold hover:bg-slate-100">Cart ({cartCount})</Link>
                </>}
                {user ? (
                  <button onClick={() => { signOut(); setMobileOpen(false) }} className="block w-full text-left px-4 py-2.5 rounded-xl text-sm font-bold text-red-500 hover:bg-red-50">Sign Out</button>
                ) : (
                  <Link to="/auth" onClick={() => setMobileOpen(false)} className="block mx-4 mt-2 text-center bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-lg">Sign In</Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}
