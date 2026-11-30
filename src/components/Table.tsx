import type { ReactNode } from "react";
import { Button } from "./Button";

export interface TableColumn<T> {
  header: string;
  /** Como exibir a célula desta coluna para um item. */
  render: (item: T) => ReactNode;
  /** Classes extras da célula (ex.: "text-end", "d-none d-md-table-cell"). */
  className?: string;
}

interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  /** Identificador único de cada linha. */
  getKey: (item: T) => string;
  onEdit?: (item: T) => void;
  onDelete?: (item: T) => void;
  /** Ações adicionais por linha (ex.: botão "Detalhes"). */
  extraActions?: (item: T) => ReactNode;
  emptyMessage?: string;
}

/** Tabela genérica: funciona com qualquer entidade (Table<Marca>, Table<Veiculo>...). */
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
