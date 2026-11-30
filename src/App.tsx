import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { AppRoutes } from "./AppRoutes";
import { Navbar } from "./components/Navbar";

const ANO_ATUAL = new Date().getFullYear();

function App() {
  const { pathname } = useLocation();

  // Volta ao topo ao trocar de página.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="d-flex flex-column min-vh-100 bg-black text-light">
      <Navbar />
      <main className="container py-4 flex-grow-1">
        <AppRoutes />
      </main>
      <footer className="border-top border-warning border-opacity-50 py-3 text-center small text-secondary">
        <span className="text-warning fw-semibold">Locadora Carvalho</span> · Dirija com confiança ·{" "}
        {ANO_ATUAL}
      </footer>
    </div>
  );
}

export default App;
