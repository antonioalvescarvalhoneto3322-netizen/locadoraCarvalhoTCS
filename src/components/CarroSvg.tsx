import type { Ref } from "react";

interface CarroSvgProps {
  /** Cor da carroceria (padrão: amarelo Carvalho). */
  cor?: string;
  /** Texto da placa. */
  placa?: string;
  /** Refs das rodas, usadas pela animação da corrida para girá-las. */
  rodaTraseiraRef?: Ref<SVGGElement>;
  rodaDianteiraRef?: Ref<SVGGElement>;
  className?: string;
  /** Desenha só o carro (para ser usado dentro de outro <svg>). */
  embutido?: boolean;
}

const estiloRoda = { transformBox: "fill-box", transformOrigin: "center" } as const;

function Roda({ cx, rodaRef }: { cx: number; rodaRef?: Ref<SVGGElement> }) {
  return (
    <g ref={rodaRef} style={estiloRoda}>
      <circle cx={cx} cy={116} r={27} fill="#0d0d0d" />
      <circle cx={cx} cy={116} r={17} fill="#3a3a3a" stroke="#ffc107" strokeWidth={2} />
      {[0, 72, 144, 216, 288].map((angulo) => (
        <rect
          key={angulo}
          x={cx - 2}
          y={100}
          width={4}
          height={16}
          rx={2}
          fill="#bdbdbd"
          transform={`rotate(${angulo} ${cx} 116)`}
        />
      ))}
      <circle cx={cx} cy={116} r={4} fill="#ffc107" />
    </g>
  );
}

/** Desenho 2D (vista lateral) de um esportivo com a placa "CARVALHO". */
export function CarroSvg({
  cor = "#ffc107",
  placa = "CARVALHO",
  rodaTraseiraRef,
  rodaDianteiraRef,
  className,
  embutido,
}: CarroSvgProps) {
  const desenho = (
    <g>
      {/* sombra */}
      <ellipse cx={205} cy={146} rx={185} ry={8} fill="#000" opacity={0.45} />
      {/* carroceria */}
      <path
        d="M22 110 L22 93 Q24 80 42 76 L112 66 Q142 40 192 33 L252 33 Q288 36 318 62 L362 70 Q388 75 390 93 L390 110 Q390 117 382 117 L337 117 A34 34 0 0 0 269 117 L137 117 A34 34 0 0 0 69 117 L30 117 Q22 117 22 110 Z"
        fill={cor}
        stroke="#1a1a1a"
        strokeWidth={2.5}
      />
      {/* faixa lateral */}
      <path d="M60 98 L370 92" stroke="#1a1a1a" strokeWidth={5} strokeLinecap="round" />
      {/* janelas */}
      <path d="M128 66 Q152 45 192 40 L229 40 L233 66 Z" fill="#141414" />
      <path d="M241 40 L255 40 Q282 45 302 66 L245 66 Z" fill="#141414" />
      <path d="M140 63 Q158 49 186 45" stroke="#ffffff" strokeOpacity={0.35} strokeWidth={3} fill="none" />
      {/* maçaneta e retrovisor */}
      <rect x={210} y={74} width={18} height={4} rx={2} fill="#1a1a1a" />
      <path d="M300 64 L312 58 L316 66 Z" fill="#1a1a1a" />
      {/* farol e lanterna */}
      <path d="M372 80 Q386 82 388 90 L370 90 Z" fill="#fff7c2" />
      <rect x={22} y={82} width={10} height={9} rx={2} fill="#e53935" />
      {/* aerofólio */}
      <path d="M30 72 L62 70 L62 76 L34 78 Z" fill="#1a1a1a" />
      {/* placa Mercosul */}
      <g>
        <rect x={2} y={93} width={74} height={24} rx={3} fill="#fafafa" stroke="#1a1a1a" strokeWidth={1.5} />
        <rect x={2} y={93} width={74} height={6} rx={2} fill="#1e4fa3" />
        <text x={39} y={98} textAnchor="middle" fontSize={4.5} fill="#fff" fontFamily="Arial, sans-serif">
          BRASIL
        </text>
        <text x={39} y={112.5} textAnchor="middle" fontSize={11} fontWeight={700} fill="#111" fontFamily="Arial, sans-serif" letterSpacing={0.5}>
          {placa}
        </text>
      </g>
      <Roda cx={103} rodaRef={rodaTraseiraRef} />
      <Roda cx={303} rodaRef={rodaDianteiraRef} />
    </g>
  );

  if (embutido) return desenho;

  return (
    <svg viewBox="0 0 400 160" className={className} role="img" aria-label="Carro amarelo da Locadora Carvalho">
      {desenho}
    </svg>
  );
}
