import { motion, useReducedMotion } from 'motion/react'

export const ORVELLE_EASE = [0.16, 1, 0.3, 1]

export function Reveal({ children, delay = 0, y = 20, className }) {
  const reduce = useReducedMotion()

  if (reduce) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.72, delay, ease: ORVELLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

export default Reveal
