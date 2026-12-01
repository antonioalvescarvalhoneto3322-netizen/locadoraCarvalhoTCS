import type { Ref } from "react";
import carro from "../assets/carro-carvalho.png";

/** Tamanho da imagem do carro e onde ficam as rodas nela (em pixels).
 * Medimos essas posições na própria imagem pra encaixar as rodas que giram. */
export const CARRO_LARGURA = 1000;
export const CARRO_ALTURA = 326;
const RODAS = [
  { cx: 217.5, cy: 231 },
  { cx: 819, cy: 233 },
];

interface CarroCarvalhoProps {
  className?: string;
}

/** O nosso carro de corrida amarelo nº 1, usado como imagem comum. */
export function CarroCarvalho({ className = "" }: CarroCarvalhoProps) {
  return <img src={carro} alt="Carro de corrida amarelo nº 1 da Locadora Carvalho" className={`img-fluid ${className}`} />;
}

const estiloRoda = { transformBox: "fill-box", transformOrigin: "center" } as const;

function Roda({ cx, cy, rodaRef }: { cx: number; cy: number; rodaRef?: Ref<SVGGElement> }) {
  return (
    <g ref={rodaRef} style={estiloRoda}>
      <circle cx={cx} cy={cy} r={92} fill="#111" />
      <circle cx={cx} cy={cy} r={62} fill="#1b1b1b" stroke="#b8b8b8" strokeWidth={9} />
      {[0, 72, 144, 216, 288].map((angulo) => (
        <rect key={angulo} x={cx - 4} y={cy - 56} width={8} height={44} rx={4} fill="#8a8a8a" transform={`rotate(${angulo} ${cx} ${cy})`} />
      ))}
      <circle cx={cx} cy={cy} r={14} fill="#b8b8b8" />
    </g>
  );
}

interface CarroCarvalhoSvgProps {
  rodaTraseiraRef?: Ref<SVGGElement>;
  rodaDianteiraRef?: Ref<SVGGElement>;
}

/**
 * Versão do carro pra usar dentro de um <svg>, na animação da corrida.
 * As rodas da imagem são paradas, então desenhamos rodas por cima delas.
 * Assim dá pra fazer só as rodas girarem enquanto o carro anda.
 */
export function CarroCarvalhoSvg({ rodaTraseiraRef, rodaDianteiraRef }: CarroCarvalhoSvgProps) {
  return (
    <g>
      <ellipse cx={CARRO_LARGURA / 2} cy={CARRO_ALTURA - 4} rx={CARRO_LARGURA * 0.46} ry={16} fill="#000" opacity={0.5} />
      <image href={carro} width={CARRO_LARGURA} height={CARRO_ALTURA} />
      <Roda cx={RODAS[0].cx} cy={RODAS[0].cy} rodaRef={rodaTraseiraRef} />
      <Roda cx={RODAS[1].cx} cy={RODAS[1].cy} rodaRef={rodaDianteiraRef} />
    </g>
  );
}
