"use client"
/* eslint-disable react/no-unescaped-entities */
import { useState } from 'react'

interface TreeNode {
  value: number;
  left?: TreeNode;
  right?: TreeNode;
}

export function TreeVisualizer({ tree }: { tree: TreeNode }) {
  const [selectedNode, setSelectedNode] = useState<number | null>(null)
  
  const renderTree = (node: TreeNode | undefined, x: number, y: number, level: number) => {
    if (!node) return null
    
    const nodeSize = 40
    const horizontalSpacing = Math.max(100, 200 / level)
    const verticalSpacing = 80
    
    return (
      <g key={`${x}-${y}`}>
        {/* Draw lines to children */}
        {node.left && (
          <line
            x1={x}
            y1={y + nodeSize / 2}
            x2={x - horizontalSpacing}
            y2={y + verticalSpacing - nodeSize / 2}
            stroke="rgb(var(--muted))"
            strokeWidth="2"
          />
        )}
        {node.right && (
          <line
            x1={x}
            y1={y + nodeSize / 2}
            x2={x + horizontalSpacing}
            y2={y + verticalSpacing - nodeSize / 2}
            stroke="rgb(var(--muted))"
            strokeWidth="2"
          />
        )}
        
        {/* Draw node */}
        <circle
          cx={x}
          cy={y}
          r={nodeSize / 2}
          fill={selectedNode === node.value ? "rgb(var(--link))" : "rgb(var(--card))"}
          stroke="rgb(var(--border))"
          strokeWidth="2"
          className="cursor-pointer transition-colors"
          onClick={() => setSelectedNode(node.value === selectedNode ? null : node.value)}
        />
        <text
          x={x}
          y={y + 5}
          textAnchor="middle"
          className="text-sm font-medium fill-current text-slate-900 dark:text-slate-100"
        >
          {node.value}
        </text>
        
        {/* Draw children */}
        {node.left && renderTree(node.left, x - horizontalSpacing, y + verticalSpacing, level + 1)}
        {node.right && renderTree(node.right, x + horizontalSpacing, y + verticalSpacing, level + 1)}
      </g>
    )
  }
  
  // Calculate tree depth for sizing
  const getTreeDepth = (node: TreeNode | undefined): number => {
    if (!node) return 0
    return 1 + Math.max(getTreeDepth(node.left), getTreeDepth(node.right))
  }
  
  const depth = getTreeDepth(tree)
  const width = Math.max(400, depth * 150)
  const height = Math.max(300, depth * 80)
  
  return (
    <div className="p-4 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
      <div className="mb-4">
        <h3 className="text-lg font-semibold mb-2">Visualisation d&apos;arbre binaire</h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Cliquez sur les nœuds pour les mettre en évidence
        </p>
      </div>
      
      <div className="flex justify-center overflow-auto">
        <svg width={width} height={height} className="min-w-full">
          {renderTree(tree, width / 2, 40, 1)}
        </svg>
      </div>
      
      {selectedNode !== null && (
        <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-700 rounded-md">
          <p className="text-sm">
            Nœud sélectionné: <span className="font-medium">{selectedNode}</span>
          </p>
        </div>
      )}
    </div>
  )
}
