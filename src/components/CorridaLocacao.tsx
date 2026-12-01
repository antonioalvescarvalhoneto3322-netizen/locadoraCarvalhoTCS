import { useEffect, useRef } from "react";
import { Button } from "./Button";
import { CarroCarvalhoSvg } from "./CarroCarvalho";
import { tocarRoncoMotor } from "./motorSom";

interface CorridaLocacaoProps {
  show: boolean;
  /** Mensagem que aparece embaixo da pista (ex.: "Locação #12 registrada!"). */
  message: string;
  /** O que fazer quando a corrida acaba ou quando a pessoa clica em Pular. */
  onFinish: () => void;
}

const DURACAO_MS = 3600;

/**
 * A comemoração quando uma locação é registrada: o carro nº 1 da Carvalho
 * atravessa a pista com ronco de motor.
 * Tudo é animado com a Web Animations API (elemento.animate), então
 * não precisamos de nenhum arquivo CSS, só Bootstrap.
 */
export function CorridaLocacao({ show, message, onFinish }: CorridaLocacaoProps) {
  const carroRef = useRef<SVGGElement>(null);
  const tremorRef = useRef<SVGGElement>(null);
  const rodaTraseiraRef = useRef<SVGGElement>(null);
  const rodaDianteiraRef = useRef<SVGGElement>(null);
  const faixasRef = useRef<SVGGElement>(null);
  const fundoRef = useRef<SVGGElement>(null);
  const onFinishRef = useRef(onFinish);

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    if (!show) return;
    const pararSom = tocarRoncoMotor(DURACAO_MS / 1000);
    const animacoes: Animation[] = [];

    if (carroRef.current) {
      animacoes.push(
        carroRef.current.animate(
          [
            { transform: "translate(-460px, 0)", offset: 0 },
            { transform: "translate(-430px, 0)", offset: 0.12 }, // fica quase parado no começo, como se estivesse esperando o motor encher
            { transform: "translate(300px, -3px)", offset: 0.55 },
            { transform: "translate(1100px, 0)", offset: 1 },
          ],
          { duration: DURACAO_MS, easing: "cubic-bezier(.55,0,.75,1)", fill: "forwards" },
        ),
      );
    }
    if (tremorRef.current) {
      // uma tremidinha na carroceria, pra parecer que está em alta velocidade
      animacoes.push(
        tremorRef.current.animate(
          [{ transform: "translateY(0)" }, { transform: "translateY(-2px)" }, { transform: "translateY(0)" }],
          { duration: 90, iterations: Infinity },
        ),
      );
    }
    for (const roda of [rodaTraseiraRef.current, rodaDianteiraRef.current]) {
      if (roda) {
        animacoes.push(
          roda.animate([{ transform: "rotate(0deg)" }, { transform: "rotate(360deg)" }], {
            duration: 180,
            iterations: Infinity,
          }),
        );
      }
    }
    if (faixasRef.current) {
      animacoes.push(
        faixasRef.current.animate([{ transform: "translateX(0)" }, { transform: "translateX(-160px)" }], {
          duration: 260,
          iterations: Infinity,
        }),
      );
    }
    if (fundoRef.current) {
      animacoes.push(
        fundoRef.current.animate([{ transform: "translateX(0)" }, { transform: "translateX(-200px)" }], {
          duration: 900,
          iterations: Infinity,
        }),
      );
    }

    const timer = window.setTimeout(() => onFinishRef.current(), DURACAO_MS + 200);
    return () => {
      window.clearTimeout(timer);
      animacoes.forEach((a) => a.cancel());
      pararSom();
    };
  }, [show]);

  if (!show) return null;

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 bg-black bg-opacity-75 d-flex align-items-center justify-content-center p-3"
      style={{ zIndex: 2000 }}
      role="dialog"
      aria-modal="true"
      aria-label="Locação registrada"
    >
      <div className="w-100 border border-warning border-2 rounded-4 overflow-hidden bg-black shadow-lg" style={{ maxWidth: 960 }}>
        <svg viewBox="0 0 1000 320" className="d-block w-100" aria-hidden="true">
          <defs>
            <linearGradient id="ceu" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#1a1200" />
              <stop offset="1" stopColor="#000" />
            </linearGradient>
            <pattern id="zebra" width="40" height="14" patternUnits="userSpaceOnUse">
              <rect width="20" height="14" fill="#e53935" />
              <rect x="20" width="20" height="14" fill="#fafafa" />
            </pattern>
          </defs>
          <rect width="1000" height="320" fill="url(#ceu)" />
          {/* arquibancada e luzes do fundo (também andam, pra dar sensação de movimento) */}
          <g ref={fundoRef}>
            {Array.from({ length: 12 }, (_, i) => (
              <g key={i}>
                <rect x={i * 100} y={70} width={80} height={70} fill="#151515" />
                <circle cx={i * 100 + 40} cy={60} r={5} fill="#ffc107" opacity={0.8} />
              </g>
            ))}
          </g>
          <text x={500} y={45} textAnchor="middle" fill="#ffc107" fontSize={26} fontWeight={800} fontFamily="Arial, sans-serif" letterSpacing={6}>
            LOCADORA CARVALHO
          </text>
          {/* a pista: zebra vermelha e branca + asfalto com faixas amarelas */}
          <rect y={150} width={1000} height={14} fill="url(#zebra)" />
          <rect y={164} width={1000} height={156} fill="#2b2b2b" />
          <g ref={faixasRef}>
            {Array.from({ length: 9 }, (_, i) => (
              <rect key={i} x={i * 160} y={238} width={90} height={7} rx={3} fill="#ffc107" />
            ))}
          </g>
          {/* risquinhos brancos que dão a ideia de vento passando */}
          {[190, 215, 285, 300].map((y, i) => (
            <rect key={y} x={60 + i * 210} y={y} width={120 + i * 20} height={2} fill="#ffffff" opacity={0.25} />
          ))}
          {/* o carro: o grupo de fora anda pela pista, o de dentro faz a tremidinha */}
          <g ref={carroRef}>
            <g ref={tremorRef}>
              <g transform="translate(0, 160) scale(0.42)">
                <CarroCarvalhoSvg rodaTraseiraRef={rodaTraseiraRef} rodaDianteiraRef={rodaDianteiraRef} />
              </g>
            </g>
          </g>
        </svg>
        <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 p-3 border-top border-warning">
          <div className="fw-bold text-warning">
            <i className="bi bi-flag-fill me-2" aria-hidden="true" />
            {message}
          </div>
          <Button label="Pular" variant="outline-warning" size="sm" icon="skip-forward-fill" onClick={onFinish} />
        </div>
      </div>
    </div>
  );
}
