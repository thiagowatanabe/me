// src/components/ArchitectureDiagram.tsx
type DiagramNode = {
  id: string;
  title: string;
  detail?: string;
};

type DiagramGroup = {
  id: string;
  title: string;
  nodes: DiagramNode[];
  internalEdges: DiagramEdge[];
};

type DiagramEdge = {
  from: string;
  to: string;
  label?: string;
  bidirectional: boolean;
};

type ParsedMermaid = {
  groups: DiagramGroup[];
  externalEdges: DiagramEdge[];
};

function splitLabel(raw: string): { title: string; detail?: string } {
  const openIdx = raw.indexOf(" (");
  if (openIdx !== -1 && raw.endsWith(")")) {
    return {
      title: raw.slice(0, openIdx).trim(),
      detail: raw.slice(openIdx + 2, -1).trim(),
    };
  }
  return { title: raw.trim() };
}

function parseMermaidFlowchart(source: string): ParsedMermaid {
  const lines = source.replace(/\r\n/g, "\n").split("\n");
  const groups: DiagramGroup[] = [];
  const externalEdges: DiagramEdge[] = [];
  const nodeMap = new Map<string, string>();
  let currentGroup: DiagramGroup | null = null;

  const subgraphRe = /^subgraph\s+([A-Za-z0-9_-]+)\["([^"]+)"\]/;
  const nodeRe = /^([A-Za-z0-9_-]+)\["([^"]+)"\]$/;
  const edgeRe =
    /^([A-Za-z0-9_-]+)\s+(<-->|-->)\s*(?:\|"([^"]+)"\|\s*)?([A-Za-z0-9_-]+)$/;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith("flowchart ") || line.startsWith("graph ")) {
      continue;
    }

    if (line === "end") {
      if (currentGroup) {
        groups.push(currentGroup);
        currentGroup = null;
      }
      continue;
    }

    const subMatch = line.match(subgraphRe);
    if (subMatch) {
      if (currentGroup) {
        groups.push(currentGroup);
      }
      currentGroup = {
        id: subMatch[1],
        title: subMatch[2],
        nodes: [],
        internalEdges: [],
      };
      continue;
    }

    const nodeMatch = line.match(nodeRe);
    if (nodeMatch) {
      const id = nodeMatch[1];
      const { title, detail } = splitLabel(nodeMatch[2]);
      nodeMap.set(id, title);
      if (currentGroup) {
        currentGroup.nodes.push({ id, title, detail });
      }
      continue;
    }

    const edgeMatch = line.match(edgeRe);
    if (edgeMatch) {
      const edge: DiagramEdge = {
        from: edgeMatch[1],
        bidirectional: edgeMatch[2] === "<-->",
        label: edgeMatch[3],
        to: edgeMatch[4],
      };
      if (currentGroup) {
        currentGroup.internalEdges.push(edge);
      } else {
        externalEdges.push(edge);
      }
    }
  }

  if (currentGroup) {
    groups.push(currentGroup);
  }

  const resolveName = (id: string) => nodeMap.get(id) ?? id;

  for (const group of groups) {
    group.internalEdges = group.internalEdges.map((edge) => ({
      ...edge,
      from: resolveName(edge.from),
      to: resolveName(edge.to),
    }));
  }

  return {
    groups,
    externalEdges: externalEdges.map((edge) => ({
      ...edge,
      from: resolveName(edge.from),
      to: resolveName(edge.to),
    })),
  };
}

export function ArchitectureDiagram({ source }: { source: string }) {
  const { groups, externalEdges } = parseMermaidFlowchart(source);

  if (groups.length === 0) {
    return (
      <pre className="my-5 overflow-x-auto rounded-xl border border-white/10 bg-ink-950 p-4 text-xs leading-relaxed text-slate-200">
        <code>{source}</code>
      </pre>
    );
  }

  return (
    <div className="my-6 space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {groups.map((group) => (
          <div
            key={group.id}
            className="rounded-xl border border-white/10 bg-ink-900/70 p-4"
          >
            <h5 className="text-xs font-semibold uppercase tracking-[0.16em] text-accent-400">
              {group.title}
            </h5>

            <ul className="mt-3 space-y-2">
              {group.nodes.map((node) => (
                <li
                  key={node.id}
                  className="rounded-lg border border-white/5 bg-ink-950/70 px-3 py-2"
                >
                  <div className="text-sm font-medium text-white">
                    {node.title}
                  </div>
                  {node.detail && (
                    <div className="mt-0.5 text-xs text-slate-400">
                      {node.detail}
                    </div>
                  )}
                </li>
              ))}
            </ul>

            {group.internalEdges.length > 0 && (
              <div className="mt-3 border-t border-white/5 pt-3">
                <ul className="flex flex-wrap gap-1.5 text-[11px] text-slate-400">
                  {group.internalEdges.map((edge) => (
                    <li
                      key={`${edge.from}-${edge.to}`}
                      className="rounded border border-white/10 bg-white/[0.02] px-2 py-0.5"
                    >
                      {edge.from} {edge.bidirectional ? "↔" : "→"} {edge.to}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ))}
      </div>

      {externalEdges.length > 0 && (
        <div className="rounded-xl border border-white/10 bg-ink-900/40 p-4">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
            Data & Service Flows
          </div>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {externalEdges.map((edge) => (
              <li
                key={`${edge.from}-${edge.to}-${edge.label ?? ""}`}
                className="flex flex-col rounded-lg border border-white/5 bg-ink-950/60 px-3 py-2 text-xs"
              >
                <span className="font-medium text-slate-200">
                  {edge.from}{" "}
                  <span className="text-accent-400">
                    {edge.bidirectional ? "↔" : "→"}
                  </span>{" "}
                  {edge.to}
                </span>
                {edge.label && (
                  <span className="mt-0.5 text-slate-400">{edge.label}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}

      <details className="rounded-lg border border-white/10 bg-ink-900/30 px-4 py-2.5 text-xs text-slate-400">
        <summary className="cursor-pointer select-none font-medium text-slate-300 transition-colors hover:text-accent-400">
          View Mermaid source
        </summary>
        <pre className="mt-3 overflow-x-auto border-t border-white/5 pt-3 text-xs leading-relaxed text-slate-300">
          <code>{source}</code>
        </pre>
      </details>
    </div>
  );
}
