import { Store } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-white border-t border-slate-100 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
                <Store className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-slate-900">PraiseEkhator</span>
            </Link>
            <p className="text-sm text-slate-500 leading-relaxed">
              A curated marketplace of premium products from independent sellers.
            </p>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 mb-3">Shop</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link to="/products" className="hover:text-slate-900 transition-colors">All Products</Link></li>
              <li><span className="hover:text-slate-900 transition-colors cursor-pointer">Categories</span></li>
              <li><span className="hover:text-slate-900 transition-colors cursor-pointer">Deals</span></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 mb-3">Sell</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><Link to="/auth" className="hover:text-slate-900 transition-colors">Start Selling</Link></li>
              <li><Link to="/dashboard" className="hover:text-slate-900 transition-colors">Seller Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 mb-3">Support</h4>
            <ul className="space-y-2 text-sm text-slate-500">
              <li><span className="hover:text-slate-900 transition-colors cursor-pointer">Help Center</span></li>
              <li><span className="hover:text-slate-900 transition-colors cursor-pointer">Contact Us</span></li>
              <li><span className="hover:text-slate-900 transition-colors cursor-pointer">Privacy Policy</span></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-slate-100 mt-8 pt-8 text-center text-sm text-slate-400 space-y-1">
          <p>&copy; 2026 PraiseEkhator. All rights reserved.</p>
          <p className="text-slate-500 font-medium">Built by Osaiomwan Ekhator Praise, JSS 2.</p>
        </div>
      </div>
    </footer>
  )
}
