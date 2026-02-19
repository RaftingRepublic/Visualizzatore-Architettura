import { type Node, type Edge } from "reactflow";

/* ───── Data payloads per ogni tipo di nodo ───── */

export interface FolderNodeData {
  label: string;
  isExpanded: boolean;
}

export interface SetNodeData {
  label: string;
}

export interface InfoNodeData {
  label: string;
  content?: string;
  comment?: string | null;
}

/* ───── Union dei tipi nodo ───── */

export type AppNodeData = FolderNodeData | SetNodeData | InfoNodeData;

export type AppNode = Node<AppNodeData>;
export type AppEdge = Edge;

/* ───── Schema JSON importato ───── */

export interface SchemaJson {
  nodes: AppNode[];
  edges: AppEdge[];
}
