<template>
  <div class="card">
    <h3>單筆試算</h3>
    <label class="lbl">金額
      <input type="number" v-model.number="amount" min="0" placeholder="輸入金額" />
    </label>
    <div v-if="amount>0" class="result-grid">
      <div class="box">
        <h3>未購買 UP <span class="badge">No UP</span></h3>
        <p class="total">{{ noUp.total }}</p>
        <p class="key-value"><span>1% 基礎</span><span>{{ noUp.baseRounded }}</span></p>
        <p class="key-value"><span>+2.5% 加碼</span><span>{{ noUp.addRounded }}<span v-if="noUp.capApplied" class="cap">(封頂)</span></span></p>
        <p class="key-value"><span>回饋率</span><span>{{ rate(noUp.total) }}%</span></p>
        <button @click="add('noUp')">加入 (未UP)</button>
      </div>
      <div class="box">
        <h3>已購買 UP <span class="badge">UP</span></h3>
        <p class="total">{{ up.total }}</p>
        <p class="key-value"><span>1% 基礎</span><span>{{ up.baseRounded }}</span></p>
        <p class="key-value"><span>+3.5% 加碼</span><span>{{ up.addRounded }}<span v-if="up.capApplied" class="cap">(封頂)</span></span></p>
        <p class="key-value"><span>回饋率</span><span>{{ rate(up.total) }}%</span></p>
        <button @click="add('up')">加入 (UP)</button>
      </div>
    </div>
  </div>
</template>
<script setup>
import { ref, computed } from 'vue';
import { calcActualRounded } from '../utils.js';
import { usePurchaseStore } from '../store.js';
const store = usePurchaseStore();
const amount = ref(0);
const noUp = computed(()=> calcActualRounded(amount.value,false));
const up = computed(()=> calcActualRounded(amount.value,true));
function add(mode){ if(amount.value>0) store.add(amount.value, mode); }
function rate(total){ if(!amount.value) return '0.00'; return ( (total/amount.value)*100 ).toFixed(2); }
</script>
<style scoped>
.lbl{display:flex;flex-direction:column;font-size:.8rem;font-weight:600;gap:.25rem;margin-bottom:.6rem}
input{padding:.5rem .6rem;border:1px solid #ccd2de;border-radius:.5rem}
.result-grid{display:grid;gap:.9rem;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));margin-top:.5rem}
.box{border:1px solid #dde3ef;padding:.75rem .9rem;border-radius:.65rem;background:#fafcff;position:relative}
.box h3{margin:.1rem 0 .4rem;font-size:.95rem;color:#23408e}
.key-value{font-size:.7rem;margin:0 0 .25rem;display:flex;justify-content:space-between;gap:.5rem}
.total{font-size:1.4rem;font-weight:700;color:#23408e;margin:.2rem 0 .5rem}
.badge{display:inline-block;background:#23408e;color:#fff;font-size:.55rem;padding:.18rem .4rem;border-radius:.5rem;letter-spacing:.5px;margin-left:.3rem}
.cap{font-size:.6rem;color:#c62828;margin-left:.25rem}
button{font-size:.7rem;padding:.45rem .6rem;border:none;border-radius:.5rem;background:#23408e;color:#fff;cursor:pointer;margin-top:.3rem}
@media (max-width:640px){
  .result-grid{grid-template-columns:1fr}
}
</style>
