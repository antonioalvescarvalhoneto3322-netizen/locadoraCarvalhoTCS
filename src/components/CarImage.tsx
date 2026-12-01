import { useState } from "react";
import { CarroCarvalho } from "./CarroCarvalho";

interface CarImageProps {
  src?: string;
  alt: string;
  /** Formato da moldura da foto (usa as classes "ratio" do Bootstrap). */
  ratio?: "16x9" | "4x3" | "21x9";
  className?: string;
}

/** Mostra a foto do carro. Se o modelo não tiver foto, ou se ela não carregar,
 * entra o nosso carro de corrida no lugar, pra não ficar um buraco na tela. */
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
