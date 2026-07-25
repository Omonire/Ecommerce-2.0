import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useCart } from '../hooks/useCart'
import { ShoppingCart, User, LogOut, Menu, X, Heart } from 'lucide-react'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Navbar() {
  const { user, signOut } = useAuth()
  const { cartCount } = useCart()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()
  const isActive = (path) => location.pathname === path

  return (
    <header className="sticky top-0 z-50 backdrop-blur-2xl bg-white/72 border-b border-black/[0.04]">
      <nav className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="flex items-center justify-between h-12">
          <Link to="/" className="flex items-center gap-1 group">
            <span className="text-[17px] font-semibold tracking-[-0.02em] text-[#1d1d1f]">ShopNest</span>
          </Link>

          <div className="hidden md:flex items-center gap-7">
            {[
              { to: '/', label: 'Home' },
              { to: '/products', label: 'Products' },
              ...(user ? [{ to: '/dashboard', label: 'Dashboard' }, { to: '/profile', label: 'Profile' }] : [])
            ].map(link => (
              <Link key={link.to} to={link.to} className={`text-xs font-medium transition-colors ${isActive(link.to) ? 'text-[#1d1d1f]' : 'text-[#6e6e73] hover:text-[#1d1d1f]'}`}>
                {link.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-4">
            {user ? (
              <>
                <Link to="/wishlist" className="text-[#6e6e73] hover:text-[#1d1d1f] transition-colors">
                  <Heart className="w-4 h-4" />
                </Link>
                <Link to="/cart" className="relative text-[#6e6e73] hover:text-[#1d1d1f] transition-colors">
                  <ShoppingCart className="w-4 h-4" />
                  <AnimatePresence>
                    {cartCount > 0 && (
                      <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} className="absolute -top-1.5 -right-2 bg-[#0071e3] text-white text-[9px] font-semibold rounded-full min-w-[15px] h-[15px] flex items-center justify-center px-1">
                        {cartCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Link>
                <div className="w-px h-3 bg-[#d2d2d7]" />
                <Link to="/profile" className="w-6 h-6 bg-[#0071e3] rounded-full flex items-center justify-center text-white text-[10px] font-semibold">
                  {user.email?.[0]?.toUpperCase()}
                </Link>
                <button onClick={signOut} className="text-[#6e6e73] hover:text-[#e30000] transition-colors">
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </>
            ) : (
              <Link to="/auth" className="text-xs font-medium text-[#0071e3] hover:text-[#0077ED] transition-colors">
                Sign In
              </Link>
            )}
          </div>

          <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden p-1.5 text-[#1d1d1f]">
            {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.28, 0.11, 0.32, 1] }}
              className="md:hidden overflow-hidden"
            >
              <div className="py-3 space-y-0.5 border-t border-[#d2d2d7]/50">
                <Link to="/" onClick={() => setMobileOpen(false)} className="block px-1 py-2.5 text-sm text-[#1d1d1f]">Home</Link>
                <Link to="/products" onClick={() => setMobileOpen(false)} className="block px-1 py-2.5 text-sm text-[#1d1d1f]">Products</Link>
                {user && <>
                  <Link to="/dashboard" onClick={() => setMobileOpen(false)} className="block px-1 py-2.5 text-sm text-[#1d1d1f]">Dashboard</Link>
                  <Link to="/profile" onClick={() => setMobileOpen(false)} className="block px-1 py-2.5 text-sm text-[#1d1d1f]">Profile</Link>
                  <Link to="/cart" onClick={() => setMobileOpen(false)} className="block px-1 py-2.5 text-sm text-[#1d1d1f]">Cart ({cartCount})</Link>
                </>}
                {user ? (
                  <button onClick={() => { signOut(); setMobileOpen(false) }} className="block w-full text-left px-1 py-2.5 text-sm text-[#e30000]">Sign Out</button>
                ) : (
                  <Link to="/auth" onClick={() => setMobileOpen(false)} className="block px-1 py-2.5 text-sm text-[#0071e3]">Sign In</Link>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>
    </header>
  )
}
