// Tiny markdown-lite renderer: paragraphs, **bold**, `code`, "- " lists.
// Deliberately small — content is authored, not arbitrary user input.
export function Md({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/);
  return (
    <>
      {blocks.map((b, i) => {
        const lines = b.split('\n');
        const isList = lines.every(l => l.trim().startsWith('- ') || l.trim() === '');
        if (isList) {
          return (
            <ul key={i} style={{ margin: '8px 0', paddingLeft: 20 }}>
              {lines.filter(l => l.trim()).map((l, j) => (
                <li key={j}>{inline(l.trim().slice(2))}</li>
              ))}
            </ul>
          );
        }
        return <p key={i}>{lines.map((l, j) => <span key={j}>{j > 0 && <br />}{inline(l)}</span>)}</p>;
      })}
    </>
  );
}

function inline(s: string) {
  // split on **bold** and `code`
  const parts = s.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return parts.map((p, i) => {
    if (p.startsWith('**') && p.endsWith('**')) return <strong key={i}>{p.slice(2, -2)}</strong>;
    if (p.startsWith('`') && p.endsWith('`')) return <code key={i} className="inline">{p.slice(1, -1)}</code>;
    return <span key={i}>{p}</span>;
  });
}
