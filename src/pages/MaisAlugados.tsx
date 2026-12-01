import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Alert } from "../components/Alert";
import { Button } from "../components/Button";
import { CarImage } from "../components/CarImage";
import { Loading } from "../components/Loading";
import { PageHeader } from "../components/PageHeader";
import type { Categoria } from "../models/Categoria";
import { mensagemErro } from "../service/api";
import { categoriaService } from "../service/categoriaService";
import { frotaService, type ModeloRanking } from "../service/frotaService";
import { formatarMoeda } from "../utils/formatadores";

/** Pra onde o clique leva: se tem um carro desse modelo livre, vai direto pra locação.
 * Se todos estiverem locados ou na oficina, abre os detalhes do carro. */
function destino(r: ModeloRanking): string {
  return r.veiculoDisponivelId ? `/locacoes/nova?veiculo=${r.veiculoDisponivelId}` : `/frota/${r.veiculoId ?? ""}`;
}

const medalhas = ["text-warning", "text-light", "text-danger-emphasis"];

export function MaisAlugados() {
  const [ranking, setRanking] = useState<ModeloRanking[]>([]);
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [classe, setClasse] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([frotaService.rankingMaisAlugados(), categoriaService.listar()])
      .then(([lista, listaCategorias]) => {
        setRanking(lista);
        setCategorias(listaCategorias);
      })
      .catch((e: unknown) => setErro(mensagemErro(e)))
      .finally(() => setCarregando(false));
  }, []);

  const filtrado = ranking.filter((r) => !classe || r.categoria?.id === classe);
  const podio = filtrado.slice(0, 3);
  const restante = filtrado.slice(3);
  const maximo = filtrado[0]?.totalLocacoes ?? 1;

  return (
    <>
      <PageHeader title="Modelos mais alugados" icon="trophy" subtitle="Ranking calculado a partir de todas as locações (exceto canceladas). Clique em um carro para alugá-lo." />
      {erro && <Alert type="danger" message={erro} />}

      <div className="d-flex flex-wrap gap-2 mb-4">
        <Button label="Todas as classes" size="sm" variant={classe ? "outline-light" : "warning"} onClick={() => setClasse("")} />
        {categorias.map((c) => (
          <Button key={c.id} label={c.nome} icon={c.icone} size="sm" variant={classe === c.id ? "warning" : "outline-light"} onClick={() => setClasse(c.id ?? "")} />
        ))}
      </div>

      {carregando ? (
        <Loading />
      ) : filtrado.length === 0 ? (
        <p className="text-secondary">Ainda não há locações para esta classe.</p>
      ) : (
        <>
          {/* O pódio: o 1º lugar fica no meio, como num pódio de verdade */}
          <div className="row g-4 mb-4">
            {podio.map((r, i) => (
              <div key={r.modelo.id} className={`col-md-4 ${i === 0 ? "order-md-2" : i === 1 ? "order-md-1" : "order-md-3"}`}>
                <Link
                  to={destino(r)}
                  className={`card bg-dark h-100 overflow-hidden text-decoration-none text-reset ${i === 0 ? "border-warning border-2 shadow-lg" : "border-secondary-subtle"}`}
                >
                  <div className="position-relative">
                    <CarImage src={r.modelo.imagemUrl} alt={r.modelo.nome} />
                    <span className="position-absolute top-0 start-0 m-2 badge rounded-pill text-bg-dark fs-6 border border-warning">
                      <i className={`bi bi-trophy-fill me-1 ${medalhas[i]}`} aria-hidden="true" />
                      {i + 1}º lugar
                    </span>
                  </div>
                  <div className="card-body text-center">
                    <div className="small text-warning text-uppercase fw-semibold">{r.marca?.nome}</div>
                    <h2 className="h5">{r.modelo.nome}</h2>
                    <div className="display-6 fw-bold text-warning">{r.totalLocacoes}</div>
                    <div className="small text-secondary mb-2">locações</div>
                    <div className="small">
                      <span className="text-secondary">Receita:</span> {formatarMoeda(r.receita)}
                    </div>
                  </div>
                  <div className={`card-footer text-center fw-bold ${r.veiculoDisponivelId ? "bg-warning text-dark" : "text-secondary"}`}>
                    {r.veiculoDisponivelId ? (
                      <>
                        <i className="bi bi-key-fill me-2" aria-hidden="true" />
                        Alugar agora
                      </>
                    ) : (
                      "Indisponível no momento · ver detalhes"
                    )}
                  </div>
                </Link>
              </div>
            ))}
          </div>

          {/* Do 4º lugar em diante, numa lista com barrinha de progresso */}
          {restante.length > 0 && (
            <div className="list-group">
              {restante.map((r, i) => (
                <Link
                  key={r.modelo.id}
                  to={destino(r)}
                  className="list-group-item list-group-item-action bg-dark d-flex align-items-center gap-3 py-3"
                >
                  <span className="fs-5 fw-bold text-secondary" style={{ width: 36 }}>{i + 4}º</span>
                  <div className="d-none d-sm-block flex-shrink-0" style={{ width: 96 }}>
                    <CarImage src={r.modelo.imagemUrl} alt={r.modelo.nome} ratio="4x3" className="rounded" />
                  </div>
                  <div className="flex-grow-1">
                    <div className="fw-semibold">
                      {r.marca?.nome} {r.modelo.nome}
                    </div>
                    <div className="progress mt-2" role="progressbar" aria-label="Locações" aria-valuenow={r.totalLocacoes} aria-valuemin={0} aria-valuemax={maximo} style={{ height: 8 }}>
                      <div className="progress-bar bg-warning" style={{ width: `${(r.totalLocacoes / maximo) * 100}%` }} />
                    </div>
                  </div>
                  <div className="text-end">
                    <div className="fw-bold text-warning">{r.totalLocacoes}x</div>
                    <div className="small text-secondary">{formatarMoeda(r.receita)}</div>
                    <div className={`small fw-semibold ${r.veiculoDisponivelId ? "text-warning" : "text-secondary"}`}>
                      {r.veiculoDisponivelId ? "Alugar →" : "Indisponível"}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </>
  );
}
