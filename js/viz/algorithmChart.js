import { clear } from '../ui/dom.js';

export function drawAlgorithmChart(container,methods){
  clear(container);
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 740 320');svg.setAttribute('role','img');svg.setAttribute('aria-label','Line graph comparing weighted access path cost for BFS, DFS, and Dijkstra.');
  const add=(tag,attrs={},text='')=>{const node=document.createElementNS(ns,tag);Object.entries(attrs).forEach(([key,value])=>node.setAttribute(key,String(value)));node.textContent=text;svg.append(node);return node;};
  const left=72,right=690,top=56,bottom=246,max=Math.max(...methods.map(m=>m.cost),1),steps=4;
  add('text',{x:left,y:27,class:'chart-heading'},'Weighted access-path cost (lower is more efficient)');
  for(let i=0;i<=steps;i++){const value=Math.ceil(max*i/steps),y=bottom-(value/max)*(bottom-top);add('line',{x1:left,y1:y,x2:right,y2:y,class:'chart-grid'});add('text',{x:left-12,y:y+4,'text-anchor':'end',class:'chart-axis'},String(value));}
  const points=methods.map((method,index)=>({x:left+(right-left)*(index/(methods.length-1||1)),y:bottom-(method.cost/max)*(bottom-top),...method}));
  add('polyline',{points:points.map(p=>`${p.x},${p.y}`).join(' '),class:'cost-line'});
  points.forEach(point=>{add('circle',{cx:point.x,cy:point.y,r:8,fill:point.color,class:'chart-dot'});add('text',{x:point.x,y:point.y-16,'text-anchor':'middle',class:'chart-value'},String(point.cost));add('text',{x:point.x,y:273,'text-anchor':'middle',class:'chart-method'},point.name);add('text',{x:point.x,y:293,'text-anchor':'middle',class:'chart-caption'},`${point.visited} nodes visited`);});
  add('text',{x:(left+right)/2,y:316,'text-anchor':'middle',class:'chart-caption'},'Methods use the same source-to-sensitive-resource comparison path');container.append(svg);
}
