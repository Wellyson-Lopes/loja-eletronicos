import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { MessageCircle, Plus } from 'lucide-react'
import { useRef } from 'react'
import { BorderBeam } from '@/components/ui/border-beam'
import { Marquee } from '@/components/ui/marquee'
import { NumberTicker } from '@/components/ui/number-ticker'
import { LOJA } from './data'
import { Zap } from './ui'

const SPECS = ['Bluetooth 5.4', '10000 mAh', '22,5 W', 'Cabo de 3 metros', 'Carga de 60 W', 'USB-C', 'Lightning']

export function Faixa() {
  return (
    <div className="border-y border-marfim/10 bg-petroleo py-3">
      <Marquee pauseOnHover className="[--duration:32s] [--gap:2.5rem]">
        {SPECS.map((s) => <span key={s} className="flex items-center gap-10 font-titulo text-lg font-light text-pessego sm:text-2xl">{s}<Plus aria-hidden="true" className="size-4 text-corrente" /></span>)}
      </Marquee>
    </div>
  )
}

export function Numeros() {
  const itens: [number, string][] = [[10000, 'mAh no maior power bank'], [60, 'watts no cabo de 3 metros'], [9, 'produtos no catálogo'], [3, 'marcas']]
  return (
    <section aria-label="Em números" className="miolo grid grid-cols-2 gap-y-8 py-16 lg:grid-cols-4">
      {itens.map(([n, t]) => (
        <p key={t} className="border-l border-cobre/40 pl-4">
          <span className="block font-titulo text-[clamp(2rem,5vw,3.75rem)] font-light leading-none tracking-[-0.04em]">{matchMedia('(prefers-reduced-motion: reduce)').matches ? n : <NumberTicker value={n} className="!text-marfim" />}</span>
          <span className="mt-2 block text-sm text-nevoa">{t}</span>
        </p>
      ))}
    </section>
  )
}

const PASSOS = [
  ['Escolha', 'Veja a vitrine ou filtre pelo tipo de produto que você precisa.'],
  ['Monte a lista', 'Toque em "Pôr na lista" em cada item. Dá para tirar quando quiser.'],
  ['Envie', 'A mensagem vai pronta para o WhatsApp da loja. Lá você combina o preço.'],
]

export function ComoPedir() {
  const raiz = useRef<HTMLElement>(null)
  useGSAP(() => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      // o "cabo" se estende e acende cada passo
      const tl = gsap.timeline({ scrollTrigger: { trigger: raiz.current, start: 'top 70%', end: 'bottom 75%', scrub: 0.6 } })
      tl.fromTo('.fio', { scaleY: 0 }, { scaleY: 1, ease: 'none', duration: 3 }, 0)
      gsap.utils.toArray<HTMLElement>('.no').forEach((no, i) => tl.fromTo(no, { backgroundColor: '#061316', scale: 0.6 }, { backgroundColor: '#5ff2d6', scale: 1, duration: 0.3 }, i * 1.25))
    })
  }, { scope: raiz })

  return (
    <section ref={raiz} id="como" aria-labelledby="t-como" className="miolo grid gap-10 py-20 lg:grid-cols-[1fr_1.2fr]">
      <h2 id="t-como" className="titulo">Como pedir</h2>
      <ol className="relative grid gap-12 pl-12">
        <span aria-hidden="true" className="absolute bottom-3 left-[11px] top-3 w-[3px] rounded bg-marfim/10"><span className="fio block h-full w-full origin-top rounded bg-gradient-to-b from-cobre to-corrente" /></span>
        {PASSOS.map(([t, d]) => (
          <li key={t} className="relative">
            <span aria-hidden="true" className="no absolute -left-12 top-1 size-[25px] rounded-full border-2 border-corrente bg-corrente" />
            <h3 className="font-titulo text-xl font-medium">{t}</h3>
            <p className="mt-2 max-w-md leading-relaxed text-nevoa">{d}</p>
          </li>
        ))}
      </ol>
    </section>
  )
}

export function Oferta() {
  return (
    <section aria-labelledby="t-oferta" className="miolo pb-20">
      <div className="relative grid items-center gap-8 overflow-hidden rounded-[2rem] bg-petroleo p-7 sm:p-12 lg:grid-cols-[1.3fr_1fr]">
        <BorderBeam size={260} duration={9} colorFrom="#f2a36b" colorTo="#5ff2d6" borderWidth={2} />
        <div>
          {!LOJA.desconto && <span className="rounded-full border border-dashed border-corrente px-3 py-1 text-xs font-semibold text-corrente">Oferta de exemplo</span>}
          <h2 id="t-oferta" className="titulo mt-4">{LOJA.desconto || 'XX%'} de desconto na primeira compra</h2>
        </div>
        <div>
          <p className="max-w-sm text-nevoa">Peça para receber as novidades e ofertas da loja pelo WhatsApp.</p>
          <Zap msg="Olá! Quero receber as novidades da loja." className="btn btn-cobre mt-5">Quero receber</Zap>
        </div>
      </div>
    </section>
  )
}

export function Contato() {
  const dados = [['Endereço', LOJA.endereco], ['Horário', LOJA.horario], ['Instagram', LOJA.instagram && '@' + LOJA.instagram]]
  return (
    <footer id="contato" className="overflow-hidden border-t border-marfim/10 pt-20">
      <div className="miolo">
        <h2 className="titulo">Não sabe qual cabo serve?</h2>
        <p className="mt-3 max-w-md text-lg text-nevoa">Diga qual é o seu celular e pergunte para a loja.</p>
        <Zap msg="Olá! Vim pelo site e quero tirar uma dúvida." className="btn btn-cobre mt-7 min-h-14 px-8 text-base"><MessageCircle className="size-5" />Chamar no WhatsApp</Zap>
        <dl className="mt-12 grid gap-5 sm:grid-cols-3">
          {dados.map(([r, v]) => (
            <div key={r}><dt className="text-sm text-nevoa">{r}</dt><dd className={`mt-1 w-fit font-semibold ${v ? '' : 'border-b border-dashed border-corrente text-corrente'}`}>{v || 'a informar'}</dd></div>
          ))}
        </dl>
        <p className="mt-10 text-xs text-nevoa">{LOJA.nome}. Marcas e modelos dos produtos pertencem aos seus fabricantes.</p>
      </div>
      <img src="./logo/logo-fundo-escuro.svg" width="328" height="106" alt="" aria-hidden="true" className="miolo -mb-[3%] mt-8 h-auto opacity-[0.08]" />
    </footer>
  )
}
