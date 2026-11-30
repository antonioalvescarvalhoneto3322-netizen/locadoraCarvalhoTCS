import { Link } from "react-router-dom";
import { CarroCarvalho } from "../components/CarroCarvalho";

export function NaoEncontrada() {
  return (
    <div className="text-center py-5">
      <div className="mx-auto mb-4" style={{ maxWidth: 420 }}>
        <CarroCarvalho className="w-100" />
      </div>
      <h1 className="display-5 fw-bold text-warning">404</h1>
      <p className="lead text-secondary">Essa estrada não leva a lugar nenhum.</p>
      <Link to="/" className="btn btn-warning">Voltar ao início</Link>
    </div>
  );
}
