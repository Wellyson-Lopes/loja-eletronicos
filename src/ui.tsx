import { Check, Plus } from 'lucide-react'
import { Fragment, type ReactNode } from 'react'
import ClickSpark from '@/components/ClickSpark'
import { linkZap, temZap, type Produto } from './data'
import { useLoja } from './loja'

// Sem número cadastrado, o botão mostra a mensagem em vez de abrir o WhatsApp.
export function Zap({ msg, className, children }: { msg: string; className: string; children: ReactNode }) {
  const { previa } = useLoja()
  return temZap() ? (
    <a className={className} href={linkZap(msg)} target="_blank" rel="noopener">{children}</a>
  ) : (
    <button type="button" className={className} onClick={() => previa(msg)}>{children}</button>
  )
}

// palavras com hífen (USB-C, Type-C) não quebram no meio
export const semQuebra = (t: string) =>
  t.split(' ').map((w, i) => (
    <Fragment key={i}>{i > 0 && ' '}{w.includes('-') ? <span className="whitespace-nowrap">{w}</span> : w}</Fragment>
  ))

// escuro: versão para os painéis claros ou cor de cobre da vitrine
export function Adicionar({ p, className = '', escuro = false }: { p: Produto; className?: string; escuro?: boolean }) {
  const { lista, alternar } = useLoja()
  const na = lista.includes(p.id)
  return (
    <ClickSpark sparkColor={['#5ff2d6', '#f2a36b']} sparkCount={10} sparkRadius={34} disabled={na} className={`!h-auto ${className}`}>
      <button type="button" aria-pressed={na} aria-label={`${na ? 'Tirar da lista' : 'Pôr na lista'}: ${p.nome}`} onClick={() => alternar(p.id)}
        className={`btn w-full px-3 ${escuro ? (na ? 'border-2 border-noite text-noite' : 'bg-noite text-marfim hover:bg-petroleo') : na ? 'bg-corrente text-noite' : 'btn-cobre'}`}>
        <span className="relative size-4 shrink-0">
          <Plus className={`absolute inset-0 size-4 transition duration-300 ease-saida ${na ? 'rotate-90 scale-0' : ''}`} />
          <Check className={`absolute inset-0 size-4 transition duration-300 ease-saida ${na ? '' : '-rotate-90 scale-0'}`} />
        </span>
        {na ? 'Na lista' : 'Pôr na lista'}
      </button>
    </ClickSpark>
  )
}
