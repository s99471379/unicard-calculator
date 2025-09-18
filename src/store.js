import { defineStore } from 'pinia';
import { calcActualRounded } from './utils.js';

function load(){
  try{
    const raw = JSON.parse(localStorage.getItem('unicard_purchases')||'[]');
    // 補齊 id
    return raw.map((it,idx)=> ({ id: it.id || (it.ts+'_'+idx), ...it }));
  }catch(e){return []}
}
function save(list){ localStorage.setItem('unicard_purchases', JSON.stringify(list)); }

export const usePurchaseStore = defineStore('purchases', {
  state: ()=>({ items: load(), ocrQueue: [], processing:false }),
  getters:{
    filtered: (s)=> (mode)=> s.items.filter(i=> (i.mode||'noUp')===mode),
    summary: (s)=> (mode)=>{
      const arr = s.items.filter(i=> (i.mode||'noUp')===mode);
      let amt=0, base=0, add=0, total=0;
      arr.forEach(it=>{ const r=calcActualRounded(it.amount, mode==='up'); amt+=it.amount; base+=r.baseRounded; add+=r.addRounded; total+=r.total; });
      return { amt, base, add, total, rate: amt? (total/amt*100).toFixed(2):'0.00' };
    }
  },
  actions:{
    add(amount, mode, date){
      const ts = Date.now();
      this.items.push({ id: ts+ '_' + Math.random().toString(36).slice(2,6), amount:Number(amount), mode:mode==='up'?'up':'noUp', ts, date: date||'' });
      save(this.items);
    },
    update(id, patch){
      const idx = this.items.findIndex(i=>i.id===id);
      if(idx>-1){ this.items[idx] = { ...this.items[idx], ...patch }; save(this.items); }
    },
    remove(id){
      const idx = this.items.findIndex(i=>i.id===id);
      if(idx>-1){ this.items.splice(idx,1); save(this.items); }
    },
    clear(){ this.items=[]; save(this.items); },
    importOcr(results){ // results: [{amount, date}]
      results.forEach(r=>{ if(r.amount){ this.add(r.amount,'noUp', r.date); } });
    }
  }
});
