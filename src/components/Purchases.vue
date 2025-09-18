<template>
  <div class="card">
    <h3>購買清單</h3>
    <div class="mode-switch">
      <button :class="{active:mode==='noUp'}" @click="mode='noUp'">未購買 UP</button>
      <button :class="{active:mode==='up'}" @click="mode='up'">已購買 UP</button>
      <button class="warn" @click="clearAll">清空</button>
    </div>
    <table v-if="rows.length" class="tbl">
      <thead>
        <tr><th>#</th><th>金額</th><th>1%</th><th>加碼</th><th>合計</th><th>回饋率</th><th>日期</th><th>模式</th><th>操作</th></tr>
      </thead>
      <tbody>
        <tr v-for="(r,i) in rows" :key="r.id">
          <td>{{ i+1 }}</td>
          <td>
            <template v-if="editing===r.id"><input type="number" v-model.number="editForm.amount" class="inp" /></template>
            <template v-else>{{ r.amount }}</template>
          </td>
          <td>{{ r.base }}</td>
          <td>{{ r.add }}</td>
          <td>{{ r.total }}</td>
          <td>{{ r.rate }}</td>
          <td>
            <template v-if="editing===r.id"><input type="text" v-model="editForm.date" class="inp date" placeholder="MM/DD" /></template>
            <template v-else>{{ r.dateDisplay }}</template>
          </td>
            <td>
              <template v-if="editing===r.id">
                <select v-model="editForm.mode" class="inp">
                  <option value="noUp">無UP</option>
                  <option value="up">UP</option>
                </select>
              </template>
              <template v-else>{{ r.mode==='up'?'UP':'無UP' }}</template>
            </td>
          <td class="ops">
            <template v-if="editing===r.id">
              <button @click="saveEdit(r)">存</button>
              <button class="secondary" @click="cancelEdit">取</button>
            </template>
            <template v-else>
              <button @click="startEdit(r)">編</button>
              <button class="danger" @click="del(r.id)">刪</button>
            </template>
          </td>
        </tr>
      </tbody>
      <tfoot>
        <tr>
          <th colspan="2">總計</th>
          <th>{{ summary.base }}</th>
          <th>{{ summary.add }}</th>
          <th>{{ summary.total }}</th>
          <th>{{ summary.rate }}%</th>
          <th colspan="3"></th>
        </tr>
      </tfoot>
    </table>
    <p v-else class="empty">尚無資料</p>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue';
import { usePurchaseStore } from '../store.js';
import { calcActualRounded } from '../utils.js';
const store = usePurchaseStore();
const mode = ref('noUp');
function toMMDD(dStr, ts){
  if(dStr){
    const parts = dStr.split(/[\/-]/).filter(Boolean);
    if(parts.length===3) return parts.slice(1).map(p=>p.padStart(2,'0')).join('/');
    if(parts.length===2) return parts.map(p=>p.padStart(2,'0')).join('/');
  }
  const d = new Date(ts); return (d.getMonth()+1).toString().padStart(2,'0') + '/' + d.getDate().toString().padStart(2,'0');
}
const rows = computed(()=> store.filtered(mode.value).map(it=>{ const r=calcActualRounded(it.amount, it.mode==='up'); return { id:it.id, ts:it.ts, mode:it.mode, amount:it.amount, base:r.baseRounded, add:r.addRounded, total:r.total, rate:((r.total/it.amount)*100).toFixed(2)+'%', dateDisplay: toMMDD(it.date, it.ts) }; }));
const summary = computed(()=> store.summary(mode.value));
function clearAll(){ if(confirm('確定清空?')) store.clear(); }
const editing = ref(null);
const editForm = ref({ amount:0, date:'', mode:'noUp' });
function startEdit(r){ editing.value = r.id; editForm.value = { amount:r.amount, date:r.dateDisplay, mode:r.mode }; }
function cancelEdit(){ editing.value=null; }
function saveEdit(r){ store.update(r.id,{ amount:editForm.value.amount, date:editForm.value.date, mode:editForm.value.mode }); editing.value=null; }
function del(id){ if(confirm('刪除這筆?')) store.remove(id); }
</script>
<style scoped>
.mode-switch{display:flex;gap:.5rem;margin-bottom:.6rem}
.mode-switch button{padding:.45rem .7rem;border:none;border-radius:.5rem;background:#e5e9f2;color:#23408e;font-weight:600;cursor:pointer;font-size:.7rem}
.mode-switch button.active{background:#23408e;color:#fff}
.mode-switch button.warn{background:#b3261e;color:#fff;margin-left:auto}
.tbl{width:100%;border-collapse:collapse;font-size:.7rem}
.tbl th,.tbl td{border:1px solid #d9e1ec;padding:.35rem .4rem;text-align:right}
.tbl th:first-child,.tbl td:first-child{text-align:center}
.tbl td.ops{text-align:center}
.inp{width:70px;font-size:.65rem;padding:.25rem .3rem;border:1px solid #c8d0dd;border-radius:.4rem}
.inp.date{width:60px}
.ops button{padding:.25rem .4rem;margin:0 .15rem;border:none;border-radius:.4rem;cursor:pointer;font-size:.6rem;background:#23408e;color:#fff}
.ops button.secondary{background:#64748b}
.ops button.danger{background:#b3261e}
.empty{font-size:.7rem;color:#777}
</style>
