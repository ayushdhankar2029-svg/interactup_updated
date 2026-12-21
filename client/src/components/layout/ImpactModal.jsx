import { useEffect } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { Award, Layers, X } from 'lucide-react'

/**
 * Preserved #impact-showcase-modal opened by #sidebar-nav-impact on interactup.in
 * (and "Our Impact" button in Home Lounge). Full content queued for Phase 2.
 */
export function ImpactModal({ open, onClose }) {
  const reduce = useReducedMotion()

  useEffect(() => {
    if (!open) return undefined
    const onKey = (e) => {
      if (e.key === 'Escape') onClose()
    }
    document.body.style.overflow = 'hidden'
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <div
          id="impact-showcase-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="impact-modal-title"
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.2 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/50 backdrop-blur-sm"
            aria-hidden
          />

          <motion.div
            id="impact-modal-scroll-body"
            initial={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            animate={reduce ? { opacity: 1 } : { opacity: 1, scale: 1, y: 0 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.96, y: 12 }}
            transition={
              reduce
                ? { duration: 0 }
                : { type: 'spring', stiffness: 340, damping: 30 }
            }
            className="glass-panel relative z-10 max-h-[85svh] w-full max-w-lg overflow-y-auto rounded-3xl p-6 sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--iu-primary-soft)] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--iu-primary)]">
                  <Layers size={12} aria-hidden />
                  Phase 2 · Modal Target Preserved
                </span>
                <h2
                  id="impact-modal-title"
                  className="inline-flex items-center gap-2 font-display text-2xl font-bold text-[var(--iu-ink)]"
                >
                  <Award size={22} className="text-[var(--iu-secondary-text)]" aria-hidden />
                  Impact &amp; Brand
                </h2>
              </div>

              <button
                id="btn-close-impact-modal"
                type="button"
                onClick={onClose}
                aria-label="Close Impact & Brand modal"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--iu-border-subtle)] bg-[var(--iu-surface)] text-[var(--iu-ink)] transition-colors hover:border-[var(--iu-primary)] cursor-pointer"
              >
                <X size={17} aria-hidden />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--iu-muted)]">
              On <strong className="text-[var(--iu-ink)]">interactup.in</strong>, clicking{' '}
              <code className="text-[var(--iu-secondary-text)]">Impact &amp; Brand</code> opens{' '}
              <code className="text-[var(--iu-secondary-text)]">#impact-showcase-modal</code> as a
              dialog rather than navigating to a separate view. Full showcase content is queued
              for Phase 2 once dynamic/runtime data is verified.
            </p>

            <div className="mt-6 flex justify-end border-t border-[var(--iu-border-subtle)] pt-4">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[var(--iu-primary)] px-5 py-2 text-xs font-semibold text-[var(--iu-primary-fg)] transition-opacity hover:opacity-95 cursor-pointer"
              >
                Close Preview
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  )
}

export default ImpactModal
