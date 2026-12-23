import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowLeft, Heart } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import SpotlightCard from '@/components/SpotlightCard'
import { img, msgProduto, PRODUTOS, type Produto } from './data'
import { useLoja } from './loja'
import { combina } from './busca'
import { Adicionar, semQuebra, Zap } from './ui'

const FILTROS = ['Todos', 'Power banks', 'Fones', 'Carregadores', 'Cabos', 'Favoritos']

function Cartao({ p }: { p: Produto }) {
  const { favoritos, favoritar, ver } = useLoja()
  const fav = favoritos.includes(p.id)
  return (
    <SpotlightCard spotlightColor="#5ff2d6" intensity={0.5} ambient={false} className="h-full !rounded-3xl !border-marfim/10 !bg-petroleo !p-2 sm:!p-3">
      <article className="group relative flex h-full flex-col">
        <div className="palco relative overflow-hidden rounded-2xl">
          <div className="flex items-start justify-between pl-3">
            <p className="pt-3 leading-none"><b className="font-titulo text-xl font-medium text-pessego sm:text-2xl">{p.numero}</b><span className="mt-1 block text-xs text-nevoa">{p.unidade}</span></p>
            <button type="button" onClick={() => favoritar(p.id)} aria-pressed={fav} aria-label={`Favoritar ${p.nome}`} className="grid size-11 cursor-pointer place-items-center">
              <Heart key={String(fav)} className={`size-5 ${fav ? 'animate-[pulo_.5s_var(--ease-saida)] fill-cobre text-cobre' : 'text-marfim/70'}`} />
            </button>
          </div>
          <button type="button" onClick={() => ver(p)} aria-label={`Ver detalhes: ${p.nome}`} className="relative block aspect-[4/5] w-full max-md:aspect-square cursor-pointer">
            <img {...img(p.id)} alt={`Caixa do ${p.nome}`} loading="lazy" className="sombra absolute left-[7%] top-[8%] h-[86%] w-[86%] object-contain transition-transform duration-700 ease-saida group-hover:-translate-y-1 group-hover:-rotate-2 group-hover:scale-[1.03]" />
          </button>
        </div>
        <div className="flex grow flex-col px-1 pt-3">
          <h3 className="text-sm font-semibold leading-snug sm:text-lg">{semQuebra(p.nome)}</h3>
          <p className="mt-0.5 text-xs text-nevoa sm:text-sm">{p.marca} {p.modelo}</p>
          <p className="mt-auto pt-3 text-sm font-semibold text-pessego">{p.preco || 'Preço a informar'}</p>
          <Adicionar p={p} className="mt-2" />
          <Zap msg={msgProduto(p)} className="flex min-h-11 cursor-pointer items-center justify-center text-center text-xs font-semibold text-nevoa underline underline-offset-4 hover:text-corrente sm:text-sm">Perguntar preço</Zap>
        </div>
      </article>
    </SpotlightCard>
  )
}

