import { createHash } from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

// pede as fontes junto com o JavaScript, para o texto não mudar de tamanho depois
const preCarregaFontes: Plugin = {
  name: 'pre-carrega-fontes',
  transformIndexHtml: (_, ctx) => Object.keys(ctx.bundle ?? {})
    .filter((f) => /-latin-wght-normal.*\.woff2$/.test(f))
    .map((f) => ({ tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', href: './' + f, crossorigin: true }, injectTo: 'head' })),
}

// gera o sw.js com a lista dos arquivos desta versão (funciona em qualquer hospedagem estática)
const servico: Plugin = {
  name: 'servico',
  apply: 'build',
  generateBundle(_, bundle) {
    const pub = path.resolve(import.meta.dirname, 'public')
    const fixos = (fs.readdirSync(pub, { recursive: true }) as string[]).filter((f) => fs.statSync(path.join(pub, f)).isFile())
    const nomes = Object.keys(bundle).filter((f) => f !== 'index.html')
    const resumo = createHash('sha256')
    fixos.forEach((f) => resumo.update(f).update(fs.readFileSync(path.join(pub, f))))
    resumo.update(nomes.join()).update(fs.readFileSync(path.resolve(import.meta.dirname, 'index.html')))
    const lista = ['./', ...[...nomes, ...fixos].map((f) => './' + f.replaceAll('\\', '/'))]
    this.emitFile({
      type: 'asset',
      fileName: 'sw.js',
      source: fs.readFileSync(path.resolve(import.meta.dirname, 'sw.modelo.js'), 'utf-8')
        .replace('__VERSAO__', resumo.digest('hex').slice(0, 10))
        .replace('__ARQUIVOS__', JSON.stringify(lista)),
    })
  },
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), preCarregaFontes, servico],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } },
})
