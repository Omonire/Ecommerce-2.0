import { useState, useCallback, createContext, useContext, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Info, CheckCircle2, AlertTriangle, XCircle, X } from 'lucide-react'
import './FluxToastStack.css'

const ToastContext = createContext(null)

let toastId = 0

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const timerRefs = useRef({})

  const addToast = useCallback(({ title, message, variant = 'info', duration = 5000 }) => {
    const id = ++toastId
    setToasts(prev => [...prev, { id, title, message, variant, duration }])
    if (duration > 0) {
      timerRefs.current[id] = setTimeout(() => {
        removeToast(id)
      }, duration)
    }
    return id
  }, [])

  const removeToast = useCallback((id) => {
    if (timerRefs.current[id]) {
      clearTimeout(timerRefs.current[id])
      delete timerRefs.current[id]
    }
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  const toast = useCallback((title, message, opts) => addToast({ title, message, ...opts }), [addToast])
  const success = useCallback((title, message, opts) => addToast({ title, message, variant: 'success', ...opts }), [addToast])
  const warning = useCallback((title, message, opts) => addToast({ title, message, variant: 'warning', ...opts }), [addToast])
  const error = useCallback((title, message, opts) => addToast({ title, message, variant: 'error', duration: 8000, ...opts }), [addToast])

  useEffect(() => {
    return () => {
      Object.values(timerRefs.current).forEach(clearTimeout)
    }
  }, [])

  return (
    <ToastContext.Provider value={{ toast, success, warning, error, removeToast }}>
      {children}
      {createPortal(
        <FluxToastStack toasts={toasts} onDismiss={removeToast} />,
        document.body
      )}
    </ToastContext.Provider>
  )
}

export const useToast = () => {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}

const iconMap = {
  info: Info,
  success: CheckCircle2,
  warning: AlertTriangle,
  error: XCircle,
}

const variants = {
  initial: { opacity: 0, x: 80, scale: 0.85, filter: 'blur(8px)' },
  animate: {
    opacity: 1,
    x: 0,
    scale: 1,
    filter: 'blur(0px)',
    transition: {
      type: 'spring',
      stiffness: 400,
      damping: 30,
      mass: 0.8,
    },
  },
  exit: {
    opacity: 0,
    x: 120,
    scale: 0.7,
    filter: 'blur(12px)',
    transition: {
      type: 'spring',
      stiffness: 500,
      damping: 35,
      duration: 0.3,
    },
  },
}

function ToastItem({ toast, onDismiss }) {
  const Icon = iconMap[toast.variant] || Info
  const [progress, setProgress] = useState(100)
  const [isPaused, setIsPaused] = useState(false)
  const startTime = useRef(Date.now())
  const remaining = useRef(toast.duration)

  useEffect(() => {
    if (toast.duration <= 0 || isPaused) return
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime.current
      const pct = Math.max(0, 100 - (elapsed / remaining.current) * 100)
      setProgress(pct)
      if (pct <= 0) clearInterval(interval)
    }, 50)
    return () => clearInterval(interval)
  }, [toast.duration, isPaused])

  const pause = () => {
    setIsPaused(true)
    remaining.current = remaining.current - (Date.now() - startTime.current)
  }

  const resume = () => {
    startTime.current = Date.now()
    setIsPaused(false)
  }

  const timeAgo = 'Just now'

  return (
    <motion.div
      layout
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`toast toast-${toast.variant}`}
      onMouseEnter={pause}
      onMouseLeave={resume}
      onClick={() => onDismiss(toast.id)}
    >
      <div className="toast-glow" />
      <div className="toast-content">
        <div className="toast-icon">
          <Icon className="w-5 h-5" />
        </div>
        <div className="toast-text">
          <div className="toast-title">{toast.title}</div>
          {toast.message && <div className="toast-message">{toast.message}</div>}
          <div className="toast-time">{timeAgo}</div>
        </div>
        <button
          className="toast-close"
          onClick={(e) => { e.stopPropagation(); onDismiss(toast.id) }}
          aria-label="Dismiss"
        >
          <X className="w-3 h-3" />
        </button>
      </div>
      {toast.duration > 0 && (
        <motion.div
          className="toast-progress"
          initial={{ width: '100%' }}
          animate={{ width: `${progress}%` }}
          transition={{ ease: 'linear', duration: 0.05 }}
        />
      )}
    </motion.div>
  )
}

function FluxToastStack({ toasts, onDismiss }) {
  return (
    <div className="toast-stack">
      <AnimatePresence mode="popLayout">
        {toasts.map((toast, i) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            onDismiss={onDismiss}
          />
        ))}
      </AnimatePresence>
    </div>
  )
}

export default FluxToastStack
