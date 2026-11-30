import { useState } from "react";
import { CarroSvg } from "./CarroSvg";

interface CarImageProps {
  src?: string;
  alt: string;
  /** Proporção da imagem (classes "ratio" do Bootstrap). */
  ratio?: "16x9" | "4x3" | "21x9";
  className?: string;
}

/** Foto do carro. Se não houver imagem (ou ela falhar), mostra o carro 2D amarelo. */
export function CarImage({ src, alt, ratio = "16x9", className = "" }: CarImageProps) {
  const [falhou, setFalhou] = useState(false);
  const temImagem = Boolean(src) && !falhou;

  return (
    <div className={`ratio ratio-${ratio} bg-black overflow-hidden ${className}`}>
      {temImagem ? (
        <img src={src} alt={alt} className="w-100 h-100 object-fit-cover" loading="lazy" onError={() => setFalhou(true)} />
      ) : (
        <div className="d-flex align-items-center justify-content-center p-3">
          <CarroSvg className="w-100 h-100" />
        </div>
      )}
    </div>
  );
}
