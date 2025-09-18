<template>
  <div class="card">
    <h3>1~1000 指定金額回饋表</h3>
    <p class="hint">實際回饋= 1% 四捨五入 + (2.5% / 3.5%) 四捨五入。點擊回饋率欄位可排序。</p>
    <div class="table-wrapper">
      <table class="tbl">
        <thead>
          <tr>
            <th>金額</th>
            <th>未UP 1%+2.5%</th>
            <th>UP 1%+3.5%</th>
            <th>未UP 合計</th>
            <th>UP 合計</th>
            <th class="sortable" @click="toggleSort('no')">未UP 回饋率 {{ sortKey==='no' ? (asc?'↑':'↓'):'' }}</th>
            <th class="sortable" @click="toggleSort('up')">UP 回饋率 {{ sortKey==='up' ? (asc?'↑':'↓'):'' }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="row in rows" :key="row.amount">
            <td>{{ row.amount }}</td>
            <td>{{ row.noBase }}+{{ row.noAdd }}</td>
            <td>{{ row.upBase }}+{{ row.upAdd }}</td>
            <td>{{ row.noTotal }}</td>
            <td>{{ row.upTotal }}</td>
            <td>{{ row.noRate.toFixed(2) }}%</td>
            <td>{{ row.upRate.toFixed(2) }}%</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue';
import { calcActualRounded } from '../utils.js';
const data = []; for(let a=1;a<=1000;a++){ const no=calcActualRounded(a,false); const up=calcActualRounded(a,true); data.push({ amount:a, noBase:no.baseRounded, noAdd:no.addRounded, noTotal:no.total, upBase:up.baseRounded, upAdd:up.addRounded, upTotal:up.total, noRate:no.total/a*100, upRate:up.total/a*100 }); }
const sortKey = ref('');
const asc = ref(true);
function toggleSort(key){ if(sortKey.value===key){ asc.value=!asc.value;} else { sortKey.value=key; asc.value=true; } }
const rows = computed(()=>{ const arr=[...data]; if(sortKey.value==='no'){ arr.sort((a,b)=> asc.value? a.noRate-b.noRate : b.noRate-a.noRate);} else if(sortKey.value==='up'){ arr.sort((a,b)=> asc.value? a.upRate-b.upRate : b.upRate-a.upRate);} return arr; });
</script>
<style scoped>
.table-wrapper{overflow:auto;max-height:70vh}
.tbl{width:100%;border-collapse:collapse;font-size:.7rem}
.tbl th,.tbl td{border:1px solid #d9e1ec;padding:.35rem .45rem;text-align:right}
.tbl th:first-child,.tbl td:first-child{text-align:center}
.sortable{cursor:pointer;user-select:none}
</style>
