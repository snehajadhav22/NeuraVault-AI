import React, { useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw } from "lucide-react";

const KnowledgeGraph = ({ data }) => {
  const svgRef = useRef(null);
  const [nodes, setNodes] = useState([]);
  const [links, setLinks] = useState([]);
  const [selectedNode, setSelectedNode] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const dragNodeRef = useRef(null);

  // Initialize nodes and links
  useEffect(() => {
    if (!data || !data.nodes || data.nodes.length === 0) return;

    const width = 600;
    const height = 400;

    // Map incoming nodes, assigning random start coordinates in the center area
    const initialNodes = data.nodes.map((node) => ({
      ...node,
      x: width / 2 + (Math.random() - 0.5) * 200,
      y: height / 2 + (Math.random() - 0.5) * 200,
      vx: 0,
      vy: 0,
      radius: node.type === "project" ? 18 : node.type === "document" ? 14 : 12,
    }));

    setNodes(initialNodes);
    setLinks(data.links);
  }, [data]);

  // Run custom Physics Simulation Loop
  useEffect(() => {
    if (nodes.length === 0) return;

    let animationFrameId;
    const width = 600;
    const height = 400;

    const runSimulation = () => {
      setNodes((currentNodes) => {
        // Deep copy node positions to compute updates
        const updatedNodes = currentNodes.map((n) => ({ ...n }));

        const repulsion = 400; // Force repelling nodes
        const attraction = 0.05; // Spring force for linked nodes
        const centerGravity = 0.02; // Center attraction
        const friction = 0.85; // Air resistance

        // 1. Repulsion force between ALL node pairs
        for (let i = 0; i < updatedNodes.length; i++) {
          for (let j = i + 1; j < updatedNodes.length; j++) {
            const n1 = updatedNodes[i];
            const n2 = updatedNodes[j];

            const dx = n2.x - n1.x;
            const dy = n2.y - n1.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;

            if (dist < 250) {
              const force = repulsion / (dist * dist);
              const fx = (dx / dist) * force;
              const fy = (dy / dist) * force;

              // Repel them
              if (dragNodeRef.current !== n1.id) {
                n1.vx -= fx;
                n1.vy -= fy;
              }
              if (dragNodeRef.current !== n2.id) {
                n2.vx += fx;
                n2.vy += fy;
              }
            }
          }
        }

        // 2. Attraction force along connections
        links.forEach((link) => {
          const sourceIdx = updatedNodes.findIndex((n) => n.id === link.source);
          const targetIdx = updatedNodes.findIndex((n) => n.id === link.target);

          if (sourceIdx !== -1 && targetIdx !== -1) {
            const s = updatedNodes[sourceIdx];
            const t = updatedNodes[targetIdx];

            const dx = t.x - s.x;
            const dy = t.y - s.y;
            const dist = Math.sqrt(dx * dx + dy * dy) || 1;

            // Target ideal distance: 100px
            const desiredDist = 110;
            const force = (dist - desiredDist) * attraction;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;

            if (dragNodeRef.current !== s.id) {
              s.vx += fx;
              s.vy += fy;
            }
            if (dragNodeRef.current !== t.id) {
              t.vx -= fx;
              t.vy -= fy;
            }
          }
        });

        // 3. Gravity towards center & Apply velocities
        updatedNodes.forEach((n) => {
          if (dragNodeRef.current === n.id) return; // Skip dragged node physics

          // Gravitate to center
          const dx = width / 2 - n.x;
          const dy = height / 2 - n.y;
          n.vx += dx * centerGravity;
          n.vy += dy * centerGravity;

          // Apply velocity & friction
          n.vx *= friction;
          n.vy *= friction;
          n.x += n.vx;
          n.y += n.vy;

          // Constrain within viewport boundaries
          n.x = Math.max(n.radius, Math.min(width - n.radius, n.x));
          n.y = Math.max(n.radius, Math.min(height - n.radius, n.y));
        });

        return updatedNodes;
      });

      animationFrameId = requestAnimationFrame(runSimulation);
    };

    animationFrameId = requestAnimationFrame(runSimulation);
    return () => cancelAnimationFrame(animationFrameId);
  }, [links]);

  // Handle Dragging Nodes
  const handleNodeMouseDown = (e, node) => {
    e.stopPropagation();
    dragNodeRef.current = node.id;
    setSelectedNode(node);
  };

  const handleMouseMove = (e) => {
    const svg = svgRef.current;
    if (!svg) return;

    const rect = svg.getBoundingClientRect();
    
    // Check if dragging node
    if (dragNodeRef.current !== null) {
      // Convert screen coords to SVG coords accounting for zoom/pan
      const clientX = (e.clientX - rect.left - pan.x) / zoom;
      const clientY = (e.clientY - rect.top - pan.y) / zoom;

      setNodes((currentNodes) =>
        currentNodes.map((n) => {
          if (n.id === dragNodeRef.current) {
            return { ...n, x: clientX, y: clientY, vx: 0, vy: 0 };
          }
          return n;
        })
      );
    } else if (isPanning) {
      // Handle workspace panning
      const dx = e.clientX - panStart.x;
      const dy = e.clientY - panStart.y;
      setPan({ x: panStart.x + dx, y: panStart.y + dy });
    }
  };

  const handleMouseUp = () => {
    dragNodeRef.current = null;
    setIsPanning(false);
  };

  const handleSvgMouseDown = (e) => {
    setIsPanning(true);
    setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setSelectedNode(null);
  };

  const getNodeColor = (type) => {
    switch (type) {
      case "project":
        return "#3B82F6"; // Blue
      case "document":
        return "#22C55E"; // Green
      default:
        return "#8B5CF6"; // Violet for Notes
    }
  };

  // Find linked coordinates
  const getLinkCoordinates = (link) => {
    const s = nodes.find((n) => n.id === link.source);
    const t = nodes.find((n) => n.id === link.target);
    if (!s || !t) return null;
    return { x1: s.x, y1: s.y, x2: t.x, y2: t.y };
  };

  return (
    <div className="w-full flex flex-col md:flex-row gap-6">
      {/* Interactive Visualizer Canvas */}
      <div className="flex-1 rounded-2xl glass-panel border border-slate-700/40 p-4 relative overflow-hidden h-[450px]">
        {/* Controls Overlay */}
        <div className="absolute top-4 right-4 flex gap-2 z-10">
          <button
            onClick={() => setZoom((z) => Math.min(2.5, z + 0.15))}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
            title="Zoom In"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
          <button
            onClick={() => setZoom((z) => Math.max(0.5, z - 0.15))}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
            title="Zoom Out"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <button
            onClick={handleReset}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 transition-colors"
            title="Reset view"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>

        {/* Legend */}
        <div className="absolute bottom-4 left-4 flex gap-4 text-xs text-slate-400 z-10 bg-slate-900/60 p-2.5 rounded-xl border border-slate-800 backdrop-blur-sm">
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: "#8B5CF6" }}></div>
            <span>Note</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: "#22C55E" }}></div>
            <span>PDF Document</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: "#3B82F6" }}></div>
            <span>Project</span>
          </div>
        </div>

        {/* SVG Element */}
        <svg
          ref={svgRef}
          className="w-full h-full cursor-grab active:cursor-grabbing select-none"
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onMouseDown={handleSvgMouseDown}
        >
          {/* Zoom/Pan Matrix Container */}
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`}>
            {/* Draw Links */}
            {links.map((link, idx) => {
              const coords = getLinkCoordinates(link);
              if (!coords) return null;
              return (
                <line
                  key={`link-${idx}`}
                  x1={coords.x1}
                  y1={coords.y1}
                  x2={coords.x2}
                  y2={coords.y2}
                  className="stroke-slate-600/50"
                  strokeWidth="1.5"
                  strokeDasharray={link.type === "suggested" ? "4 4" : "0"}
                />
              );
            })}

            {/* Draw Nodes */}
            {nodes.map((node) => {
              const isSelected = selectedNode?.id === node.id;
              const color = getNodeColor(node.type);
              return (
                <g
                  key={node.id}
                  transform={`translate(${node.x}, ${node.y})`}
                  onMouseDown={(e) => handleNodeMouseDown(e, node)}
                  className="cursor-pointer group"
                >
                  {/* Selected / Hover Ring */}
                  <circle
                    r={node.radius + 6}
                    fill="transparent"
                    stroke={color}
                    strokeWidth="1.5"
                    className={`transition-opacity duration-200 ${
                      isSelected ? "opacity-90" : "opacity-0 group-hover:opacity-40"
                    }`}
                  />
                  {/* Core Node Circle */}
                  <circle
                    r={node.radius}
                    fill={color}
                    className="stroke-slate-900"
                    strokeWidth="2"
                    style={{ filter: isSelected ? `drop-shadow(0 0 8px ${color})` : "none" }}
                  />
                  {/* Icon Letter in Circle */}
                  <text
                    y="4"
                    textAnchor="middle"
                    fill="white"
                    fontSize="10"
                    fontWeight="bold"
                    pointerEvents="none"
                  >
                    {node.type.charAt(0).toUpperCase()}
                  </text>
                  {/* Node Label */}
                  <text
                    y={node.radius + 15}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="9.5"
                    className="font-medium group-hover:fill-white transition-colors"
                    pointerEvents="none"
                  >
                    {node.label.length > 15 ? node.label.slice(0, 12) + "..." : node.label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Node Details Inspector Sidebar */}
      <div className="w-full md:w-80 rounded-2xl glass-panel border border-slate-700/40 p-5 flex flex-col justify-between">
        <div>
          <h3 className="text-lg font-bold text-white mb-3">Knowledge Inspector</h3>
          {selectedNode ? (
            <div className="space-y-4">
              <div>
                <span className="text-xs uppercase px-2 py-0.5 rounded font-semibold" style={{ backgroundColor: getNodeColor(selectedNode.type) + "25", color: getNodeColor(selectedNode.type) }}>
                  {selectedNode.type}
                </span>
                <h4 className="text-base font-semibold text-white mt-2 leading-snug">{selectedNode.label}</h4>
              </div>
              
              <div className="text-xs text-slate-400 space-y-1 bg-slate-950/30 p-3 rounded-xl border border-slate-800/60">
                <p><strong>Database ID:</strong> {selectedNode.dbId || selectedNode.id}</p>
                {selectedNode.category && <p><strong>Category:</strong> {selectedNode.category}</p>}
                {selectedNode.tags && selectedNode.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-2">
                    {selectedNode.tags.map((tag) => (
                      <span key={tag} className="text-[10px] bg-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <p className="text-xs text-slate-300 leading-relaxed italic">
                {selectedNode.type === "project" 
                  ? "Click and drag projects to see how they anchor connected resources. Connect tasks and checklists in the Projects tab."
                  : "Double-click items in the vault or documents tab to read full AI-extracted context and conceptual summaries."}
              </p>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-500">
              <p className="text-sm">Select a node in the graph to inspect its details and relationships.</p>
            </div>
          )}
        </div>
        
        {selectedNode && (
          <div className="pt-4 border-t border-slate-800">
            <button
              onClick={() => {
                // Navigate based on node type
                const path = selectedNode.type === "project" 
                  ? `/projects` 
                  : selectedNode.type === "document" 
                    ? `/pdf-ingest` 
                    : `/vault`;
                window.location.href = path; // Hard navigation or standard route trigger
              }}
              className="w-full text-center px-4 py-2 bg-primary text-white rounded-xl hover:bg-blue-600 transition-colors text-xs font-semibold"
            >
              Open Resource
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default KnowledgeGraph;
