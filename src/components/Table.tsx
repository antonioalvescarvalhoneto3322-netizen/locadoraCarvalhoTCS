import type { ReactNode } from "react";
import { Button } from "./Button";

export interface TableColumn<T> {
  header: string;
  /** Recebe a linha e diz o que aparece nesta coluna. É aqui que cada tela decide o conteúdo. */
  render: (item: T) => ReactNode;
  /** Classes extras pra coluna. Ex.: "d-none d-md-table-cell" esconde a coluna no celular. */
  className?: string;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  /** Diz qual é o id de cada linha. O React precisa disso pra saber qual linha mudou. */
  getKey: (item: T) => string;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  /** Botões extras em cada linha, além de Editar e Excluir (ex.: "Detalhes"). */
  extraActions?: (item: T) => ReactNode;
  emptyMessage?: string;
}

/** A tabela que serve pra qualquer coisa: Table<Marca>, Table<Veiculo>, Table<Cliente>...
 * Ela não sabe o que é uma marca. Só recebe a lista e as colunas, e cada coluna diz o que mostrar. */
export function Table<T>({
  columns,
  data,
  getKey,
  onEdit,
  onDelete,
  extraActions,
  emptyMessage = "Nenhum registro encontrado.",
}: TableProps<T>) {
  const temAcoes = Boolean(onEdit || onDelete || extraActions);

  return (
    <div className="table-responsive">
      <table className="table table-dark table-striped table-hover align-middle mb-0">
        <thead>
          <tr>
            {columns.map((coluna) => (
              <th key={coluna.header} className={`text-warning text-nowrap ${coluna.className ?? ""}`}>
                {coluna.header}
              </th>
            ))}
            {temAcoes && <th className="text-warning text-end">Ações</th>}
          </tr>
        </thead>
        <tbody>
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length + (temAcoes ? 1 : 0)} className="text-center text-secondary py-4">
                {emptyMessage}
              </td>
            </tr>
          )}
          {data.map((item) => (
            <tr key={getKey(item)}>
              {columns.map((coluna) => (
                <td key={coluna.header} className={coluna.className}>
                  {coluna.render(item)}
                </td>
              ))}
              {temAcoes && (
                <td className="text-end text-nowrap">
                  <div className="d-inline-flex gap-1">
                    {extraActions?.(item)}
                    {onEdit && (
                      <Button label="Editar" icon="pencil" size="sm" variant="outline-warning" iconOnly onClick={() => onEdit(item)} />
                    )}
                    {onDelete && (
                      <Button label="Excluir" icon="trash" size="sm" variant="outline-danger" iconOnly onClick={() => onDelete(item)} />
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
