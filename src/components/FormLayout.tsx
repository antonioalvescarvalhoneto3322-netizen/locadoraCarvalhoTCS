import type { FormEvent, ReactNode } from "react";
import { Alert } from "./Alert";
import { Button } from "./Button";
import { Card } from "./Card";
import { Loading } from "./Loading";

interface FormLayoutProps {
  title: string;
  icon?: string;
  onSubmit: () => void;
  onCancel: () => void;
  children: ReactNode;
  salvando?: boolean;
  carregando?: boolean;
  erroGeral?: string;
  submitLabel?: string;
}

/** A "moldura" de todos os formulários de cadastro: o card, os botões Cancelar e Salvar
 * e o envio do formulário. Assim cada tela só se preocupa com os próprios campos. */
export function FormLayout({
  title,
  icon,
  onSubmit,
  onCancel,
  children,
  salvando,
  carregando,
  erroGeral,
  submitLabel = "Salvar",
}: FormLayoutProps) {
  const enviar = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    onSubmit();
  };

  return (
    <div className="row justify-content-center">
      <div className="col-12 col-lg-9 col-xl-8">
        <form onSubmit={enviar} noValidate>
          <Card
            title={title}
            icon={icon}
            footer={
              <div className="d-flex flex-column-reverse flex-sm-row justify-content-end gap-2">
                <Button label="Cancelar" variant="outline-secondary" icon="x-lg" onClick={onCancel} />
                <Button label={submitLabel} variant="warning" type="submit" icon="check-lg" loading={salvando} disabled={carregando} />
              </div>
            }
          >
            {erroGeral && <Alert type="danger" message={erroGeral} />}
            {carregando ? <Loading /> : children}
          </Card>
        </form>
      </div>
    </div>
  );
}
