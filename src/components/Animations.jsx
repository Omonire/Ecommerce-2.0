import { motion } from 'framer-motion'

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.28, 0.11, 0.32, 1] },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.25 },
  },
}

const childVariants = {
  initial: { opacity: 0, y: 20 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.28, 0.11, 0.32, 1] },
  },
}

export function PageTransition({ children, className = '' }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={className}
    >
      {children}
    </motion.div>
  )
}

export function FadeInView({ children, delay = 0, className = '', ...props }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.28, 0.11, 0.32, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function StaggerContainer({ children, className = '', ...props }) {
  return (
    <motion.div
      variants={{
        animate: { transition: { staggerChildren: 0.05 } },
      }}
      initial="initial"
      animate="animate"
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function StaggerItem({ children, className = '', ...props }) {
  return (
    <motion.div
      variants={childVariants}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function ScaleOnHover({ children, className = '', ...props }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.3, ease: [0.28, 0.11, 0.32, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function SlideIn({ children, direction = 'left', delay = 0, className = '', ...props }) {
  const dirMap = {
    left: { x: -40 },
    right: { x: 40 },
    up: { y: 40 },
    down: { y: -40 },
  }
  return (
    <motion.div
      initial={{ opacity: 0, ...dirMap[direction] }}
      animate={{ opacity: 1, x: 0, y: 0 }}
      transition={{ duration: 0.6, delay, ease: [0.28, 0.11, 0.32, 1] }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  )
}

export function MagneticButton({ children, className = '', ...props }) {
  const handleMouseMove = (e) => {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    const x = e.clientX - rect.left - rect.width / 2
    const y = e.clientY - rect.top - rect.height / 2
    el.style.transform = `translate(${x * 0.1}px, ${y * 0.1}px)`
  }

  const handleMouseLeave = (e) => {
    e.currentTarget.style.transform = 'translate(0px, 0px)'
  }

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      transition={{ duration: 0.2 }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={className}
      style={{ transition: 'transform 0.3s cubic-bezier(0.28, 0.11, 0.32, 1)' }}
      {...props}
    >
      {children}
    </motion.button>
  )
}

export { pageVariants, childVariants }
