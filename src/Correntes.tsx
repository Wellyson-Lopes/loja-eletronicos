import { StreamConvergenceBackground } from '@designcodeio/threeui/components/StreamConvergenceBackground'

// ThreeUI Community: correntes de luz atrás do topo (carregado só em tela grande)
export default function Correntes() {
  // o efeito vem azul e vermelho; a camada de cor por cima leva para as cores da marca
  return (
    <div className="relative isolate h-full w-full">
      <StreamConvergenceBackground speed={0.5} fidelity={0.35} saturation={0} brightness={0.9} className="h-full w-full" />
      <div className="absolute inset-0 bg-[linear-gradient(115deg,var(--color-corrente),#1d8f86_45%,var(--color-cobre))] mix-blend-color" />
    </div>
  )
}
