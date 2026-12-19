import { reachable } from '../algorithms/bfs.js';
export function verifyRequirements(graph,requirements=[]){const failures=[];for(const r of requirements)if(!reachable(graph,r.source).has(r.target))failures.push(r);return{ok:!failures.length,failures,preserved:requirements.length-failures.length,total:requirements.length};}
