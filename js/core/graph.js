export class Graph {
  constructor() { this.nodes = new Map(); this.edges = new Map(); this.out = new Map(); }
  addNode(node) { this.nodes.set(node.id, node); if (!this.out.has(node.id)) this.out.set(node.id, []); }
  addEdge(permission) {
    const key = `${permission.source}>${permission.target}`; let edge = this.edges.get(key);
    if (!edge) { edge = { key, source: permission.source, target: permission.target, permissions: [], permissionIds: [], actions: [], cost: 0, weight: Infinity, required: false }; this.edges.set(key, edge); this.out.get(permission.source).push(key); }
    edge.permissions.push(permission); edge.permissionIds.push(permission.id); edge.actions.push(permission.action); edge.cost += permission.cost; edge.weight = Math.min(edge.weight, permission.weight); edge.required ||= permission.required;
  }
  getEdge(source, target) { return this.edges.get(`${source}>${target}`); }
  neighbors(id) { return (this.out.get(id) || []).map(k => this.edges.get(k).target); }
  withoutEdges(keys) { const g = new Graph(); this.nodes.forEach(n => g.addNode({ ...n })); this.edges.forEach(e => { if (!keys.has(e.key)) e.permissions.forEach(p => g.addEdge({ ...p })); }); return g; }
  get nodeCount() { return this.nodes.size; } get edgeCount() { return this.edges.size; }
}
export const buildGraph = dataset => { const g = new Graph(); for (const [collection, type] of [['users','user'],['roles','role'],['services','service'],['resources','resource']]) for (const entity of dataset[collection]) g.addNode({ ...entity, type }); dataset.permissions.forEach(p => g.addEdge(p)); return g; };
export const buildGraphWithoutEdges = (dataset, keys) => buildGraph(dataset).withoutEdges(new Set(keys));