// pagina: catálogo completo em rota própria; sem ela, os destaques da página inicial
export function Catalogo({ pagina = false, modo = '', ir }: { pagina?: boolean; modo?: string; ir?: (hash: string, troca?: boolean) => void }) {
  const Titulo = pagina ? 'h1' : 'h2'
  const [filtro, setFiltro] = useState(modo === 'favoritos' ? 'Favoritos' : 'Todos')
  const [busca, setBusca] = useState('')
  const { favoritos } = useLoja()
  const campo = useRef<HTMLInputElement>(null)
  const secao = useRef<HTMLElement>(null)
  // entrada da página "Todos os produtos": título, busca, categorias e cartões em sequência
  useGSAP(() => {
    if (!pagina) return
    gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
      const limpa = { clearProps: 'transform,opacity,visibility' }
      gsap.timeline({ defaults: { ease: 'expo.out' } })
        .from('#t-produtos', { y: 48, autoAlpha: 0, duration: 0.9, ...limpa })
        .from('label', { y: 24, autoAlpha: 0, duration: 0.7, ...limpa }, 0.12)
        .from('.chips button', { x: 28, autoAlpha: 0, duration: 0.6, stagger: 0.05, ...limpa }, 0.2)
        .from('.entra', { y: 70, scale: 0.92, autoAlpha: 0, duration: 0.9, stagger: 0.07, ...limpa }, 0.28)
    })
  }, { scope: secao })
  // abas "Favoritos" e "Buscar" da barra do celular
  useEffect(() => {
    if (modo === 'favoritos') { setFiltro('Favoritos'); setBusca('') }
    else setFiltro((f) => (f === 'Favoritos' ? 'Todos' : f))
    if (modo === 'buscar') { setFiltro('Todos'); campo.current?.focus({ preventScroll: true }) }
  }, [modo])
  const filtrar = (f: string) => {
    setFiltro(f)
    if (f === 'Favoritos' && modo !== 'favoritos') ir?.('#/produtos/favoritos', true)
    else if (f !== 'Favoritos' && modo === 'favoritos') ir?.('#/produtos', true)
  }
  const itens = PRODUTOS.filter((p) =>
    (filtro === 'Todos' || (filtro === 'Favoritos' ? favoritos.includes(p.id) : p.cat === filtro)) && combina(p, busca))

  return (
    <section ref={secao} id={pagina ? 'todos' : 'produtos'} aria-labelledby="t-produtos" className={`miolo ${pagina ? 'min-h-svh pb-20 pt-28 max-md:pb-8 max-md:pt-24' : 'py-20'}`}>
      {pagina && <a href="#topo" className="mb-4 max-md:!hidden inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-nevoa hover:text-marfim"><ArrowLeft className="size-4" />Voltar ao início</a>}
      {/* no celular, na página de produtos, busca e categorias ficam presas no topo */}
      <div className={`flex flex-wrap items-end justify-between gap-5 ${pagina ? 'max-md:contents' : ''}`}>
        <Titulo id="t-produtos" className={`titulo ${pagina ? 'max-md:!text-2xl' : ''}`}>{pagina ? 'Todos os produtos' : 'Produtos em destaque'}</Titulo>
        <label className={`w-full sm:w-72 ${pagina ? 'presa-busca' : ''}`}>
          <span className="sr-only">Buscar produto</span>
          <input ref={campo} type="search" enterKeyHint="search" value={busca} onChange={(e) => setBusca(e.target.value)} placeholder="Buscar: fone, cabo, 30..." className="min-h-12 w-full rounded-full border border-marfim/15 bg-petroleo px-5 placeholder:text-nevoa focus:border-corrente" />
        </label>
      </div>
      <div role="group" aria-label="Filtrar por categoria" className={`chips mt-7 flex flex-wrap gap-2 ${pagina ? 'presa-chips' : ''}`}>
        {FILTROS.map((f) => (
          <button key={f} type="button" aria-pressed={filtro === f} onClick={() => filtrar(f)} className={`relative min-h-11 shrink-0 cursor-pointer whitespace-nowrap rounded-full border px-4 text-sm font-semibold transition-colors ${filtro === f ? 'border-transparent text-noite' : 'border-marfim/15 text-nevoa hover:text-marfim'}`}>
            {filtro === f && <motion.span layoutId="pilula" className="absolute inset-0 rounded-full bg-marfim" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
            <span className="relative">{f}</span>
          </button>
        ))}
      </div>
      {itens.length === 0 && (
        <div role="status" className="mt-8">
          <p className="text-nevoa">{filtro === 'Favoritos' && !favoritos.length ? 'Você ainda não marcou favoritos. Toque no coração de um produto.' : 'Nenhum produto encontrado.'}</p>
          <button type="button" onClick={() => { filtrar('Todos'); setBusca('') }} className="btn btn-linha mt-3">Mostrar todos</button>
        </div>
      )}
      <ul className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
        <AnimatePresence mode="popLayout" initial={false}>
          {itens.map((p) => (
            <motion.li key={p.id} layout initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} className="min-w-0">
              <div className="entra h-full"><Cartao p={p} /></div>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      {!pagina && <div className="mt-10 text-center"><a href="#/produtos" className="btn btn-linha">Ver todos os produtos</a></div>}
    </section>
  )
}
