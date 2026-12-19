import { useEffect, useRef, useState } from 'react';
type MermaidApi = typeof import('mermaid').default;

let mmPromise: Promise<MermaidApi> | null = null;
let counter = 0;

function loadMermaid() {
  if (!mmPromise) {
    mmPromise = import('mermaid').then(m => {
      m.default.initialize({ startOnLoad: false, theme: 'dark', securityLevel: 'strict' });
      return m.default;
    });
  }
  return mmPromise;
}

export function MermaidBlock({ source }: { source: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let alive = true;
    loadMermaid()
      .then(m => m.render(`mm-${counter++}`, source))
      .then(({ svg }) => { if (alive && ref.current) ref.current.innerHTML = svg; })
      .catch(() => alive && setFailed(true));
    return () => { alive = false; };
  }, [source]);

  if (failed) return <pre><code>{source}</code></pre>;
  return <div ref={ref} className="card" style={{ overflowX: 'auto', minHeight: 80 }} />;
}
