/** An order of a table chosen by one of its columns. */
export interface ColumnSort<Column extends string> {
  column: Column;
  descending: boolean;
}

/**
 * The order after a click on a column's header: its own first direction (the largest first for
 * numbers), then the other one, then back to the table's usual order (null).
 */
export function nextSort<Column extends string>(
  current: ColumnSort<Column> | null,
  column: Column,
  descendingFirst: boolean,
): ColumnSort<Column> | null {
  if (current?.column !== column) return { column, descending: descendingFirst };
  return current.descending === descendingFirst ? { column, descending: !descendingFirst } : null;
}
