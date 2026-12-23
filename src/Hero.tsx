import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowDown } from 'lucide-react'
import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from 'react'
import Magnet from '@/components/Magnet'
import SplitText from '@/components/SplitText'
import { img } from './data'

const Correntes = lazy(() => import('./Correntes'))

class SemWebGL extends Component<{ children: ReactNode }, { erro: boolean }> {
  state = { erro: false }
  static getDerivedStateFromError() { return { erro: true } }
  render() { return this.state.erro ? null : this.props.children }
}

const CAIXAS = [
  { id: 'fone-br50', prof: 18, classe: 'left-0 top-[26%] w-[44%] -rotate-[9deg]', alt: 'Fone sem fio FN-BR50' },
  { id: 'carregador-hrebos-30w', prof: 12, classe: 'right-0 top-[4%] w-[36%] rotate-[8deg]', alt: 'Carregador Hrebos 30 W' },
  { id: 'powerbank-10000', prof: 34, classe: 'left-[27%] top-[12%] z-10 w-[49%] rotate-[-2deg]', alt: 'Power bank Hrebos 10000 mAh' },
]

export function Hero() {
  const raiz = useRef<HTMLElement>(null)
  // efeito 3D só em tela grande e sem pedido de movimento reduzido
  const [tresD] = useState(() => matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)').matches)
  const [calmo] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  // o fundo WebGL só entra depois da abertura, para não disputar com ela
  const [fundo, setFundo] = useState(false)
  useEffect(() => {
    if (!tresD) return
    let ocioso = 0
    const t = setTimeout(() => {
      if ('requestIdleCallback' in window) ocioso = requestIdleCallback(() => setFundo(true), { timeout: 1000 })
      else setFundo(true)
    }, 1500)
    return () => { clearTimeout(t); if (ocioso) cancelIdleCallback(ocioso) }
  }, [tresD])

  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.from('.caixa', { y: 120, autoAlpha: 0, rotation: 0, scale: 0.85, duration: 1.3, ease: 'expo.out', stagger: 0.14, delay: 0.25 })
      gsap.from('.entra', { y: 24, autoAlpha: 0, duration: 0.9, ease: 'expo.out', stagger: 0.1, delay: 0.55 })
      gsap.utils.toArray<HTMLElement>('.boia').forEach((el, i) =>
        gsap.to(el, { y: i % 2 ? 14 : -14, duration: 3 + i * 0.5, ease: 'sine.inOut', yoyo: true, repeat: -1 }))
      gsap.to('.palco-hero', { yPercent: -10, ease: 'none', scrollTrigger: { trigger: raiz.current, start: 'top top', end: 'bottom top', scrub: true } })
      gsap.to('.marca-fundo', { xPercent: -18, ease: 'none', scrollTrigger: { trigger: raiz.current, start: 'top top', end: 'bottom top', scrub: true } })
    })
    mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const mov = gsap.utils.toArray<HTMLElement>('.paralaxe').map((el) => ({
        p: Number(el.dataset.prof),
        x: gsap.quickTo(el, 'x', { duration: 0.8, ease: 'power3' }),
        y: gsap.quickTo(el, 'y', { duration: 0.8, ease: 'power3' }),
      }))
      const mexe = (e: PointerEvent) => {
        const dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5
        mov.forEach((m) => { m.x(dx * m.p * 1.6); m.y(dy * m.p) })
      }
      const el = raiz.current!
      el.addEventListener('pointermove', mexe)
      return () => el.removeEventListener('pointermove', mexe)
    })
  }, { scope: raiz })

  const titulo = 'Energia que acompanha você'
  const classe = 'font-titulo text-[clamp(2.1rem,5.7vw,5rem)] font-medium leading-[1.04] tracking-[-0.045em]'

  return (
    <section ref={raiz} className="fundo-hero relative isolate flex min-h-svh items-center overflow-hidden pt-28 pb-16 max-md:pb-24">
      {fundo && <div className="pointer-events-none absolute inset-0 -z-10 animate-[surge_1.2s_ease_both] opacity-45"><SemWebGL><Suspense fallback={null}><Correntes /></Suspense></SemWebGL></div>}
      <p aria-hidden="true" className="marca-fundo pointer-events-none absolute -bottom-[0.18em] left-0 -z-10 whitespace-nowrap font-titulo text-[30vw] font-bold leading-none tracking-[-0.06em] text-transparent [-webkit-text-stroke:1px_rgb(237_242_238/0.1)]">carga+carga+</p>
      <div className="miolo grid items-center gap-6 lg:grid-cols-[1.1fr_1fr]">
        <div className="relative z-10">
          {calmo ? <h1 className={classe}>{titulo}</h1> : (
            <SplitText tag="h1" text={titulo} className={classe} splitType="words" trigger="load" effect="rise" delay={90} duration={1.1} textAlign="left" />
          )}
          <p className="entra mt-6 max-w-md text-lg leading-relaxed text-nevoa">Fones, carregadores, power banks e cabos. Escolha aqui e pergunte o preço pelo WhatsApp.</p>
          <div className="entra mt-9 flex flex-wrap items-center gap-3">
            <Magnet padding={50} magnetStrength={4} disabled={calmo}><a href="#vitrine" className="btn btn-cobre min-h-14 px-8 text-base">Ver a vitrine <ArrowDown className="size-4" /></a></Magnet>
            <a href="#/produtos" className="btn btn-linha min-h-14">Todos os produtos</a>
          </div>
        </div>
        <div className="palco-hero relative mx-auto aspect-square w-full max-w-[33rem]">
          <div aria-hidden="true" className="absolute inset-x-[12%] bottom-[4%] h-[12%] rounded-[50%] bg-cobre/25 blur-3xl" />
          {CAIXAS.map((c) => (
            <div key={c.id} className={`caixa absolute ${c.classe}`}>
              <div className="paralaxe" data-prof={c.prof}><div className="boia"><img {...img(c.id)} alt={c.alt} className="sombra h-auto w-full" fetchPriority="high" /></div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
