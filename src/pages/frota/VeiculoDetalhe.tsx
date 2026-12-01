import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { CarImage } from "../../components/CarImage";
import { Card } from "../../components/Card";
import { Loading } from "../../components/Loading";
import { StatusBadge } from "../../components/StatusBadge";
import { Table, type TableColumn } from "../../components/Table";
import type { Locacao } from "../../models/Locacao";
import type { Manutencao } from "../../models/Manutencao";
import { mensagemErro } from "../../service/api";
import { frotaService, type VeiculoCompleto } from "../../service/frotaService";
import { locacaoService } from "../../service/locacaoService";
import { manutencaoService } from "../../service/manutencaoService";
import { formatarData, formatarKm, formatarMoeda, formatarNumero } from "../../utils/formatadores";

const POTENCIA_MAXIMA = 600; // a barra de potência fica cheia em 600 cv (acima disso, fica no máximo)

const colunasManutencao: TableColumn<Manutencao>[] = [
  { header: "Data", render: (m) => formatarData(m.data), className: "text-nowrap" },
  { header: "Serviço", render: (m) => m.descricao },
  { header: "Valor", render: (m) => formatarMoeda(m.valor), className: "text-nowrap" },
  { header: "Status", render: (m) => <StatusBadge status={m.status} /> },
];

