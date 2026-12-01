import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import logo from "../assets/logo.png";
import { Alert } from "../components/Alert";
import { CarCard } from "../components/CarCard";
import { CarroCarvalho } from "../components/CarroCarvalho";
import type { Categoria } from "../models/Categoria";
import { mensagemErro } from "../service/api";
import { categoriaService } from "../service/categoriaService";
import { clienteService } from "../service/clienteService";
import { frotaService, type ModeloRanking, type VeiculoCompleto } from "../service/frotaService";
import { formatarMoeda } from "../utils/formatadores";

export function Home() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [frota, setFrota] = useState<VeiculoCompleto[]>([]);
  const [ranking, setRanking] = useState<ModeloRanking[]>([]);
  const [totalClientes, setTotalClientes] = useState(0);
  const [erro, setErro] = useState("");

  useEffect(() => {
    Promise.all([
      categoriaService.listar(),
      frotaService.listarVeiculosCompletos(),
      frotaService.rankingMaisAlugados(),
      clienteService.listar(),
    ])
      .then(([listaCategorias, listaFrota, listaRanking, clientes]) => {
        setCategorias(listaCategorias);
        setFrota(listaFrota);
        setRanking(listaRanking);
        setTotalClientes(clientes.length);
      })
      .catch((e: unknown) => setErro(mensagemErro(e)));
  }, []);

  const contar = (situacao: VeiculoCompleto["situacao"]) => frota.filter((v) => v.situacao === situacao).length;
  const destaques = ranking
    .slice(0, 3)
    .map((r) => frota.find((v) => v.modelo?.id === r.modelo.id && v.situacao === "DISPONIVEL") ?? frota.find((v) => v.modelo?.id === r.modelo.id))
    .filter((v): v is VeiculoCompleto => Boolean(v));

  const indicadores = [
    { icone: "car-front-fill", rotulo: "Carros na frota", valor: frota.length },
    { icone: "check-circle", rotulo: "Disponíveis agora", valor: contar("DISPONIVEL") },
    { icone: "key", rotulo: "Locados", valor: contar("LOCADO") },
    { icone: "people", rotulo: "Clientes", valor: totalClientes },
  ];

  return (
    <>
      {erro && <Alert type="danger" message={erro} />}

      {/* Topo da página: logo, frase de apresentação e o carro de corrida */}
      <section className="row align-items-center g-4 py-4 py-lg-5">
        <div className="col-lg-6 text-center text-lg-start">
          <img src={logo} alt="Locadora Carvalho" className="img-fluid mb-4" />
          <p className="lead text-secondary">
            Só carros de luxo: de SUVs executivos a Ferrari e Lamborghini. Escolha a classe, veja a potência de cada carro e saia dirigindo com confiança.
          </p>
          <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center justify-content-lg-start">
            <Link to="/frota" className="btn btn-warning btn-lg fw-bold">
              <i className="bi bi-car-front me-2" aria-hidden="true" />
              Ver a frota
            </Link>
            <Link to="/locacoes/nova" className="btn btn-outline-warning btn-lg">
              <i className="bi bi-key me-2" aria-hidden="true" />
              Fazer uma locação
            </Link>
          </div>
        </div>
        <div className="col-lg-6">
          <div className="bg-dark border border-warning border-opacity-50 rounded-4 p-4">
            <CarroCarvalho className="w-100" />
          </div>
        </div>
      </section>

      {/* Os números da frota: total, disponíveis, locados e clientes */}
      <section className="row g-3 mb-5">
        {indicadores.map((i) => (
          <div key={i.rotulo} className="col-6 col-md-3">
            <div className="border border-secondary-subtle rounded-3 p-3 text-center h-100 bg-dark">
              <i className={`bi bi-${i.icone} text-warning fs-3`} aria-hidden="true" />
              <div className="fs-3 fw-bold">{i.valor}</div>
              <div className="small text-secondary">{i.rotulo}</div>
            </div>
          </div>
        ))}
      </section>

      {/* As três classes, cada uma levando pra frota já filtrada */}
      <section className="mb-5">
        <h2 className="h4 fw-bold mb-3">
          <i className="bi bi-layers text-warning me-2" aria-hidden="true" />
          Escolha sua classe
        </h2>
        <div className="row g-4">
          {categorias.map((c) => (
            <div key={c.id} className="col-md-4">
              <Link to={`/frota?classe=${c.id}`} className="card h-100 bg-dark border-secondary-subtle text-decoration-none text-reset">
                <div className="card-body">
                  <i className={`bi bi-${c.icone} text-warning display-5`} aria-hidden="true" />
                  <h3 className="h4 mt-2">{c.nome}</h3>
                  <p className="text-secondary small">{c.descricao}</p>
                </div>
                <div className="card-footer d-flex justify-content-between align-items-center border-secondary-subtle">
                  <span>
                    a partir de <strong className="text-warning">{formatarMoeda(c.valorLocacao)}</strong>/dia
                  </span>
                  <span className="badge text-bg-warning">{frota.filter((v) => v.categoria?.id === c.id).length} carros</span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Os 3 mais alugados: clicando, já vai pra tela de alugar */}
      {destaques.length > 0 && (
        <section className="mb-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h4 fw-bold mb-0">
              <i className="bi bi-trophy text-warning me-2" aria-hidden="true" />
              Os mais alugados
            </h2>
            <Link to="/mais-alugados" className="link-warning">
              Ver ranking <i className="bi bi-arrow-right" aria-hidden="true" />
            </Link>
          </div>
          <div className="row row-cols-1 row-cols-md-3 g-4">
            {destaques.map((item) => (
              <div key={item.veiculo.id} className="col">
                {item.situacao === "DISPONIVEL" ? (
                  <CarCard item={item} to={`/locacoes/nova?veiculo=${item.veiculo.id}`} cta="Alugar agora" />
                ) : (
                  <CarCard item={item} />
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
