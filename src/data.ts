import { DIMENSOES } from './dimensoes'

// TUDO O QUE FALTA DA LOJA SE PREENCHE AQUI.
export const LOJA = {
  nome: 'carga+', // PROVISÓRIO: as fotos não mostram o nome da loja
  nomeProvisorio: true,
  whatsapp: '', // só números: 55 + DDD + número
  desconto: '', // ex. de formato: '5%'. Vazio = aparece como exemplo (XX%)
  endereco: '',
  horario: '',
  instagram: '', // sem @
}

export type Categoria = 'Power banks' | 'Fones' | 'Carregadores' | 'Cabos'
export type Produto = {
  id: string
  cat: Categoria
  numero: string
  unidade: string
  marca: string
  modelo: string
  nome: string
  texto: string
  preco: string // '' mostra "Preço a informar"
  vitrine?: string // frase da vitrine horizontal
}

// Os textos vêm do que está escrito nas caixas. Confira com o produto em mãos.
export const PRODUTOS: Produto[] = [
  { id: 'powerbank-10000', cat: 'Power banks', numero: '10000', unidade: 'mAh', marca: 'Hrebos', modelo: 'HS-927', nome: 'Power bank 10000 mAh', texto: 'Saída de 22,5 W, visor de carga e cabos Type-C e Lightning.', preco: '', vitrine: 'Bateria no bolso' },
  { id: 'fone-br50', cat: 'Fones', numero: '5.4', unidade: 'Bluetooth', marca: "α'Gold Plus", modelo: 'FN-BR50', nome: 'Fone sem fio FN-BR50', texto: 'Ligação HD, bateria de longa duração e estojo de carga.', preco: '', vitrine: 'Música sem fio' },
  { id: 'carregador-hrebos-30w', cat: 'Carregadores', numero: '30', unidade: 'watts', marca: 'Hrebos', modelo: 'CRG-260CI', nome: 'Carregador 30 W para Lightning', texto: 'Vem com cabo Type-C para Lightning.', preco: '', vitrine: 'Tomada e cabo juntos' },
  { id: 'cabo-usbc-60w', cat: 'Cabos', numero: '3', unidade: 'metros', marca: 'Hrebos', modelo: 'CB-479C', nome: 'Cabo USB-C de 3 metros', texto: '60 W, USB-C nas duas pontas, malha trançada.', preco: '', vitrine: 'Longe da tomada' },
  { id: 'kit-carregador-40w', cat: 'Carregadores', numero: '40', unidade: 'watts', marca: "α'Gold Pro", modelo: 'CA40-1/V8', nome: 'Kit carregador 40 W', texto: 'Turbo 9,1 A, com adaptador USB-C.', preco: '' },
  { id: 'fone-bt10', cat: 'Fones', numero: '5.4', unidade: 'Bluetooth', marca: "α'Gold Pro", modelo: 'FN-BT10', nome: 'Fone sem fio FN-BT10', texto: 'Som HiFi, redução de ruído e estojo de carga.', preco: '' },
  { id: 'carregador-agold-30w', cat: 'Carregadores', numero: '30', unidade: 'watts', marca: "α'Gold Pro", modelo: 'CA31-3', nome: 'Carregador 30 W para USB-C', texto: 'Turbo USB-C. Vem com cabo Tipo-C nas duas pontas.', preco: '' },
  { id: 'powerbank-5000', cat: 'Power banks', numero: '5000', unidade: 'mAh', marca: 'Kridi', modelo: 'KD-952', nome: 'Power bank 5000 mAh', texto: 'Fino, carga de 2,1 A e adaptadores Type-C e Lightning.', preco: '' },
  { id: 'cabo-lightning-1m', cat: 'Cabos', numero: '1', unidade: 'metro', marca: 'Kridi', modelo: 'KD-01A', nome: 'Cabo Tipo-C para Lightning', texto: 'Para dados e carregamento turbo.', preco: '' },
]

export const img = (id: string) => ({ src: `./img/${id}.webp`, width: DIMENSOES[id][0], height: DIMENSOES[id][1] })
export const nomeCompleto = (p: Produto) => `${p.nome} (${p.marca} ${p.modelo})`
export const temZap = () => /^55\d{10,11}$/.test(LOJA.whatsapp)
export const linkZap = (msg: string) => `https://wa.me/${LOJA.whatsapp}?text=${encodeURIComponent(msg)}`
export const msgProduto = (p: Produto) => `Olá! Vi no site o ${nomeCompleto(p)}. Qual é o preço e tem disponível?`
export const msgLista = (ps: Produto[]) => 'Olá! Quero saber o preço e a disponibilidade de:\n' + ps.map((p) => '• ' + nomeCompleto(p)).join('\n')
