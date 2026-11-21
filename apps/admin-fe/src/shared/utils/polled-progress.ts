export interface PolledProgress<V> {
  view: V;
  node: string | null;
  nodeStartedAt: number | null;
  durations: Record<string, number>;
}

export function initialProgress<V>(view: V, node: string | null): PolledProgress<V> {
  return { view, node, nodeStartedAt: null, durations: {} };
}

export function advanceProgress<V>(
  previous: PolledProgress<V>,
  view: V,
  viewNode: string | null,
  now: number,
): PolledProgress<V> {
  const node = viewNode ?? previous.node;
  if (node === previous.node) {
    return { ...previous, view };
  }
  const durations =
    previous.node !== null && previous.nodeStartedAt !== null
      ? {
          ...previous.durations,
          [previous.node]: (previous.durations[previous.node] ?? 0) + now - previous.nodeStartedAt,
        }
      : previous.durations;
  return { view, node, nodeStartedAt: now, durations };
}
