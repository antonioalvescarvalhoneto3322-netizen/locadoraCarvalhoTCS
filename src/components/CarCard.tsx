import { Link } from "react-router-dom";
import type { VeiculoCompleto } from "../service/frotaService";
import { formatarKm, formatarMoeda } from "../utils/formatadores";
import { CarImage } from "./CarImage";
import { StatusBadge } from "./StatusBadge";

interface CarCardProps {
  item: VeiculoCompleto;
  /** Pra onde o card leva quando clicado. Se não passar nada, abre os detalhes do carro. */
  to?: string;
  /** Texto do rodapé do card. O padrão é "Ver potência e detalhes". */
  cta?: string;
}

/** O card de cada carro na vitrine: foto, marca, modelo, km rodados e o preço da diária. */
export function CarCard({ item, to, cta = "Ver potência e detalhes" }: CarCardProps) {
  const { veiculo, modelo, marca, categoria, situacao } = item;

  return (
    <Link
      to={to ?? `/frota/${veiculo.id}`}
      className="card h-100 bg-dark border-secondary-subtle text-decoration-none text-reset shadow-sm overflow-hidden"
    >
      <div className="position-relative">
        <CarImage src={modelo?.imagemUrl} alt={`${marca?.nome ?? ""} ${modelo?.nome ?? ""}`} />
        <div className="position-absolute top-0 end-0 m-2">
          <StatusBadge status={situacao} />
        </div>
      </div>
      <div className="card-body">
        <div className="small text-warning text-uppercase fw-semibold">{marca?.nome}</div>
        <h3 className="h5 card-title mb-1">{modelo?.nome ?? "Modelo não encontrado"}</h3>
        <div className="text-secondary small mb-3">
          {veiculo.anoFabricacao} · {veiculo.cor} · {veiculo.placa}
        </div>
        <div className="d-flex justify-content-between align-items-end">
          <div>
            <i className="bi bi-speedometer2 text-warning me-1" aria-hidden="true" />
            {formatarKm(veiculo.kmRodado)}
          </div>
          <div className="text-end">
            <div className="small text-secondary">diária</div>
            <div className="fw-bold text-warning">{formatarMoeda(categoria?.valorLocacao ?? 0)}</div>
          </div>
        </div>
      </div>
      <div className="card-footer border-secondary-subtle text-center text-warning small fw-semibold">
        {cta} <i className="bi bi-arrow-right" aria-hidden="true" />
      </div>
    </Link>
  );
}
