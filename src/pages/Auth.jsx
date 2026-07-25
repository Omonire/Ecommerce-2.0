import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../components/FluxToastStack'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff } from 'lucide-react'
import { PageTransition, FadeInView } from '../components/Animations'

export default function Auth() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSignUp, setIsSignUp] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const { signIn, signUp } = useAuth()
  const { success, error: toastError } = useToast()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const { error } = isSignUp ? await signUp(email, password) : await signIn(email, password)
    if (error) { toastError('Authentication failed', error.message) }
    else { success(isSignUp ? 'Account created!' : 'Welcome back!', isSignUp ? 'Your account is ready.' : 'You have been signed in.'); navigate('/') }
    setLoading(false)
  }

  return (
    <PageTransition>
      <div className="min-h-[80vh] flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-[400px]">
          <FadeInView>
            <div className="text-center mb-8">
              <h1 className="text-[32px] font-bold text-[#1d1d1f] tracking-[-0.03em] mb-1">
                {isSignUp ? 'Create your account' : 'Welcome back'}
              </h1>
              <p className="text-sm text-[#6e6e73]">
                {isSignUp ? 'Join ShopNest and start selling' : 'Sign in to your account'}
              </p>
            </div>
          </FadeInView>

          <FadeInView delay={0.15}>
            <div className="bg-[#f5f5f7] rounded-3xl p-8">
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-medium text-[#6e6e73] uppercase tracking-wider mb-1.5">Email</label>
                  <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" className="w-full px-4 py-3 bg-white border border-[#d2d2d7]/60 rounded-xl text-sm focus:ring-2 focus:ring-[#0071e3] outline-none transition-all placeholder:text-[#86868b]" />
                </div>
                <div>
                  <label className="block text-[11px] font-medium text-[#6e6e73] uppercase tracking-wider mb-1.5">Password</label>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={6} placeholder="Min 6 characters" className="w-full px-4 py-3 bg-white border border-[#d2d2d7]/60 rounded-xl text-sm focus:ring-2 focus:ring-[#0071e3] outline-none transition-all placeholder:text-[#86868b] pr-10" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#86868b] hover:text-[#6e6e73] transition-colors">
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
                <motion.button
                  type="submit"
                  disabled={loading}
                  whileTap={{ scale: 0.98 }}
                  className="w-full bg-[#0071e3] text-white py-3 rounded-xl text-sm font-medium hover:bg-[#0077ED] disabled:opacity-40 transition-all flex items-center justify-center gap-2 mt-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    isSignUp ? 'Create Account' : 'Sign In'
                  )}
                </motion.button>
              </form>
            </div>
          </FadeInView>

          <FadeInView delay={0.3}>
            <p className="text-center mt-5 text-sm text-[#6e6e73]">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <button onClick={() => setIsSignUp(!isSignUp)} className="text-[#0071e3] font-medium hover:underline">
                {isSignUp ? 'Sign in' : 'Sign up'}
              </button>
            </p>
          </FadeInView>
        </div>
      </div>
    </PageTransition>
  )
}
