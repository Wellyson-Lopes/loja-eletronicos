import { createContext, useContext } from 'react'
import type { Produto } from './data'

export type Loja = {
  lista: string[]
  favoritos: string[]
  alternar: (id: string) => void
  favoritar: (id: string) => void
  ver: (p: Produto) => void
  previa: (msg: string) => void
}
export const LojaCtx = createContext<Loja>(null!)
export const useLoja = () => useContext(LojaCtx)
