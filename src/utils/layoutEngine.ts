import dagre from "dagre";
import { type Node, type Edge } from "reactflow";

/* ───── Dimensioni di default per ogni tipo di nodo ───── */

const NODE_DIMENSIONS: Record<string, { width: number; height: number }> = {
  infoNode: { width: 280, height: 110 },
  setNode: { width: 320, height: 200 },
  folderNode: { width: 400, height: 300 },
};

const DEFAULT_DIM = { width: 250, height: 100 };

/* ───── Padding interno aggiuntivo per nodi container ───── */

const CONTAINER_PADDING = { top: 50, right: 20, bottom: 20, left: 20 };

/* ───── Funzione principale di layout ───── */

export function getLayoutedElements(
  nodes: Node[],
  edges: Edge[],
  direction: "TB" | "LR" = "TB"
): { nodes: Node[]; edges: Edge[] } {
  /*
   * STRATEGIA PER NODI ANNIDATI (compound nodes):
   *
   * Dagre supporta i grafi compound (setParent), ma il suo calcolo delle
   * dimensioni dei nodi padre è limitato. La strategia è:
   *
   * 1. Costruiamo un albero di parentela (parentNode → figli).
   * 2. Facciamo il layout in DUE passate:
   *    a) PRIMA PASSATA: layoutiamo SOLO i nodi foglia e intermedi
   *       all'interno di ogni sotto-gruppo (cioè per ogni parentNode,
   *       creiamo un mini-grafo Dagre con i suoi figli diretti).
   *    b) SECONDA PASSATA: usando le dimensioni calcolate per i container,
   *       layoutiamo i nodi di primo livello (quelli senza parentNode)
   *       in un grafo Dagre globale.
   * 3. Convertiamo le coordinate Dagre (center-based, absolute) in
   *    coordinate React Flow (top-left, relative al parentNode).
   */

  // Costruiamo la mappa di parentela
  const childrenMap = new Map<string, Node[]>();
  const rootNodes: Node[] = [];
  const nodeMap = new Map<string, Node>();

  for (const n of nodes) {
    nodeMap.set(n.id, n);
    const parentId = (n as Node & { parentNode?: string }).parentNode;
    if (parentId) {
      if (!childrenMap.has(parentId)) childrenMap.set(parentId, []);
      childrenMap.get(parentId)!.push(n);
    } else {
      rootNodes.push(n);
    }
  }

  // Mappa per salvare dimensioni calcolate e posizioni assolute
  const computedSizes = new Map<
    string,
    { width: number; height: number }
  >();
  const absolutePositions = new Map<
    string,
    { x: number; y: number }
  >();

  // Funzione ricorsiva: calcola il layout di un gruppo
  function layoutGroup(parentId: string | null): void {
    const children = parentId ? childrenMap.get(parentId) ?? [] : rootNodes;

    // Prima layout dei sotto-gruppi (bottom-up)
    for (const child of children) {
      if (childrenMap.has(child.id)) {
        layoutGroup(child.id);
      }
    }

    // Crea un grafo Dagre per questo livello
    const g = new dagre.graphlib.Graph();
    g.setGraph({
      rankdir: direction,
      nodesep: 80,
      ranksep: 150,
      marginx: 20,
      marginy: 20,
    });
    g.setDefaultEdgeLabel(() => ({}));

    // Aggiungi i nodi figli al grafo
    for (const child of children) {
      const dim =
        computedSizes.get(child.id) ??
        NODE_DIMENSIONS[child.type ?? ""] ??
        DEFAULT_DIM;
      g.setNode(child.id, { width: dim.width, height: dim.height });
    }

    // Aggiungi solo gli edge interni a questo livello
    const childIds = new Set(children.map((c) => c.id));
    for (const edge of edges) {
      if (childIds.has(edge.source) && childIds.has(edge.target)) {
        g.setEdge(edge.source, edge.target);
      }
    }

    // Esegui Dagre
    dagre.layout(g);

    // Leggi le posizioni calcolate
    for (const child of children) {
      const nodeWithPos = g.node(child.id);
      if (nodeWithPos) {
        // Dagre restituisce coordinate del centro
        const absX = nodeWithPos.x - nodeWithPos.width / 2;
        const absY = nodeWithPos.y - nodeWithPos.height / 2;
        absolutePositions.set(child.id, { x: absX, y: absY });
      }
    }

    // Se c'è un parentNode, calcola le dimensioni del container
    if (parentId) {
      const graph = g.graph();
      const gWidth = (graph.width ?? 0) + CONTAINER_PADDING.left + CONTAINER_PADDING.right;
      const gHeight = (graph.height ?? 0) + CONTAINER_PADDING.top + CONTAINER_PADDING.bottom;
      computedSizes.set(parentId, { width: gWidth, height: gHeight });
    }
  }

  // Esegui il layout bottom-up partendo dai root
  layoutGroup(null);

  // Adesso costruisci le posizioni finali React Flow
  const layoutedNodes = nodes.map((node) => {
    const parentId = (node as Node & { parentNode?: string }).parentNode;
    const absPos = absolutePositions.get(node.id) ?? { x: 0, y: 0 };
    const dim =
      computedSizes.get(node.id) ??
      NODE_DIMENSIONS[node.type ?? ""] ??
      DEFAULT_DIM;

    let finalX: number;
    let finalY: number;

    if (parentId) {
      // Posizione relativa al parent
      // I figli nel mini-grafo hanno coordinate assolute rispetto al
      // mini-grafo, quindi vanno tradotte aggiungendo il padding
      finalX = absPos.x + CONTAINER_PADDING.left;
      finalY = absPos.y + CONTAINER_PADDING.top;
    } else {
      // Nodo root: posizione assoluta
      finalX = absPos.x;
      finalY = absPos.y;
    }

    return {
      ...node,
      position: { x: finalX, y: finalY },
      style: {
        ...node.style,
        width: dim.width,
        height: dim.height,
      },
    };
  });

  return { nodes: layoutedNodes, edges };
}
