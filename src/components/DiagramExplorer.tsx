import { useMemo, useState } from 'react';
import type { DiagramSpec, DNode } from '../engine/types';

// Interactive system diagram: click nodes to inspect, highlight data flows.
// Pure SVG — no diagram-library dependency, full control over interactions.

interface Props {
  spec: DiagramSpec;
  activeNodes?: string[];     // externally controlled highlight (simulation)
  activeEdges?: string[];
  compact?: boolean;
}

export function DiagramExplorer({ spec, activeNodes = [], activeEdges = [], compact }: Props) {
  const [sel, setSel] = useState<DNode | null>(null);
  const [flow, setFlow] = useState<string[]>([]);

  const nodeMap = useMemo(() => new Map(spec.nodes.map(n => [n.id, n])), [spec]);
  const W = Math.max(...spec.nodes.map(n => n.x + (n.w ?? 140))) + 30;
  const H = Math.max(...spec.nodes.map(n => n.y + (n.h ?? 52))) + 30;

  const isActive = (id: string) => activeNodes.includes(id);
  const edgeActive = (id: string) => activeEdges.includes(id) || flow.includes(id);

  const center = (n: DNode) => ({ cx: n.x + (n.w ?? 140) / 2, cy: n.y + (n.h ?? 52) / 2 });

  const edgePath = (from: DNode, to: DNode) => {
    const a = center(from), b = center(to);
    // shorten at both ends so arrows don't overlap node boxes
    const dx = b.cx - a.cx, dy = b.cy - a.cy;
    const len = Math.hypot(dx, dy) || 1;
    const padA = Math.min(70, len * 0.32), padB = Math.min(70, len * 0.32);
    const x1 = a.cx + (dx / len) * padA, y1 = a.cy + (dy / len) * padA;
    const x2 = b.cx - (dx / len) * padB, y2 = b.cy - (dy / len) * padB;
    return { x1, y1, x2, y2, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 };
  };

  return (
    <div className="diagram-wrap">
      <div className="diagram-canvas">
        {spec.flows && spec.flows.length > 0 && (
          <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <span className="dim small" style={{ alignSelf: 'center' }}>Highlight flow:</span>
            {spec.flows.map(f => (
              <button key={f.name} className="ghost small" style={{ padding: '3px 9px', fontSize: 11.5 }}
                onClick={() => setFlow(flow.join() === f.edgeIds.join() ? [] : f.edgeIds)}>
                {f.name}
              </button>
            ))}
            {flow.length > 0 && <button className="ghost small" style={{ padding: '3px 9px', fontSize: 11.5 }} onClick={() => setFlow([])}>Bỏ highlight</button>}
          </div>
        )}
        <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ display: 'block' }}>
          <defs>
            <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--border-strong)" />
            </marker>
            <marker id="arr-a" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--accent)" />
            </marker>
          </defs>
          {spec.edges.map(e => {
            const a = nodeMap.get(e.from), b = nodeMap.get(e.to);
            if (!a || !b) return null;
            const { x1, y1, x2, y2, mx, my } = edgePath(a, b);
            const act = edgeActive(e.id);
            return (
              <g key={e.id} className={`dedge ${act ? 'active' : ''}`}>
                <line x1={x1} y1={y1} x2={x2} y2={y2} markerEnd={act ? 'url(#arr-a)' : 'url(#arr)'} />
                {e.label && <text x={mx} y={my - 4} textAnchor="middle">{e.label}</text>}
              </g>
            );
          })}
          {spec.nodes.map(n => (
            <g key={n.id} className={`dnode ${isActive(n.id) || sel?.id === n.id ? 'active' : ''}`}
              style={{ cursor: 'pointer' }} onClick={() => setSel(sel?.id === n.id ? null : n)}>
              <rect x={n.x} y={n.y} width={n.w ?? 140} height={n.h ?? 52} />
              <text x={n.x + (n.w ?? 140) / 2} y={n.y + (n.sub ? 22 : (n.h ?? 52) / 2 + 4)} textAnchor="middle">{n.label}</text>
              {n.sub && <text className="sub" x={n.x + (n.w ?? 140) / 2} y={n.y + 38} textAnchor="middle">{n.sub}</text>}
            </g>
          ))}
        </svg>
        {!compact && <div className="dim small" style={{ padding: '6px 10px' }}>Click vào component để xem trách nhiệm, input, output.</div>}
      </div>
      {sel && (
        <div className="card diagram-inspector">
          <div className="row between">
            <strong>{sel.label}</strong>
            <button className="ghost small" onClick={() => setSel(null)}>Đóng</button>
          </div>
          <p className="small muted" style={{ marginTop: 6 }}>{sel.desc}</p>
          {sel.inputs && <p className="small"><span className="dim">Inputs:</span> {sel.inputs.join(', ')}</p>}
          {sel.outputs && <p className="small"><span className="dim">Outputs:</span> {sel.outputs.join(', ')}</p>}
        </div>
      )}
    </div>
  );
}
