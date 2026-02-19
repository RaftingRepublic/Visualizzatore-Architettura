"use client";

import React, { memo } from "react";
import { Handle, Position, type NodeProps } from "reactflow";
import { FileText, MessageSquareWarning } from "lucide-react";
import type { InfoNodeData } from "@/types";

function InfoNode({ data }: NodeProps<InfoNodeData>) {
  return (
    <div className="info-node">
      {/* ── Handle di input ── */}
      <Handle type="target" position={Position.Top} className="handle opacity-0" />

      {/* ── Header ── */}
      <div className="info-node__header">
        <FileText size={16} className="info-node__icon" />
        <span className="info-node__label">{data.label}</span>

        {/* Icona commento con tooltip */}
        {data.comment && (
          <span className="info-node__comment-wrapper">
            <MessageSquareWarning size={14} className="info-node__comment-icon" />
            <span className="info-node__tooltip">{data.comment}</span>
          </span>
        )}
      </div>

      {/* ── Dettagli espandibili ── */}
      {data.content && (
        <details className="info-node__details">
          <summary className="info-node__summary">Dettagli</summary>
          <p className="info-node__content">{data.content}</p>
        </details>
      )}

      {/* ── Handle di output ── */}
      <Handle type="source" position={Position.Bottom} className="handle opacity-0" />
    </div>
  );
}

export default memo(InfoNode);