export function VeiculoDetalhe() {
  const { id = "" } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [item, setItem] = useState<VeiculoCompleto | undefined>();
  const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
  const [locacoes, setLocacoes] = useState<Locacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([
      frotaService.buscarVeiculoCompleto(id),
      manutencaoService.filtrar({ veiculoId: id }),
      locacaoService.filtrar({ veiculoId: id }),
    ])
      .then(([veiculo, listaManutencoes, listaLocacoes]) => {
        setItem(veiculo);
        setManutencoes(listaManutencoes.sort((a, b) => b.data.localeCompare(a.data)));
        setLocacoes(listaLocacoes);
        if (!veiculo) setErro("Veículo não encontrado.");
      })
      .catch((e: unknown) => setErro(mensagemErro(e)))
      .finally(() => setCarregando(false));
  }, [id]);

  if (carregando) return <Loading />;
  if (!item) {
    return (
      <>
        <Alert type="danger" message={erro || "Veículo não encontrado."} />
        <Link to="/frota" className="btn btn-outline-warning">Voltar para a frota</Link>
      </>
    );
  }

  const { veiculo, modelo, marca, categoria, situacao } = item;
  const potencia = modelo?.potenciaCv ?? 0;
  const percentualPotencia = Math.min(100, Math.round((potencia / POTENCIA_MAXIMA) * 100));
  const vezesAlugado = locacoes.filter((l) => l.status !== "CANCELADA").length;

  const especificacoes = [
    { icone: "calendar3", rotulo: "Ano", valor: `${veiculo.anoFabricacao}/${modelo?.ano ?? ""}` },
    { icone: "palette", rotulo: "Cor", valor: veiculo.cor },
    { icone: "credit-card-2-front", rotulo: "Placa", valor: veiculo.placa },
    { icone: "upc", rotulo: "Chassi", valor: veiculo.chassi },
    { icone: "gear-wide-connected", rotulo: "Motor", valor: modelo?.motor || "—" },
    { icone: "cash-stack", rotulo: "Valor de mercado", valor: formatarMoeda(modelo?.valorMercado ?? 0) },
    { icone: "key", rotulo: "Vezes alugado", valor: String(vezesAlugado) },
  ];

  return (
    <>
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/frota" className="link-warning">Frota</Link></li>
          {categoria && (
            <li className="breadcrumb-item"><Link to={`/frota?classe=${categoria.id}`} className="link-warning">{categoria.nome}</Link></li>
          )}
          <li className="breadcrumb-item active" aria-current="page">{modelo?.nome}</li>
        </ol>
      </nav>

      <div className="row g-4">
        <div className="col-lg-7">
          <CarImage src={modelo?.imagemUrl} alt={`${marca?.nome ?? ""} ${modelo?.nome ?? ""}`} className="rounded-4 border border-warning border-opacity-50 shadow" />
          <p className="small text-secondary mt-2 mb-0">
            <i className="bi bi-camera me-1" aria-hidden="true" />
            Foto ilustrativa do modelo.
          </p>
        </div>

        <div className="col-lg-5">
          <div className="d-flex align-items-center gap-2 mb-2">
            <span className="badge text-bg-dark border border-warning text-warning">
              <i className={`bi bi-${categoria?.icone ?? "car-front"} me-1`} aria-hidden="true" />
              {categoria?.nome}
            </span>
            <StatusBadge status={situacao} />
          </div>
          <div className="text-warning text-uppercase fw-semibold">{marca?.nome}</div>
          <h1 className="display-6 fw-bold mb-3">{modelo?.nome}</h1>

          {/* O destaque da página: a potência do motor */}
          <div className="border border-warning rounded-4 p-3 mb-3 bg-black">
            <div className="d-flex justify-content-between align-items-end">
              <div>
                <div className="small text-secondary text-uppercase">Potência do motor</div>
                <div className="display-5 fw-bold text-warning lh-1">
                  {potencia}
                  <span className="fs-4 ms-1">cv</span>
                </div>
              </div>
              <i className="bi bi-lightning-charge-fill text-warning display-5" aria-hidden="true" />
            </div>
            <div className="progress mt-3" role="progressbar" aria-label="Potência" aria-valuenow={potencia} aria-valuemin={0} aria-valuemax={POTENCIA_MAXIMA} style={{ height: 10 }}>
              <div className="progress-bar bg-warning progress-bar-striped progress-bar-animated" style={{ width: `${percentualPotencia}%` }} />
            </div>
            <div className="small text-secondary mt-1">{modelo?.motor}</div>
          </div>

          <div className="row g-3 mb-3">
            <div className="col-6">
              <div className="border border-secondary-subtle rounded-3 p-3 h-100">
                <div className="small text-secondary text-uppercase">Rodagem</div>
                <div className="fs-4 fw-bold">
                  <i className="bi bi-speedometer2 text-warning me-2" aria-hidden="true" />
                  {formatarNumero(veiculo.kmRodado)}
                  <span className="fs-6 text-secondary ms-1">km</span>
                </div>
              </div>
            </div>
            <div className="col-6">
              <div className="border border-secondary-subtle rounded-3 p-3 h-100">
                <div className="small text-secondary text-uppercase">Diária</div>
                <div className="fs-4 fw-bold text-warning">{formatarMoeda(categoria?.valorLocacao ?? 0)}</div>
              </div>
            </div>
          </div>

          <div className="d-grid gap-2">
            {situacao === "DISPONIVEL" ? (
              <Button label="Alugar este carro" variant="warning" size="lg" icon="key-fill" onClick={() => navigate(`/locacoes/nova?veiculo=${veiculo.id}`)} />
            ) : (
              <Alert
                type="warning"
                message={situacao === "LOCADO" ? "Este carro está locado no momento." : "Este carro está em manutenção no momento."}
              />
            )}
          </div>
        </div>

        <div className="col-lg-5">
          <Card title="Ficha técnica" icon="list-check">
            <ul className="list-group list-group-flush">
              {especificacoes.map((e) => (
                <li key={e.rotulo} className="list-group-item bg-transparent d-flex justify-content-between gap-3 px-0">
                  <span className="text-secondary">
                    <i className={`bi bi-${e.icone} me-2`} aria-hidden="true" />
                    {e.rotulo}
                  </span>
                  <span className="text-end fw-semibold text-break">{e.valor}</span>
                </li>
              ))}
              <li className="list-group-item bg-transparent d-flex justify-content-between px-0">
                <span className="text-secondary">
                  <i className="bi bi-speedometer me-2" aria-hidden="true" />
                  Km rodado
                </span>
                <span className="fw-semibold">{formatarKm(veiculo.kmRodado)}</span>
              </li>
            </ul>
          </Card>
        </div>

        <div className="col-lg-7">
          <Card
            title="Histórico de manutenções"
            icon="tools"
            headerRight={
              <Button label="Registrar" size="sm" variant="outline-warning" icon="plus-lg" onClick={() => navigate(`/manutencoes/nova?veiculo=${veiculo.id}`)} />
            }
          >
            <Table columns={colunasManutencao} data={manutencoes} getKey={(m) => m.id ?? m.data} emptyMessage="Nenhuma manutenção registrada para este veículo." />
          </Card>
        </div>
      </div>
    </>
  );
}
