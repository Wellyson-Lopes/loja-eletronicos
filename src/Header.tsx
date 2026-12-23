import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ListChecks } from 'lucide-react'
import { useRef } from 'react'
import { useLoja } from './loja'

const LINKS = [['#vitrine', 'Vitrine'], ['#produtos', 'Destaques'], ['#/produtos', 'Todos os produtos'], ['#como', 'Como pedir'], ['#contato', 'Contato']]

export function Header({ abrirLista, todos }: { abrirLista: () => void; todos: boolean }) {
  const { lista } = useLoja()
  const raiz = useRef<HTMLElement>(null)

  // A "bateria" do topo carrega conforme a pessoa rola a página
  useGSAP(() => {
    const nivel = raiz.current!.querySelector<HTMLElement>('.nivel')!
    const pct = raiz.current!.querySelector<HTMLElement>('.pct')!
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: (s) => {
        gsap.set(nivel, { scaleX: Math.max(0.06, s.progress) })
        pct.textContent = `${Math.round(s.progress * 100)}%`
      },
    })
  }, { scope: raiz })

  return (
    <header ref={raiz} className="fixed inset-x-0 top-0 z-40 px-3 pt-[max(0.75rem,env(safe-area-inset-top))]">
      <div className="mx-auto max-w-7xl rounded-[2rem] border border-marfim/10 bg-noite/85 backdrop-blur-xl">
        <div className="flex h-16 items-center justify-between gap-2 pl-4 pr-2 sm:pl-6">
          <a href="#topo" className="flex min-h-11 shrink-0 items-center"><img src="./logo/logo-fundo-escuro.svg" alt="carga+, início" width="328" height="106" className="h-auto w-24 sm:w-28" /></a>
          <nav aria-label="Principal" className="hidden gap-4 whitespace-nowrap text-sm font-medium text-nevoa md:flex lg:gap-8">
            {LINKS.map(([h, t]) => <a key={h} href={h} aria-current={todos && h === '#/produtos' ? 'page' : undefined} className="flex min-h-11 items-center transition-colors hover:text-marfim aria-[current=page]:text-corrente">{t}</a>)}
          </nav>
          <div className="flex items-center gap-1">
            {/* no celular o resto do menu fica na barra de baixo */}
            <nav aria-label="Ajuda" className="mr-1 flex text-sm font-medium text-nevoa md:hidden">
              {LINKS.slice(3).map(([h, t]) => <a key={h} href={h} className="flex min-h-11 items-center whitespace-nowrap px-2">{t}</a>)}
            </nav>
            <span className="mr-2 flex items-center gap-2 max-[359px]:hidden" aria-hidden="true" title="Quanto da página você já viu">
              <span className="relative block h-3.5 w-7 rounded-[4px] border border-marfim/40 p-[2px] after:absolute after:-right-[4px] after:top-1 after:h-1.5 after:w-[2px] after:rounded-r after:bg-marfim/40">
                <span className="nivel block h-full w-full origin-left scale-x-[0.06] rounded-[1px] bg-corrente" />
              </span>
              <span className="pct hidden w-9 text-xs tabular-nums text-nevoa lg:block">0%</span>
            </span>
            <button type="button" onClick={abrirLista} className="bt-ico max-md:!hidden" aria-label={`Minha lista, ${lista.length} produtos`}>
              <ListChecks className="size-5" />
              {lista.length > 0 && <span key={lista.length} className="absolute right-0 top-0 grid size-5 animate-[pulo_.5s_var(--ease-saida)] place-items-center rounded-full bg-corrente text-[11px] font-bold text-noite">{lista.length}</span>}
            </button>
          </div>
        </div>
      </div>
    </header>
  )
}
