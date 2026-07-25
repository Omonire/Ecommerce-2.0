import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ErrorBoundary from './ErrorBoundary'
import SolarFlareLoader from './SolarFlareLoader'

function SplashFallback() {
  return (
    <div className="flex flex-col items-center justify-center gap-4">
      <div className="w-16 h-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin" />
    </div>
  )
}

export default function SplashScreen({ onComplete }) {
  const [show, setShow] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setShow(false)
      setTimeout(() => onComplete?.(), 600)
    }, 2800)
    return () => clearTimeout(timer)
  }, [onComplete])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.05, filter: 'blur(12px)' }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
          className="fixed inset-0 z-[99999] flex flex-col items-center justify-center bg-slate-950"
        >
          <ErrorBoundary fallback={<SplashFallback />}>
            <SolarFlareLoader
              label=""
              colors={['#6366f1', '#a855f7', '#c084fc']}
              intensity={1.2}
              speed={1.2}
              minHeight={200}
            />
          </ErrorBoundary>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.8 }}
            className="mt-6 text-center"
          >
            <h1 className="text-3xl font-black text-white tracking-tight">
              Shop<span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Nest</span>
            </h1>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: '120px' }}
              transition={{ delay: 1, duration: 1.5, ease: 'easeInOut' }}
              className="h-0.5 bg-gradient-to-r from-indigo-500 to-purple-500 mx-auto mt-3 rounded-full"
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
