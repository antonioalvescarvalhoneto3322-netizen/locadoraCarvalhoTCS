import { statusLocacaoLabel, type StatusLocacao } from "../models/Locacao";
import { statusManutencaoLabel, type StatusManutencao } from "../models/Manutencao";
import { statusPagamentoLabel, type StatusPagamento } from "../models/Pagamento";
import { situacaoVeiculoLabel, type SituacaoVeiculo } from "../models/Veiculo";

export type Status = SituacaoVeiculo | StatusLocacao | StatusPagamento | StatusManutencao;

const config: Record<Status, { label: string; classe: string; icone: string }> = {
  DISPONIVEL: { label: situacaoVeiculoLabel.DISPONIVEL, classe: "text-bg-success", icone: "check-circle" },
  LOCADO: { label: situacaoVeiculoLabel.LOCADO, classe: "text-bg-warning", icone: "key" },
  MANUTENCAO: { label: situacaoVeiculoLabel.MANUTENCAO, classe: "text-bg-danger", icone: "tools" },
  ABERTA: { label: statusLocacaoLabel.ABERTA, classe: "text-bg-warning", icone: "hourglass-split" },
  FINALIZADA: { label: statusLocacaoLabel.FINALIZADA, classe: "text-bg-success", icone: "flag" },
  CANCELADA: { label: statusLocacaoLabel.CANCELADA, classe: "text-bg-secondary", icone: "x-circle" },
  PENDENTE: { label: statusPagamentoLabel.PENDENTE, classe: "text-bg-warning", icone: "clock" },
  PAGO: { label: statusPagamentoLabel.PAGO, classe: "text-bg-success", icone: "check2" },
  ESTORNADO: { label: statusPagamentoLabel.ESTORNADO, classe: "text-bg-secondary", icone: "arrow-counterclockwise" },
  EM_ANDAMENTO: { label: statusManutencaoLabel.EM_ANDAMENTO, classe: "text-bg-danger", icone: "tools" },
  CONCLUIDA: { label: statusManutencaoLabel.CONCLUIDA, classe: "text-bg-success", icone: "check2-all" },
};

interface StatusBadgeProps {
  status: Status;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { label, classe, icone } = config[status];
  return (
    <span className={`badge rounded-pill ${classe}`}>
      <i className={`bi bi-${icone} me-1`} aria-hidden="true" />
      {label}
    </span>
  );
}
