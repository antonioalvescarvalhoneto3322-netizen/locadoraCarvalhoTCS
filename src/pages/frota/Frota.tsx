import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { CarCard } from "../../components/CarCard";
import { Input } from "../../components/Input";
import { Loading } from "../../components/Loading";
import { PageHeader } from "../../components/PageHeader";
import { Select } from "../../components/Select";
import type { Categoria } from "../../models/Categoria";
import { mensagemErro } from "../../service/api";
import { categoriaService } from "../../service/categoriaService";
import { frotaService, type VeiculoCompleto } from "../../service/frotaService";
import { formatarMoeda } from "../../utils/formatadores";

type Ordem = "nome" | "potencia" | "km";

const opcoesOrdem = [
  { value: "nome", label: "Nome do modelo" },
  { value: "potencia", label: "Maior potência" },
  { value: "km", label: "Menor quilometragem" },
];

export function Frota() {
  const [params, setParams] = useSearchParams();
  const classe = params.get("classe") ?? "";
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [frota, setFrota] = useState<VeiculoCompleto[]>([]);
  const [busca, setBusca] = useState("");
  const [ordem, setOrdem] = useState<Ordem>("nome");
  const [soDisponiveis, setSoDisponiveis] = useState(false);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([categoriaService.listar(), frotaService.listarVeiculosCompletos()])
      .then(([listaCategorias, listaFrota]) => {
        setCategorias(listaCategorias);
        setFrota(listaFrota);
      })
      .catch((e: unknown) => setErro(mensagemErro(e)))
      .finally(() => setCarregando(false));
  }, []);

  const selecionarClasse = (id: string) => setParams(id ? { classe: id } : {});
  const categoriaAtual = categorias.find((c) => c.id === classe);

  const termo = busca.trim().toLowerCase();
  const visiveis = frota
    .filter((v) => !classe || v.categoria?.id === classe)
    .filter((v) => !soDisponiveis || v.situacao === "DISPONIVEL")
    .filter((v) => !termo || `${v.marca?.nome} ${v.modelo?.nome} ${v.veiculo.placa}`.toLowerCase().includes(termo))
    .sort((a, b) => {
      if (ordem === "potencia") return (b.modelo?.potenciaCv ?? 0) - (a.modelo?.potenciaCv ?? 0);
      if (ordem === "km") return a.veiculo.kmRodado - b.veiculo.kmRodado;
      return (a.modelo?.nome ?? "").localeCompare(b.modelo?.nome ?? "");
    });

  return (
    <>
      <PageHeader title="Nossa frota" icon="car-front" subtitle="Escolha uma classe para ver os carros que pertencem a ela." />
      {erro && <Alert type="danger" message={erro} />}

      {/* Os cards das classes. Clicou, a frota mostra só os carros daquela classe */}
      <div className="row g-3 mb-4">
        {categorias.map((c) => {
          const ativa = c.id === classe;
          const total = frota.filter((v) => v.categoria?.id === c.id).length;
          return (
            <div key={c.id} className="col-md-4">
              <div className={`card h-100 bg-dark ${ativa ? "border-warning border-2 shadow" : "border-secondary-subtle"}`}>
                <div className="card-body d-flex flex-column">
                  <div className="d-flex align-items-center gap-3 mb-2">
                    <i className={`bi bi-${c.icone} fs-1 ${ativa ? "text-warning" : "text-secondary"}`} aria-hidden="true" />
                    <div>
                      <h2 className="h5 mb-0">{c.nome}</h2>
                      <div className="text-warning fw-bold">{formatarMoeda(c.valorLocacao)}<span className="small text-secondary fw-normal">/dia</span></div>
                    </div>
                  </div>
                  <p className="small text-secondary flex-grow-1">{c.descricao}</p>
                  <Button
                    label={ativa ? `Mostrando ${total} carro(s)` : `Ver ${total} carro(s)`}
                    variant={ativa ? "warning" : "outline-warning"}
                    icon={ativa ? "check2" : "arrow-right"}
                    block
                    onClick={() => selecionarClasse(ativa ? "" : c.id ?? "")}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="row align-items-end">
        <div className="col-md-5">
          <Input label="Buscar" name="busca" type="search" value={busca} onChange={setBusca} placeholder="Marca, modelo ou placa" icon="search" />
        </div>
        <div className="col-sm-6 col-md-3">
          <Select label="Ordenar por" name="ordem" value={ordem} options={opcoesOrdem} onChange={(v) => setOrdem(v as Ordem)} />
        </div>
        <div className="col-sm-6 col-md-4 mb-3 d-flex gap-2">
          <Button label="Só disponíveis" icon={soDisponiveis ? "check-square" : "square"} variant={soDisponiveis ? "success" : "outline-light"} onClick={() => setSoDisponiveis(!soDisponiveis)} />
          {classe && <Button label="Todas as classes" variant="outline-secondary" onClick={() => selecionarClasse("")} />}
        </div>
      </div>

      <h2 className="h5 mb-3">
        {categoriaAtual ? `Classe ${categoriaAtual.nome}` : "Todas as classes"}{" "}
        <span className="badge text-bg-warning">{visiveis.length}</span>
      </h2>

      {carregando ? (
        <Loading message="Carregando a frota..." />
      ) : visiveis.length === 0 ? (
        <p className="text-secondary">Nenhum carro encontrado com esses filtros.</p>
      ) : (
        <div className="row row-cols-1 row-cols-sm-2 row-cols-lg-3 row-cols-xxl-4 g-4">
          {visiveis.map((item) => (
            <div key={item.veiculo.id} className="col">
              <CarCard item={item} />
            </div>
          ))}
        </div>
      )}
    </>
  );
}
