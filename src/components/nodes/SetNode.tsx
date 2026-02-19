"use client";

import React, { memo } from "react";
import { type NodeProps } from "reactflow";
import { Layers } from "lucide-react";
import type { SetNodeData } from "@/types";

function SetNode({ data }: NodeProps<SetNodeData>) {
  return (
    <div className="set-node" style={{ width: "100%", height: "100%" }}>
      {/* ── Header ── */}
      <div className="set-node__header">
        <Layers size={16} className="set-node__icon" />
        <span className="set-node__label">{data.label}</span>
      </div>

      {/* ── Area figli ── */}
      <div className="set-node__children" />
    </div>
  );
}

export default memo(SetNode);
