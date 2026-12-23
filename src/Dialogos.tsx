import { X } from 'lucide-react'
import { useEffect, useRef, type ReactNode } from 'react'
import { img, msgLista, msgProduto, PRODUTOS, type Produto } from './data'
import { useLoja } from './loja'
import { Adicionar, semQuebra, Zap } from './ui'

function Dialogo({ aberto, fechar, rotulo, gaveta, children }: { aberto: boolean; fechar: () => void; rotulo: string; gaveta?: boolean; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    if (aberto && !d.open) d.showModal()
    if (!aberto && d.open) d.close()
  }, [aberto])
  return (
    <dialog ref={ref} aria-label={rotulo} onClose={fechar} onClick={(e) => e.target === ref.current && fechar()} className={gaveta ? 'gaveta' : 'max-h-[92dvh] w-[min(94vw,52rem)]'}>
      {aberto && (
        <div className={`relative ${gaveta ? 'h-full' : ''}`}>
          {/* o X fica fora da área que rola */}
          <button type="button" onClick={fechar} className="bt-ico !absolute right-3 top-3 z-10 bg-noite/85" aria-label="Fechar"><X className="size-5" /></button>
          <div className={`overflow-y-auto overscroll-contain border border-marfim/15 bg-noite p-5 sm:p-7 ${gaveta ? 'h-full' : 'max-h-[92dvh] rounded-[2rem]'}`}>{children}</div>
        </div>
      )}
    </dialog>
  )
}

export function Detalhe({ p, fechar }: { p: Produto | null; fechar: () => void }) {
  return (
    <Dialogo aberto={!!p} fechar={fechar} rotulo={p?.nome ?? 'Produto'}>
      {p && (
        <div className="grid gap-6 sm:grid-cols-2">
          <div className="palco rounded-2xl p-6"><img {...img(p.id)} alt={`Caixa do ${p.nome}`} className="sombra mx-auto h-[38dvh] w-full object-contain sm:h-[26rem]" /></div>
          <div className="flex flex-col justify-center">
            <p className="font-titulo text-pessego"><span className="text-5xl font-light">{p.numero}</span> {p.unidade}</p>
            <h2 className="mt-4 font-titulo text-2xl font-medium">{semQuebra(p.nome)}</h2>
            <p className="mt-1 text-sm text-nevoa">{p.marca} {p.modelo}</p>
            <p className="mt-3 leading-relaxed">{semQuebra(p.texto)}</p>
            <p className="mt-4 font-semibold text-pessego">{p.preco || 'Preço a informar'}</p>
            <Adicionar p={p} className="mt-3" />
            <Zap msg={msgProduto(p)} className="btn btn-linha mt-2">Perguntar preço no WhatsApp</Zap>
          </div>
        </div>
      )}
    </Dialogo>
  )
}

export function Lista({ aberta, fechar }: { aberta: boolean; fechar: () => void }) {
  const { lista, alternar } = useLoja()
  const itens = lista.map((id) => PRODUTOS.find((p) => p.id === id)!)
  return (
    <Dialogo aberto={aberta} fechar={fechar} rotulo="Minha lista" gaveta>
      <h2 className="font-titulo text-2xl font-light">Minha lista</h2>
      {itens.length === 0 && <p className="mt-6 text-nevoa">Sua lista está vazia. Toque em "Pôr na lista" nos produtos.</p>}
      <ul className="mt-5">
        {itens.map((p) => (
          <li key={p.id} className="flex items-center gap-3 border-b border-marfim/10 py-3">
            <span className="palco flex h-20 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl p-1.5"><img {...img(p.id)} alt="" className="h-full min-h-0 w-full object-contain" /></span>
            <span className="min-w-0 grow text-sm font-semibold">{p.nome}</span>
            <button type="button" onClick={() => alternar(p.id)} className="min-h-11 cursor-pointer px-2 text-sm text-nevoa underline underline-offset-4 hover:text-cobre">Tirar</button>
          </li>
        ))}
      </ul>
      {itens.length > 0 && (
        // no celular o botão de enviar fica sempre à vista
        <div className="mt-6 max-md:sticky max-md:-bottom-5 max-md:bg-noite max-md:pb-[max(1.25rem,env(safe-area-inset-bottom))] max-md:pt-3">
          <Zap msg={msgLista(itens)} className="btn btn-cobre w-full">Enviar lista pelo WhatsApp</Zap>
        </div>
      )}
    </Dialogo>
  )
}

export function Previa({ msg, fechar }: { msg: string; fechar: () => void }) {
  return (
    <Dialogo aberto={!!msg} fechar={fechar} rotulo="WhatsApp ainda não informado">
      <h2 className="pr-10 font-titulo text-xl font-medium">WhatsApp ainda não informado</h2>
      <p className="mt-3 text-nevoa">Quando o número for cadastrado, este botão vai abrir a conversa com esta mensagem:</p>
      <p className="mt-4 whitespace-pre-line rounded-2xl bg-petroleo p-4 text-sm">{msg}</p>
    </Dialogo>
  )
}
