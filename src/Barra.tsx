import { Download, Heart, House, LayoutGrid, ListChecks, Search, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react'
import { useLoja } from './loja'

const ICONE = 'size-[1.35rem]'

// Barra de aplicativo (só no celular): ícone com nome, sempre no mesmo lugar.
export function Barra({ todos, modo, abrirLista, ir }: { todos: boolean; modo: string; abrirLista: () => void; ir: (hash: string) => void }) {
  const { lista } = useLoja()
  const antes = useRef(lista.length)
  const [mais, setMais] = useState(0)

  // "+1" sobe do ícone quando um produto entra na lista
  useEffect(() => {
    if (lista.length > antes.current) setMais((n) => n + 1)
    antes.current = lista.length
  }, [lista.length])

  const aba = (hash: string, ativo: boolean, icone: ReactNode, nome: string, depois?: () => void) => (
    <a href={hash} aria-current={ativo ? 'page' : undefined} className={`aba ${ativo ? 'text-corrente' : 'text-nevoa'}`}
      onClick={(e: MouseEvent) => {
        if (hash === '#topo') { if (!todos) { e.preventDefault(); scrollTo({ top: 0 }) } return }
        e.preventDefault()
        ir(hash)
        depois?.()
      }}>
      {ativo && <motion.span layoutId="aba-ativa" className="absolute inset-x-1 inset-y-1 rounded-2xl bg-corrente/12" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
      <span className="relative">{icone}</span>
      <span className="relative">{nome}</span>
    </a>
  )

  return (
    <nav aria-label="Menu do aplicativo" className="barra fixed inset-x-0 bottom-0 z-30 border-t border-marfim/10 bg-noite/92 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] backdrop-blur-xl md:hidden">
      <div className="grid h-16 grid-cols-5 px-1">
        {aba('#topo', !todos, <House className={ICONE} />, 'Início')}
        {aba('#/produtos', todos && !modo, <LayoutGrid className={ICONE} />, 'Produtos')}
        {/* o foco sai junto do toque: assim o teclado abre no iPhone */}
        {aba('#/produtos/buscar', modo === 'buscar', <Search className={ICONE} />, 'Buscar', () => document.querySelector<HTMLInputElement>('#todos input[type=search]')?.focus())}
        {aba('#/produtos/favoritos', modo === 'favoritos', <Heart className={ICONE} />, 'Favoritos')}
        <button type="button" onClick={abrirLista} aria-label={`Minha lista, ${lista.length} produtos`} className={`aba cursor-pointer ${lista.length ? 'text-marfim' : 'text-nevoa'}`}>
          <span className="relative">
            <span key={lista.length} className={`block ${mais ? 'animate-[pulo_.5s_var(--ease-saida)]' : ''}`}><ListChecks className={ICONE} /></span>
            {lista.length > 0 && <span key={`n${lista.length}`} aria-hidden="true" className="absolute -right-3 -top-2 grid h-5 min-w-5 animate-[pulo_.5s_var(--ease-saida)] place-items-center rounded-full bg-cobre px-1 text-[11px] font-bold text-noite">{lista.length}</span>}
            <AnimatePresence>
              {mais > 0 && <motion.span key={mais} aria-hidden="true" initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: -34 }} transition={{ duration: 0.9, ease: 'easeOut' }} className="pointer-events-none absolute -top-3 left-1 text-sm font-bold text-corrente">+1</motion.span>}
            </AnimatePresence>
          </span>
          <span>Minha lista</span>
        </button>
      </div>
      <span role="status" className="sr-only">{lista.length} na lista</span>
    </nav>
  )
}

type PedidoInstalar = Event & { prompt: () => Promise<void> }

// dica discreta de instalação: aparece uma vez, só no celular
export function Instalar() {
  const [pedido, setPedido] = useState<PedidoInstalar | null>(null)
  const [ver, setVer] = useState(false)
  const [ios] = useState(() => /iphone|ipad|ipod/i.test(navigator.userAgent))

  useEffect(() => {
    const instalado = matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone
    let dispensado = false
    try { dispensado = !!localStorage.getItem('loja:instalar') } catch { /* sem armazenamento */ }
    if (instalado || dispensado || !matchMedia('(max-width: 767px)').matches) return
    let t = 0
    const chegou = (e: Event) => { e.preventDefault(); setPedido(e as PedidoInstalar); t = window.setTimeout(() => setVer(true), 6000) }
    addEventListener('beforeinstallprompt', chegou)
    // o iPhone não avisa: mostra o caminho pelo botão Compartilhar
    if (ios) t = window.setTimeout(() => setVer(true), 8000)
    return () => { removeEventListener('beforeinstallprompt', chegou); clearTimeout(t) }
  }, [ios])

  const fechar = () => {
    setVer(false)
    try { localStorage.setItem('loja:instalar', '1') } catch { /* sem armazenamento */ }
  }

  return (
    <AnimatePresence>
      {ver && (
        <motion.aside aria-label="Instalar o aplicativo" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}
          className="fixed inset-x-3 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-30 flex items-center gap-3 rounded-2xl border border-marfim/15 bg-petroleo py-2 pl-4 pr-1 text-sm shadow-2xl md:hidden">
          <Download className="size-5 shrink-0 text-corrente" />
          <p className="grow leading-snug">{pedido ? 'Instale a loja no seu celular.' : 'Para instalar: toque em Compartilhar e em "Adicionar à Tela de Início".'}</p>
          {pedido && <button type="button" onClick={() => { pedido.prompt(); fechar() }} className="btn btn-cobre min-h-11 px-4">Instalar</button>}
          <button type="button" onClick={fechar} aria-label="Fechar dica" className="bt-ico shrink-0"><X className="size-5" /></button>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
