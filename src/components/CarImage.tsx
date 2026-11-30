import { useState } from "react";
import { CarroCarvalho } from "./CarroCarvalho";

interface CarImageProps {
  src?: string;
  alt: string;
  /** Proporção da imagem (classes "ratio" do Bootstrap). */
  ratio?: "16x9" | "4x3" | "21x9";
  className?: string;
}

/** Foto do carro. Se não houver imagem (ou ela falhar), mostra o carro de corrida da Carvalho. */
export function CarImage({ src, alt, ratio = "16x9", className = "" }: CarImageProps) {
  const [falhou, setFalhou] = useState(false);
  const temImagem = Boolean(src) && !falhou;

  return (
    <div className={`ratio ratio-${ratio} bg-black overflow-hidden ${className}`}>
      {temImagem ? (
        <img src={src} alt={alt} className="w-100 h-100 object-fit-cover" loading="lazy" onError={() => setFalhou(true)} />
      ) : (
        <div className="d-flex align-items-center justify-content-center p-3">
          <CarroCarvalho className="w-100" />
        </div>
      )}
    </div>
  );
}
