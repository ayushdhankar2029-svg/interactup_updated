import { lazy, Suspense, useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { Sidebar } from '@/components/layout/Sidebar'
import { TeamLoginModal } from '@/components/layout/TeamLoginModal'
import { ImpactModal } from '@/components/layout/ImpactModal'
import { HomeLounge } from '@/components/home/HomeLounge'
import { PhasePreview } from '@/components/home/PhasePreview'
import { loadPublicHomeData } from '@/services/interactupAdapter'
import { EXTERNAL_LINKS, SIDEBAR_NAV_ITEMS } from '@/data/mockPublicData'
import { useScrollTo } from '@/hooks/useScrollTo'
import { useTheme } from '@/hooks/useTheme'

const SpeakBoothPage = lazy(() => import('@/pages/inner/SpeakBoothPage'))
const MatchmakerPage = lazy(() => import('@/pages/inner/MatchmakerPage'))
const StreakArenaPage = lazy(() => import('@/pages/inner/StreakArenaPage'))
const ImmersionPage = lazy(() => import('@/pages/inner/ImmersionPage'))
const AnnouncementsPage = lazy(() => import('@/pages/inner/AnnouncementsPage'))
const CommitteePage = lazy(() => import('@/pages/inner/CommitteePage'))
const StartupLaunchPage = lazy(() => import('@/pages/inner/StartupLaunchPage'))
const MindNutrientsPage = lazy(() => import('@/pages/inner/MindNutrientsPage'))
const GalleryPage = lazy(() => import('@/pages/inner/GalleryPage'))

function PageFallback() {
  return (
    <div className="flex min-h-[70svh] items-center justify-center px-5 pt-24">
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--iu-border-subtle)] border-t-[var(--iu-primary)] motion-reduce:hidden" />
    </div>
  )
}

export function Home() {
  const { theme, toggleTheme } = useTheme()
  const reduce = useReducedMotion()
  const [activeView, setActiveView] = useState('home')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [loginOpen, setLoginOpen] = useState(false)
  const [impactOpen, setImpactOpen] = useState(false)
  const [homeData, setHomeData] = useState(null)
  const scrollTo = useScrollTo()

  useEffect(() => {
    let active = true
    loadPublicHomeData().then((data) => {
      if (active) setHomeData(data)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const syncFromLocation = () => {
      const hash = window.location.hash.replace('#', '')
      if (hash === 'impact') {
        setImpactOpen(true)
        return
      }
      if (hash) {
        const match = SIDEBAR_NAV_ITEMS.find((i) => i.id === hash)
        if (match) {
          setActiveView(match.id)
          return
        }
      }
      // Support verified standalone pathnames from interactup.in
      const pathname = window.location.pathname
      if (pathname === '/booth') setActiveView('booth')
      else if (pathname === '/immersion.html') setActiveView('immersion')
    }
    syncFromLocation()
    window.addEventListener('hashchange', syncFromLocation)
    return () => window.removeEventListener('hashchange', syncFromLocation)
  }, [])

  const handleSelectView = (viewId) => {
    if (viewId === 'impact') {
      setImpactOpen(true)
      return
    }
    setActiveView(viewId)
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `#${viewId}`)
      window.scrollTo({ top: 0, behavior: 'auto' })
    }
  }

  const handleScrollToSection = (selector) => {
    if (activeView !== 'home') {
      setActiveView('home')
      requestAnimationFrame(() => scrollTo(selector, { offset: -64 }))
      return
    }
    scrollTo(selector, { offset: -64 })
  }

  const currentNavItem =
    SIDEBAR_NAV_ITEMS.find((item) => item.id === activeView) ?? SIDEBAR_NAV_ITEMS[0]

  return (
    <div className="min-h-svh bg-[var(--iu-bg)] text-[var(--iu-ink)] transition-colors duration-300">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-[var(--iu-primary)] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-[var(--iu-primary-fg)]"
      >
        Skip to content
      </a>

      <Sidebar
        activeView={activeView}
        drawerOpen={drawerOpen}
        theme={theme}
        onSelectView={handleSelectView}
        onOpenImpactModal={() => setImpactOpen(true)}
        onSetDrawerOpen={setDrawerOpen}
        onToggleTheme={toggleTheme}
        onOpenLogin={() => setLoginOpen(true)}
      />

      <main id="main-content" className="w-full">
        <AnimatePresence mode="wait">
          {activeView === 'home' && homeData ? (
            <motion.div
              key="view-home"
              initial={reduce ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: 0.36, ease: [0.16, 1, 0.3, 1] }
              }
            >
              <HomeLounge
                data={homeData}
                theme={theme}
                onNavigateView={handleSelectView}
                onScrollToSection={handleScrollToSection}
              />
            </motion.div>
          ) : activeView !== 'home' ? (
            <motion.div
              key={`view-${activeView}`}
              initial={reduce ? false : { opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10 }}
              transition={
                reduce
                  ? { duration: 0 }
                  : { duration: 0.36, ease: [0.16, 1, 0.3, 1] }
              }
            >
              <Suspense fallback={<PageFallback />}>
                {activeView === 'booth' ? (
                  <SpeakBoothPage />
                ) : activeView === 'matchmaker' ? (
                  <MatchmakerPage onNavigateView={handleSelectView} />
                ) : activeView === 'streak' ? (
                  <StreakArenaPage />
                ) : activeView === 'immersion' ? (
                  <ImmersionPage />
                ) : activeView === 'announcements' ? (
                  <AnnouncementsPage />
                ) : activeView === 'committee' ? (
                  <CommitteePage />
                ) : activeView === 'startup' ? (
                  <StartupLaunchPage />
                ) : activeView === 'nutrients' ? (
                  <MindNutrientsPage />
                ) : activeView === 'gallery' ? (
                  <GalleryPage />
                ) : (
                  <PhasePreview
                    item={currentNavItem}
                    onBackHome={() => handleSelectView('home')}
                  />
                )}
              </Suspense>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </main>

      <footer className="border-t border-[var(--iu-border-subtle)] bg-[var(--iu-bg)] px-5 py-10 sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <p className="font-display text-base font-extrabold text-[var(--iu-ink)]">
              InteractUp<span className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-[var(--iu-secondary)] align-middle" />
            </p>
            <p className="mt-1 text-xs text-[var(--iu-muted)]">
              Phase 1 — Spatial Hero Lab (Light Default / Dark Toggle) · Mock Data Only
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4 text-sm font-semibold text-[var(--iu-muted)]">
            <a
              href={EXTERNAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--iu-primary)]"
            >
              LinkedIn <ArrowUpRight size={14} aria-hidden />
            </a>
            <a
              href={EXTERNAL_LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 transition-colors hover:text-[var(--iu-primary)]"
            >
              Instagram <ArrowUpRight size={14} aria-hidden />
            </a>
          </div>
        </div>
      </footer>

      <TeamLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
      <ImpactModal open={impactOpen} onClose={() => setImpactOpen(false)} />
    </div>
  )
}

export default Home
