export interface DataGridColumn {
  key: string;
  header: string;
  width?: string;
  align?: "left" | "center" | "right";
  sortable?: boolean;
  type?: "string" | "int" | "float" | "datetime" | "auto";
}
