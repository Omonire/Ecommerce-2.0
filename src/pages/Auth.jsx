import { useState } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useToast } from '../components/FluxToastStack'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { LogIn, UserPlus, Mail, Lock, ArrowRight, Eye, EyeOff } from 'lucide-react'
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
    if (error) {
      toastError('Authentication failed', error.message)
    } else {
      success(isSignUp ? 'Account created!' : 'Welcome back!', isSignUp ? 'Your account is ready.' : 'You have been signed in.')
      navigate('/')
    }
    setLoading(false)
  }

  return (
    <PageTransition>
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <FadeInView>
            <div className="text-center mb-8">
              <motion.h1
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20 }}
                className="text-3xl font-black text-slate-900 mb-2"
              >
                {isSignUp ? 'Create your account' : 'Welcome back'}
              </motion.h1>
              <p className="text-slate-500">
                {isSignUp ? 'Join PraiseEkhator and start selling' : 'Sign in to your account'}
              </p>
            </div>
          </FadeInView>

          <FadeInView delay={0.15}>
            <motion.div
              whileHover={{ boxShadow: '0 20px 60px rgba(0,0,0,0.08)' }}
              className="bg-white rounded-3xl border border-slate-100 shadow-lg shadow-slate-100/50 p-8"
            >
              <form onSubmit={handleSubmit} className="space-y-5">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input type="email" value={email} onChange={e => setEmail(e.target.value)} required placeholder="you@example.com" className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400" />
                  </div>
                </motion.div>
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}>
                  <label className="block text-sm font-bold text-slate-700 mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                    <input type={showPassword ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required minLength={6} placeholder="Min 6 characters" className="w-full pl-12 pr-12 py-3.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400" />
                    <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </motion.div>
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                  <motion.button
                    type="submit"
                    disabled={loading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3.5 rounded-xl font-bold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 transition-all flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        {isSignUp ? <><UserPlus className="w-4 h-4" /> Create Account</> : <><LogIn className="w-4 h-4" /> Sign In</>}
                      </>
                    )}
                  </motion.button>
                </motion.div>
              </form>
            </motion.div>
          </FadeInView>

          <FadeInView delay={0.3}>
            <p className="text-center mt-6 text-sm text-slate-500">
              {isSignUp ? 'Already have an account?' : "Don't have an account?"}{' '}
              <motion.button
                whileHover={{ scale: 1.05 }}
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-indigo-600 font-bold hover:text-indigo-700 transition-colors"
              >
                {isSignUp ? 'Sign in' : 'Sign up'}
              </motion.button>
            </p>
          </FadeInView>
        </div>
      </div>
    </PageTransition>
  )
}
