"use client";

import React, { memo } from "react";
import { type NodeProps } from "reactflow";
import { Folder, Eye, EyeOff } from "lucide-react";
import type { FolderNodeData } from "@/types";

interface FolderNodeProps extends NodeProps<FolderNodeData> {
  onToggle?: (nodeId: string) => void;
}

function FolderNode({ id, data }: FolderNodeProps) {
  const isExpanded = data.isExpanded ?? true;

  return (
    <div
      className={`folder-node ${isExpanded ? "folder-node--expanded" : "folder-node--collapsed"}`}
      style={{ width: "100%", height: "100%" }}
    >
      {/* ── Header ── */}
      <div className="folder-node__header">
        <Folder size={18} className="folder-node__icon" />
        <span className="folder-node__label">{data.label}</span>

        <button
          className="folder-node__toggle"
          onClick={(e) => {
            e.stopPropagation();
            const event = new CustomEvent("folder-toggle", {
              detail: { nodeId: id },
              bubbles: true,
            });
            e.currentTarget.dispatchEvent(event);
          }}
          title={isExpanded ? "Nascondi figli" : "Mostra figli"}
        >
          {isExpanded ? <Eye size={16} /> : <EyeOff size={16} />}
        </button>
      </div>

      {/* ── Area figli (i nodi figli vengono renderizzati da React Flow) ── */}
      <div className="folder-node__children" />
    </div>
  );
}

export default memo(FolderNode);
