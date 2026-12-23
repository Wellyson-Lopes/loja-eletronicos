import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { img, PRODUTOS } from './data'
import { useLoja } from './loja'
import { Adicionar, semQuebra } from './ui'

const DESTAQUES = PRODUTOS.filter((p) => p.vitrine)
const TONS = [
  'bg-[linear-gradient(150deg,#f2a36b,#c7643a)] text-noite',
  'bg-[linear-gradient(150deg,#12454a,#0a1f24)]',
  'bg-[linear-gradient(150deg,#e9efe9,#b9cbc6)] text-noite',
  'bg-[linear-gradient(150deg,#163035,#3b2317)]',
]

/*
 * Carrossel contínuo: cada painel é reposicionado quando sai da tela, sem cópias.
 * A rolagem da página fica livre (touch-action: pan-y); só o arraste de lado mexe aqui.
 */
export function Vitrine() {
  const raiz = useRef<HTMLElement>(null)
  const { ver } = useLoja()
  const [calmo] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [parado, setParado] = useState(false)
  const estado = useRef({ x: 0, v: 0, sentido: 1, parado: false, mouse: false, foco: false, arrastando: false, arrastou: false })
  const irPara = useRef<(x: number) => void>(() => {})
  const passo = useRef<(d: number) => void>(() => {})

  useEffect(() => { estado.current.parado = parado }, [parado])

  useGSAP(() => {
    const s = estado.current
    const janela = raiz.current!.querySelector<HTMLElement>('.janela')!
    const paineis = gsap.utils.toArray<HTMLElement>('.painel', raiz.current)
    const produtos = paineis.map((el) => el.querySelector<HTMLElement>('.produto')!)
    const numeros = paineis.map((el) => el.querySelector<HTMLElement>('.numero')!)
    let bases: number[] = [], largura = 0, total = 0, vao = 0, tela = 0, auto = 0

    const desenha = () => {
      const bloco = largura + vao
      paineis.forEach((el, i) => {
        const pos = gsap.utils.wrap(-bloco, total - bloco, bases[i] - s.x)
        gsap.set(el, { x: pos - bases[i] })
        if (calmo) return
        // mesma paralaxe de antes: número e caixa acompanham a posição na tela
        const t = gsap.utils.clamp(-1, 1, (pos + largura / 2 - tela / 2) / ((tela + largura) / 2))
        gsap.set(numeros[i], { xPercent: 22 * t })
        gsap.set(produtos[i], { rotation: 1 + 8 * t })
      })
    }
    const mede = () => {
      bases = paineis.map((el) => el.offsetLeft)
      largura = paineis[0].offsetWidth
      vao = bases[1] - bases[0] - largura
      total = (largura + vao) * paineis.length
      tela = janela.clientWidth
      auto = calmo ? 0 : tela < 768 ? 40 : 60 // pixels por segundo
      desenha()
    }
    const quadro = (_: number, delta: number) => {
      if (s.arrastando) return
      const dt = Math.min(delta, 50) / 1000
      const pausado = s.parado || s.mouse || s.foco || !!document.querySelector('dialog[open]')
      const alvo = pausado ? 0 : auto * s.sentido
      // inércia: a velocidade volta aos poucos para o passeio automático
      s.v += (alvo - s.v) * (1 - Math.exp(-dt * (pausado ? 8 : 2.5)))
      if (Math.abs(s.v) < 0.5) return
      s.x += s.v * dt
      desenha()
    }

    let salto: gsap.core.Tween | undefined
    irPara.current = (x) => {
      salto?.kill()
      s.v = 0
      if (calmo) { s.x = x; desenha(); return }
      salto = gsap.to(s, { x, duration: 0.7, ease: 'expo.out', onUpdate: desenha })
    }
    passo.current = (d) => {
      const bloco = largura + vao
      irPara.current((Math.round(s.x / bloco) + d) * bloco)
    }

    let id = -1, x0 = 0, y0 = 0, ultimoX = 0, ultimoT = 0
    const baixa = (e: PointerEvent) => {
      if (e.button !== 0) return
      id = e.pointerId; x0 = ultimoX = e.clientX; y0 = e.clientY; ultimoT = e.timeStamp
      s.arrastou = false
    }
    const move = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      if (!s.arrastando) {
        const dx = Math.abs(e.clientX - x0), dy = Math.abs(e.clientY - y0)
        if (dx < 8 || dx < dy) return
        s.arrastando = s.arrastou = true
        salto?.kill()
        s.v = 0
        ultimoX = e.clientX
        janela.setPointerCapture(id)
        janela.style.cursor = 'grabbing'
        return
      }
      const d = ultimoX - e.clientX
      const dt = Math.max(8, e.timeStamp - ultimoT) / 1000
      s.x += d
      s.v = s.v * 0.3 + (d / dt) * 0.7
      ultimoX = e.clientX; ultimoT = e.timeStamp
      desenha()
    }
    const solta = (e: PointerEvent) => {
      if (e.pointerId !== id) return
      id = -1
      if (!s.arrastando) return
      s.arrastando = false
      janela.style.cursor = ''
      // segurou parado antes de soltar: sem arremesso
      if (e.timeStamp - ultimoT > 90 || calmo) s.v = 0
      s.v = gsap.utils.clamp(-2500, 2500, s.v)
      if (Math.abs(s.v) > 30) s.sentido = Math.sign(s.v)
      setParado(false)
      s.parado = false
    }
    // arrastar não vira clique
    const clique = (e: MouseEvent) => {
      if (s.arrastou && e.detail > 0) { e.preventDefault(); e.stopPropagation(); s.arrastou = false; return }
      setParado(true)
    }
    const entra = (e: PointerEvent) => { if (e.pointerType === 'mouse') s.mouse = true }
    const sai = (e: PointerEvent) => { if (e.pointerType === 'mouse') s.mouse = false }
    // teclado: traz para a tela o painel que recebeu o foco
    const focou = (e: FocusEvent) => {
      const alvo = e.target as HTMLElement
      const i = paineis.indexOf(alvo.closest<HTMLElement>('.painel')!)
      if (i < 0 || !alvo.matches(':focus-visible')) return
      s.foco = true
      const margem = Math.max(16, (tela - largura) / 2)
      const destino = bases[i] - margem
      // pelo caminho mais curto
      irPara.current(destino + Math.round((s.x - destino) / total) * total)
    }
    const desfocou = (e: FocusEvent) => { if (!janela.contains(e.relatedTarget as Node)) s.foco = false }

    const ouvintes = [['pointerdown', baixa], ['pointermove', move], ['pointerup', solta], ['pointercancel', solta], ['pointerenter', entra], ['pointerleave', sai], ['focusin', focou], ['focusout', desfocou]] as const
    ouvintes.forEach(([n, f]) => janela.addEventListener(n, f as EventListener))
    janela.addEventListener('click', clique, true)

    const tamanho = new ResizeObserver(mede)
    tamanho.observe(janela)
    // só anima quando a vitrine está na tela
    let ligado = false
    const visivel = new IntersectionObserver(([e]) => {
      if (e.isIntersecting === ligado) return
      ligado = e.isIntersecting
      if (ligado) gsap.ticker.add(quadro)
      else gsap.ticker.remove(quadro)
    })
    visivel.observe(janela)
    mede()

    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      gsap.utils.toArray<HTMLElement>('.painel .entrada', raiz.current).forEach((el) =>
        gsap.from(el, { y: 70, rotation: 8, scale: 0.9, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: janela, start: 'top 85%' } }))
    })

    return () => {
      gsap.ticker.remove(quadro)
      tamanho.disconnect()
      visivel.disconnect()
      salto?.kill()
      ouvintes.forEach(([n, f]) => janela.removeEventListener(n, f as EventListener))
      janela.removeEventListener('click', clique, true)
    }
  }, { scope: raiz })

  return (
    <section ref={raiz} id="vitrine" aria-labelledby="t-vitrine" aria-roledescription="carrossel" className="overflow-clip bg-noite pb-16 pt-20">
      <div className="miolo flex flex-wrap items-end justify-between gap-4">
        <h2 id="t-vitrine" className="titulo">Vitrine</h2>
        <div className="flex items-center gap-2">
          {!calmo && (
            <button type="button" onClick={() => setParado(!parado)} className="btn btn-linha min-h-11 px-4">
              {parado ? <Play className="size-4" /> : <Pause className="size-4" />}{parado ? 'Continuar' : 'Pausar'}
            </button>
          )}
          <button type="button" onClick={() => passo.current(-1)} aria-label="Produto anterior" className="bt-ico border border-marfim/25"><ChevronLeft className="size-5" /></button>
          <button type="button" onClick={() => passo.current(1)} aria-label="Próximo produto" className="bt-ico border border-marfim/25"><ChevronRight className="size-5" /></button>
        </div>
      </div>
      <div className="janela mt-8 cursor-grab touch-pan-y select-none overflow-clip" onDragStart={(e) => e.preventDefault()}>
        <ul className="relative flex gap-4 lg:gap-6">
          {DESTAQUES.map((p, i) => (
            <li key={p.id} className={`painel relative grid w-[85vw] shrink-0 overflow-clip rounded-[2rem] p-6 sm:w-[27rem] sm:p-8 lg:min-h-[min(34rem,max(80vh,30rem))] lg:w-[min(72vw,56rem)] lg:grid-cols-2 ${TONS[i]}`}>
              <span aria-hidden="true" className="numero pointer-events-none absolute -top-2 left-4 whitespace-nowrap font-titulo text-[clamp(5rem,17vw,14rem)] font-bold leading-none tracking-[-0.07em] opacity-[0.13]">{p.numero}</span>
              <div className="relative flex flex-col justify-end lg:order-1">
                <p className="font-titulo text-[clamp(1.6rem,3.4vw,2.8rem)] font-light leading-[1.1] tracking-[-0.03em]">{p.vitrine}</p>
                <h3 className="mt-4 text-lg font-semibold">{semQuebra(p.nome)}</h3>
                <p className="mt-1 max-w-sm leading-relaxed">{semQuebra(p.texto)}</p>
                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <Adicionar p={p} className="!w-48" escuro={i % 2 === 0} />
                  <button type="button" onClick={() => ver(p)} className="min-h-11 cursor-pointer px-2 text-sm font-semibold underline underline-offset-4">Ver detalhes</button>
                </div>
              </div>
              <div className="relative -order-1 mb-6 mt-10 flex items-center justify-center lg:order-2 lg:mb-0 lg:mt-0">
                <div className="produto"><div className="entrada"><img {...img(p.id)} alt={`Caixa do ${p.nome}`} draggable={false} className="sombra h-64 w-auto max-w-full object-contain sm:h-80 lg:h-[clamp(16rem,52vh,27rem)]" /></div></div>
              </div>
            </li>
          ))}
        </ul>
      </div>
      <p className="miolo mt-4 text-sm text-nevoa">Arraste para os lados. Toque em um produto para parar.</p>
    </section>
  )
}
