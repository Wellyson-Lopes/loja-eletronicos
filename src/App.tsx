import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ListChecks } from 'lucide-react'
import { AnimatePresence, motion, MotionConfig } from 'motion/react'
import { startTransition, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { Barra, Instalar } from './Barra'
import { Catalogo } from './Catalogo'
import { LOJA, PRODUTOS, temZap, type Produto } from './data'
import { Detalhe, Lista, Previa } from './Dialogos'
import { Header } from './Header'
import { Hero } from './Hero'
import { LojaCtx } from './loja'
import { ComoPedir, Contato, Faixa, Numeros, Oferta } from './Secoes'
import { Vitrine } from './Vitrine'

gsap.registerPlugin(useGSAP, ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

// rotas por hash funcionam em qualquer hospedagem estática; "#secao" continua sendo âncora
const ehTodos = () => location.hash.startsWith('#/produtos')
const ETAPAS = 3

function useRota() {
  const [hash, setHash] = useState(location.hash)
  const [todos, setTodos] = useState(ehTodos)
  const alturaInicio = useRef(0)
  const veioDe = useRef(todos)
  // entrada do histórico já marcada = a pessoa usou voltar/avançar
  const voltando = useRef(false)
  useEffect(() => {
    history.scrollRestoration = 'manual'
    const marca = () => history.replaceState({ visto: true }, '')
    marca()
    const muda = () => {
      voltando.current = history.state !== null
      marca()
      aplica()
    }
    addEventListener('hashchange', muda)
    return () => removeEventListener('hashchange', muda)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  function aplica() {
      const agora = ehTodos()
      // guarda onde a pessoa estava na página inicial, antes de trocar de tela
      if (agora && !veioDe.current) alturaInicio.current = scrollY
      setHash(location.hash)
      setTodos(agora)
  }

  // troca de tela na hora do toque (a barra do celular precisa disso para abrir o teclado)
  const ir = (novo: string, troca = false) => {
    if (novo !== location.hash) history[troca ? 'replaceState' : 'pushState']({ visto: true }, '', novo)
    voltando.current = false
    flushSync(aplica)
    if (!troca) scrollTo({ top: 0, behavior: 'instant' })
  }
  const modo = todos ? hash.split('/')[2] ?? '' : ''
  return { hash, todos, modo, ir, alturaInicio, veioDe, voltando }
}

// monta a página por partes, um quadro de cada vez: a abertura não trava
function useEtapas(todos: boolean) {
  const [etapa, setEtapa] = useState(todos ? ETAPAS : 0)
  useEffect(() => {
    if (etapa >= ETAPAS) return
    let t = 0
    const q = requestAnimationFrame(() => { t = window.setTimeout(() => startTransition(() => setEtapa((e) => e + 1))) })
    return () => { cancelAnimationFrame(q); clearTimeout(t) }
  }, [etapa])
  return etapa
}

const troca = (l: string[], id: string) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id])

// guarda só ids que ainda existem; sem armazenamento (modo privado), segue sem salvar
function useSalvo(chave: string) {
  const [valor, setValor] = useState<string[]>(() => {
    try {
      const v: unknown = JSON.parse(localStorage.getItem(chave) ?? '[]')
      return Array.isArray(v) ? PRODUTOS.map((p) => p.id).filter((id) => v.includes(id)) : []
    } catch {
      return []
    }
  })
  useEffect(() => {
    try { localStorage.setItem(chave, JSON.stringify(valor)) } catch { /* sem armazenamento */ }
  }, [chave, valor])
  return [valor, setValor] as const
}

export default function App() {
  const [lista, setLista] = useSalvo('loja:lista')
  const [favoritos, setFavoritos] = useSalvo('loja:favoritos')
  const [produto, setProduto] = useState<Produto | null>(null)
  const [msg, setMsg] = useState('')
  const [aberta, setAberta] = useState(false)

  const loja = useMemo(() => ({
    lista,
    favoritos,
    alternar: (id: string) => setLista((l) => troca(l, id)),
    favoritar: (id: string) => setFavoritos((l) => troca(l, id)),
    ver: setProduto,
    previa: (m: string) => { setProduto(null); setAberta(false); setMsg(m) },
  }), [lista, favoritos, setLista, setFavoritos])

  const { hash, todos, modo, ir, alturaInicio, veioDe, voltando } = useRota()
  const etapa = useEtapas(todos)
  const pronta = todos || etapa >= ETAPAS

  // botão voltar do celular fecha a lista ou o produto, sem sair da tela
  const algum = !!produto || aberta || !!msg
  useEffect(() => {
    if (algum && !history.state?.dlg) history.pushState({ ...history.state, dlg: true }, '')
    else if (!algum && history.state?.dlg) history.back()
  }, [algum])
  useEffect(() => {
    const volta = () => { if (!history.state?.dlg) { setProduto(null); setAberta(false); setMsg('') } }
    addEventListener('popstate', volta)
    return () => removeEventListener('popstate', volta)
  }, [])

  // depois de montar ou trocar de tela: recalcula os gatilhos e leva ao lugar certo
  useLayoutEffect(() => {
    if (!pronta) return
    const voltou = veioDe.current && !todos
    veioDe.current = todos
    const vai = () => {
      ScrollTrigger.refresh()
      if (todos) return scrollTo({ top: 0, behavior: 'instant' })
      const alvo = hash.length > 1 ? document.getElementById(hash.slice(1)) : null
      if (!voltou) return
      // botão voltar: mesmo ponto de antes; link do menu: a seção pedida
      if (voltando.current) scrollTo({ top: alturaInicio.current, behavior: 'instant' })
      else alvo?.scrollIntoView({ behavior: 'instant' })
    }
    const q = requestAnimationFrame(vai)
    return () => cancelAnimationFrame(q)
  }, [todos, pronta]) // eslint-disable-line react-hooks/exhaustive-deps

  // abrir direto num link de seção: a seção ainda não existia quando o navegador tentou
  useEffect(() => {
    if (pronta && !todos && location.hash.length > 1) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }, [pronta]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => { document.title = (todos ? 'Todos os produtos | ' : '') + 'carga+' + (todos ? '' : ' | Fones, carregadores, power banks e cabos') }, [todos])

  return (
    <MotionConfig reducedMotion="user">
      <LojaCtx.Provider value={loja}>
        <a href="#conteudo" onClick={(e) => { e.preventDefault(); const m = document.getElementById(todos ? 'topo' : 'produtos'); m?.scrollIntoView(); m?.setAttribute('tabindex', '-1'); m?.focus({ preventScroll: true }) }} className="sr-only z-50 focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:bg-marfim focus:p-3 focus:text-noite">Ir para os produtos</a>
        <Header abrirLista={() => setAberta(true)} todos={todos} />
        <main id="topo">
          {todos ? <Catalogo key="todos" pagina modo={modo} ir={ir} /> : (
            <>
              <Hero />
              {etapa >= 1 && <><Faixa /><Vitrine /></>}
              {etapa >= 2 && <><Numeros /><Catalogo key="destaques" /></>}
              {etapa >= 3 && <><ComoPedir /><Oferta /></>}
            </>
          )}
        </main>
        {pronta && <Contato />}
        {pronta && (!temZap() || LOJA.nomeProvisorio) && <p className="bg-corrente px-4 py-2 text-center text-xs font-semibold text-noite">Mockup para aprovação: nome e logo provisórios, faltam WhatsApp e preços.</p>}

        {/* folga para a barra flutuante não cobrir o rodapé */}
        {lista.length > 0 && <div aria-hidden="true" className="h-24 max-md:hidden" />}
        {/* folga para a barra do celular */}
        <div aria-hidden="true" className="h-[calc(4rem+env(safe-area-inset-bottom))] md:hidden" />
        <Barra todos={todos} modo={modo} abrirLista={() => setAberta(true)} ir={ir} />
        <Instalar />

        <AnimatePresence>
          {lista.length > 0 && !aberta && (
            <motion.button type="button" onClick={() => setAberta(true)} initial={{ y: 100, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 100, opacity: 0 }} transition={{ type: 'spring', stiffness: 320, damping: 28 }}
              className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-30 max-md:hidden flex min-h-14 w-max cursor-pointer items-center gap-3 rounded-full bg-marfim pl-5 pr-2 font-semibold text-noite shadow-2xl" style={{ x: '-50%' }}>
              <ListChecks className="size-5" />
              <span role="status">{lista.length} na lista</span>
              <span className="rounded-full bg-noite px-4 py-2.5 text-sm text-marfim">Ver e enviar</span>
            </motion.button>
          )}
        </AnimatePresence>

        <Detalhe p={produto} fechar={() => setProduto(null)} />
        <Lista aberta={aberta} fechar={() => setAberta(false)} />
        <Previa msg={msg} fechar={() => setMsg('')} />
      </LojaCtx.Provider>
    </MotionConfig>
  )
}
