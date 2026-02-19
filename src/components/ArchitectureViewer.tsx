"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  type Node,
  type NodeTypes,
  useNodesState,
  useEdgesState,
  BackgroundVariant,
} from "reactflow";
import "reactflow/dist/style.css";

import FolderNode from "@/components/nodes/FolderNode";
import SetNode from "@/components/nodes/SetNode";
import InfoNode from "@/components/nodes/InfoNode";
import { getLayoutedElements } from "@/utils/layoutEngine";
import type { SchemaJson } from "@/types";
import { Upload, Loader2 } from "lucide-react";

import defaultSchema from "../../schema-master.json";

/* ───── Registra custom node types ───── */
const nodeTypes: NodeTypes = {
  folderNode: FolderNode,
  setNode: SetNode,
  infoNode: InfoNode,
};

/* ───── Componente principale ───── */
export default function ArchitectureViewer() {
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [isLoading, setIsLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /* ── Funzione per processare uno schema JSON ── */
  const processSchema = useCallback(
    (schema: SchemaJson) => {
      setIsLoading(true);
      try {
        const { nodes: layoutedNodes, edges: layoutedEdges } =
          getLayoutedElements(schema.nodes, schema.edges);
        setNodes(layoutedNodes);
        setEdges(layoutedEdges);
      } catch (err) {
        console.error("Errore nel layout:", err);
      } finally {
        setIsLoading(false);
      }
    },
    [setNodes, setEdges]
  );

  /* ── Carica schema di default all'avvio ── */
  useEffect(() => {
    processSchema(defaultSchema as SchemaJson);
  }, [processSchema]);

  /* ── Gestione toggle delle cartelle ── */
  useEffect(() => {
    const handler = (e: Event) => {
      const { nodeId } = (e as CustomEvent).detail;

      setNodes((prev) => {
        // Trova lo stato corrente del folder
        const folderNode = prev.find((n) => n.id === nodeId);
        if (!folderNode) return prev;

        const isExpanded = (folderNode.data as { isExpanded?: boolean })
          .isExpanded ?? true;
        const newExpanded = !isExpanded;

        // Raccogli tutti i discendenti ricorsivamente
        const descendants = new Set<string>();
        const collectDescendants = (parentId: string) => {
          for (const n of prev) {
            if (
              (n as Node & { parentNode?: string }).parentNode === parentId
            ) {
              descendants.add(n.id);
              collectDescendants(n.id);
            }
          }
        };
        collectDescendants(nodeId);

        return prev.map((n) => {
          if (n.id === nodeId) {
            return {
              ...n,
              data: { ...n.data, isExpanded: newExpanded },
            };
          }
          if (descendants.has(n.id)) {
            return { ...n, hidden: !newExpanded };
          }
          return n;
        });
      });

      // Nascondi/mostra gli edge collegati ai discendenti
      setEdges((prev) => {
        // Dobbiamo leggere lo stato aggiornato dei nodi (ma non possiamo
        // direttamente, quindi memorizziamo uno snapshot asincrono)
        return prev; // edges si aggiornano tramite hidden dei nodi in RF
      });
    };

    document.addEventListener("folder-toggle", handler);
    return () => document.removeEventListener("folder-toggle", handler);
  }, [setNodes, setEdges]);

  /* ── Importa JSON da file ── */
  const handleImport = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const json = JSON.parse(ev.target?.result as string) as SchemaJson;
          processSchema(json);
        } catch (err) {
          console.error("JSON non valido:", err);
          alert("Il file selezionato non contiene un JSON valido.");
        }
      };
      reader.readAsText(file);
      // Reset input per permettere ri-selezione dello stesso file
      e.target.value = "";
    },
    [processSchema]
  );

  /* ── Colori minimap ── */
  const minimapNodeColor = useCallback((node: Node) => {
    switch (node.type) {
      case "folderNode":
        return "#6366f1";
      case "setNode":
        return "#8b5cf6";
      case "infoNode":
        return "#06b6d4";
      default:
        return "#94a3b8";
    }
  }, []);

  return (
    <div className="viewer">
      {/* ── Header ── */}
      <header className="viewer__header">
        <div className="viewer__title-group">
          <h1 className="viewer__title">Visualizzatore Architetturale</h1>
          <span className="viewer__badge">Schema-Driven</span>
        </div>

        <button className="viewer__import-btn" onClick={handleImport}>
          <Upload size={16} />
          Importa JSON
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleFileChange}
        />
      </header>

      {/* ── Canvas ── */}
      <div className="viewer__canvas">
        {isLoading && (
          <div className="viewer__loading">
            <Loader2 size={32} className="animate-spin" />
            <span>Caricamento layout…</span>
          </div>
        )}

        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.2 }}
          minZoom={0.1}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
          elementsSelectable={true}
          defaultEdgeOptions={{
            style: { stroke: "#6366f1", strokeWidth: 2 },
            animated: true,
          }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={20}
            size={1}
            color="#334155"
          />
          <Controls
            position="bottom-right"
            showInteractive={false}
          />
          <MiniMap
            nodeColor={minimapNodeColor}
            maskColor="rgba(15, 23, 42, 0.7)"
            style={{ background: "#1e293b" }}
          />
        </ReactFlow>
      </div>
    </div>
  );
}
