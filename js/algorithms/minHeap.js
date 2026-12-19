export class MinHeap {
  constructor() { this.data = []; this.order = 0; }
  push(value, priority) { const x = { value, priority, order: this.order++ }; this.data.push(x); this.up(this.data.length - 1); }
  pop() { if (!this.data.length) return null; const root = this.data[0], last = this.data.pop(); if (this.data.length) { this.data[0] = last; this.down(0); } return root.value; }
  up(i) { while (i) { const p = (i - 1) >> 1; if (this.less(this.data[p], this.data[i])) break; [this.data[p],this.data[i]]=[this.data[i],this.data[p]]; i=p; } }
  down(i) { while (true) { let m=i,l=2*i+1,r=l+1; if(l<this.data.length&&!this.less(this.data[m],this.data[l]))m=l; if(r<this.data.length&&!this.less(this.data[m],this.data[r]))m=r; if(m===i)return; [this.data[m],this.data[i]]=[this.data[i],this.data[m]];i=m; } }
  less(a,b) { return a.priority < b.priority || (a.priority === b.priority && a.order < b.order); } get size() { return this.data.length; }
}
