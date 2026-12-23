import type { Produto } from './data'

// Deixa busca e produto no mesmo formato: "USB C", "usbc", "Type-C" e "Tipo-C" viram "usbc";
// "10.000" vira "10000"; "3 metros" vira "3m"; α vira a.
export const normalizar = (t: string) =>
  t.toLowerCase()
    .replace(/α/g, 'a')
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/['’`´]/g, '')
    .replace(/(\d)\.(\d{3})/g, '$1$2')
    .replace(/\b(usb|type|tipo)[\s-]*c\b/g, 'usbc')
    .replace(/(\d)\s*(metros?|m)\b/g, '$1m')
    .replace(/(\d)\s*(watts?|w)\b/g, '$1w')
    .replace(/(\d)\s*mah\b/g, '$1mah')

export function combina(p: Produto, busca: string) {
  const texto = [p.nome, p.marca, p.modelo, p.cat, `${p.numero} ${p.unidade}`, p.texto].join(' | ')
  const palavras = `${normalizar(texto)} ${normalizar(texto.replace(/-/g, ' '))} ${normalizar(texto).replace(/-/g, '')}`.split(/[\s|,;.()]+/)
  return normalizar(busca).split(/\s+/).filter(Boolean).every((termo) => {
    const t = termo.replace(/-/g, '')
    // número precisa bater inteiro: "3" não pode achar "30 W"
    return palavras.some((w) => (/^\d/.test(t) ? w.startsWith(t) && !/\d/.test(w.charAt(t.length)) : w.includes(t)))
  })
}
