import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";

interface ItemMenu {
  to: string;
  label: string;
  icon: string;
}

const principais: ItemMenu[] = [
  { to: "/", label: "Início", icon: "house" },
  { to: "/frota", label: "Frota", icon: "car-front" },
  { to: "/mais-alugados", label: "Mais alugados", icon: "trophy" },
  { to: "/locacoes", label: "Locações", icon: "key" },
];

const cadastros: ItemMenu[] = [
  { to: "/clientes", label: "Clientes", icon: "people" },
  { to: "/veiculos", label: "Veículos", icon: "car-front-fill" },
  { to: "/manutencoes", label: "Manutenções", icon: "tools" },
  { to: "/modelos", label: "Modelos", icon: "collection" },
  { to: "/marcas", label: "Marcas", icon: "tags" },
  { to: "/categorias", label: "Classes", icon: "layers" },
];

export function Navbar() {
  const [aberto, setAberto] = useState(false);
  const [cadastrosAberto, setCadastrosAberto] = useState(false);
  const { pathname } = useLocation();
  const emCadastro = cadastros.some((c) => pathname.startsWith(c.to));

  const fechar = () => {
    setAberto(false);
    setCadastrosAberto(false);
  };

  const classeLink = ({ isActive }: { isActive: boolean }) =>
    `nav-link px-lg-3 ${isActive ? "active text-warning fw-semibold" : ""}`;

  return (
    <nav className="navbar navbar-expand-lg bg-black border-bottom border-warning border-2 sticky-top" data-bs-theme="dark">
      <div className="container">
        <Link to="/" className="navbar-brand py-0" onClick={fechar}>
          <img src={logo} alt="Locadora Carvalho - Dirija com confiança" height={48} />
        </Link>

        <button
          className="navbar-toggler border-warning"
          type="button"
          aria-label="Abrir menu"
          aria-expanded={aberto}
          onClick={() => setAberto(!aberto)}
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className={`collapse navbar-collapse ${aberto ? "show" : ""}`}>
          <ul className="navbar-nav ms-auto align-items-lg-center">
            {principais.map((item) => (
              <li key={item.to} className="nav-item">
                <NavLink to={item.to} end={item.to === "/"} className={classeLink} onClick={fechar}>
                  <i className={`bi bi-${item.icon} me-1`} aria-hidden="true" />
                  {item.label}
                </NavLink>
              </li>
            ))}
            <li className="nav-item dropdown">
              <button
                type="button"
                className={`nav-link dropdown-toggle px-lg-3 ${emCadastro ? "active text-warning fw-semibold" : ""}`}
                aria-expanded={cadastrosAberto}
                onClick={() => setCadastrosAberto(!cadastrosAberto)}
              >
                <i className="bi bi-folder2-open me-1" aria-hidden="true" />
                Cadastros
              </button>
              <ul className={`dropdown-menu dropdown-menu-end bg-black border-warning ${cadastrosAberto ? "show" : ""}`}>
                {cadastros.map((item) => (
                  <li key={item.to}>
                    <NavLink
                      to={item.to}
                      className={({ isActive }) => `dropdown-item ${isActive ? "active bg-warning text-dark" : ""}`}
                      onClick={fechar}
                    >
                      <i className={`bi bi-${item.icon} me-2`} aria-hidden="true" />
                      {item.label}
                    </NavLink>
                  </li>
                ))}
              </ul>
            </li>
            <li className="nav-item ms-lg-3 my-2 my-lg-0">
              <Link to="/locacoes/nova" className="btn btn-warning fw-bold w-100" onClick={fechar}>
                <i className="bi bi-key-fill me-2" aria-hidden="true" />
                Alugar agora
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}
