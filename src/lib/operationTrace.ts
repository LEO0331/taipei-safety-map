/** Bounded local counters only: never store URLs, queries, location, IDs, records or exception text. */
export type OperationKind = 'dataset-load' | 'dataset-validation' | 'offline-registration';
export type OperationOutcome = 'completed' | 'unavailable';
type Counter = {completed:number;unavailable:number};
const counts = new Map<OperationKind, Counter>();
export function recordOperation(kind:OperationKind,outcome:OperationOutcome) {
  const previous=counts.get(kind)??{completed:0,unavailable:0};
  counts.set(kind,{...previous,[outcome]:Math.min(Number.MAX_SAFE_INTEGER,previous[outcome]+1)});
}
export function localDiagnostics(): ReadonlyArray<Readonly<Counter & {kind:OperationKind}>> {
  return [...counts].map(([kind,counter])=>({kind,...counter}));
}
