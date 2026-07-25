import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="bg-[#f5f5f7] border-t border-[#d2d2d7]/40 mt-auto">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8 py-10">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="text-base font-semibold text-[#1d1d1f] tracking-[-0.02em]">ShopNest</Link>
            <p className="text-xs text-[#6e6e73] leading-relaxed mt-2 max-w-[200px]">
              A beautiful online store builder for independent sellers.
            </p>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#1d1d1f] mb-3 uppercase tracking-wider">Shop</h4>
            <ul className="space-y-2 text-xs text-[#6e6e73]">
              <li><Link to="/products" className="hover:text-[#0071e3] transition-colors">All Products</Link></li>
              <li><span className="cursor-pointer hover:text-[#0071e3] transition-colors">Categories</span></li>
              <li><span className="cursor-pointer hover:text-[#0071e3] transition-colors">Deals</span></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#1d1d1f] mb-3 uppercase tracking-wider">Sell</h4>
            <ul className="space-y-2 text-xs text-[#6e6e73]">
              <li><Link to="/auth" className="hover:text-[#0071e3] transition-colors">Start Selling</Link></li>
              <li><Link to="/dashboard" className="hover:text-[#0071e3] transition-colors">Seller Dashboard</Link></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xs font-semibold text-[#1d1d1f] mb-3 uppercase tracking-wider">Support</h4>
            <ul className="space-y-2 text-xs text-[#6e6e73]">
              <li><span className="cursor-pointer hover:text-[#0071e3] transition-colors">Help Center</span></li>
              <li><span className="cursor-pointer hover:text-[#0071e3] transition-colors">Contact Us</span></li>
              <li><span className="cursor-pointer hover:text-[#0071e3] transition-colors">Privacy Policy</span></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#d2d2d7]/60 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-[#6e6e73]">&copy; 2026 ShopNest. All rights reserved.</p>
          <p className="text-xs text-[#86868b]">
            Built by <a href="https://github.com/omonire" target="_blank" rel="noopener noreferrer" className="text-[#0071e3] hover:underline">Omonire</a>
          </p>
        </div>
      </div>
    </footer>
  )
}
