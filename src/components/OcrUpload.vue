<template>
  <div class="card ocr-card">
    <h3>OCR 上傳辨識</h3>
    <input type="file" multiple accept="image/*" @change="onFiles" />
    <div v-if="processing" class="progress">處理中: {{ processed }}/{{ total }}</div>
    <div v-for="(img, idx) in results" :key="idx" class="image-block">
      <div class="img-title">{{ img.file }} <span class="cnt">(抓到 {{ img.entries.length }} 筆)</span></div>
      <table class="preview-table" v-if="img.entries.length">
        <thead>
          <tr>
            <th>用</th>
            <th>金額</th>
            <th>日期</th>
            <th>模式</th>
            <th>未UP 點數</th>
            <th>UP 點數</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(e,i) in img.entries" :key="i" :class="{skip:!e.include}">
            <td><input type="checkbox" v-model="e.include" /></td>
            <td><input class="amt" type="number" v-model.number="e.amount" min="0" /></td>
            <td><input class="date" type="text" v-model="e.date" placeholder="MM/DD" /></td>
            <td>
              <button type="button" class="mode-btn" :class="e.selectedMode" @click="toggleMode(e)">{{ e.selectedMode==='up'?'UP':'無UP' }}</button>
            </td>
            <td>
              <div class="pts" :class="{active:e.selectedMode==='noUp'}">{{ calcPts(e.amount,false) }}</div>
            </td>
            <td>
              <div class="pts" :class="{active:e.selectedMode==='up'}">{{ calcPts(e.amount,true) }}</div>
            </td>
          </tr>
        </tbody>
      </table>
      <div v-else class="empty">未偵測到金額，可手動新增： <button @click="addManual(img)">新增一筆</button></div>
    </div>
    <div v-if="results.length" class="actions">
      <button @click="commit" :disabled="!selectCount">加入所選 {{ selectCount }} 筆</button>
      <button class="secondary" @click="reset">清空結果</button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import Tesseract from 'tesseract.js';
import { usePurchaseStore } from '../store.js';
import { calcActualRounded } from '../utils.js';

const store = usePurchaseStore();
// results: [{ file, entries:[{amount,date,include,selectedMode}] }]
const results = ref([]);
const processing = ref(false);
const processed = ref(0);
const total = ref(0);

// 改進版解析：
// 1. 僅輸出找到『日期』(同行或後 3 行內)的金額。
// 2. 避免把日期自身 (例如 09/09) 視為金額：金額需 >=3 位或含逗號，或行內有 TWD 才接受 2 位數。
// 3. 支援 "TWD" 與數字分成上下兩行的情況。
// 4. 去除重複 (相同 金額+日期 在同一張內只保留一次)。
const dateOnlyRegex = /^(?:20\d{2}[\/-]\d{1,2}[\/-]\d{1,2}|\d{1,2}[\/-]\d{1,2})$/; // 單純日期行
const dateExtractRegex = /(20\d{2}[\/-]\d{1,2}[\/-]\d{1,2}|\d{1,2}[\/-]\d{1,2})/; // 行中任何日期
const numberRegex = /(\d{1,3}(?:,\d{3})+|\d{2,6})/g; // 候選數字 (會過濾)

function normDate(raw){
  if(!raw) return '';
  const parts = raw.split(/[\/-]/).filter(Boolean);
  if(parts.length===2){ // MM/DD or M/D
    return parts.map(p=>p.padStart(2,'0')).join('/');
  }
  if(parts.length===3){ // YYYY/MM/DD 或 YY 不是需求
    const [y,m,d]=parts; return `${y}/${m.padStart(2,'0')}/${d.padStart(2,'0')}`;
  }
  return raw;
}

function parseMulti(txt){
  const lines = txt.split(/\n+/).map(l=>l.trim()).filter(Boolean);
  const dateLines = new Map(); // index -> normalized date
  lines.forEach((l,i)=>{ if(dateOnlyRegex.test(l)) dateLines.set(i, normDate(l)); });

  const entries=[]; const seen=new Set();
  for(let i=0;i<lines.length;i++){
    const line = lines[i];
    if(!line) continue;
    if(dateOnlyRegex.test(line)) continue; // 純日期行不當金額

    const hasTwd = /TWD/i.test(line);
    numberRegex.lastIndex=0;
    const nums=[...line.matchAll(numberRegex)].map(m=>m[1]);

    let candidateAmount=null;
    // 規則：選擇第一個符合條件的數字
    for(const rawNum of nums){
      const plain = rawNum.replace(/,/g,'');
      if(!/^[0-9]+$/.test(plain)) continue;
      if(plain.length < 3 && !hasTwd) continue; // 避免 09 這種日期片段
      const val = Number(plain);
      if(!val || isNaN(val)) continue;
      candidateAmount = val; break;
    }
    // 若本行無數字但含 TWD，可能下一行是金額獨立行 (純數字且 >=3 位或含逗號)
    if(candidateAmount==null && hasTwd && lines[i+1]){
      const next = lines[i+1].trim();
      if(!dateOnlyRegex.test(next)){
        numberRegex.lastIndex=0;
        const m = numberRegex.exec(next);
        if(m){
          const p = m[1].replace(/,/g,'');
            if(p.length>=2){
              candidateAmount=Number(p);
              if(candidateAmount) i++; // 跳過已用的下一行
            }
        }
      }
    }
    if(candidateAmount==null) continue;

    // 尋找日期：同行或後 3 行內第一個純日期行，或同行內嵌日期。
    let date=null;
    const sameDate = line.match(dateExtractRegex); if(sameDate && dateOnlyRegex.test(sameDate[0])) date = sameDate[0];
    if(!date){
      for(let k=1;k<=3;k++){
        if(dateLines.has(i+k)){ date = dateLines.get(i+k); break; }
      }
    }
    if(!date) continue; // 無日期則捨棄 (需求)
    const normalized = normDate(date);
    const key = candidateAmount+"@"+normalized;
    if(seen.has(key)) continue; // 去重複
    seen.add(key);
    entries.push({ amount:candidateAmount, date:normalized, include:true, selectedMode:'noUp' });
  }
  return entries;
}

async function onFiles(e){
  const files = Array.from(e.target.files||[]);
  if(!files.length) return;
  results.value=[]; processed.value=0; total.value=files.length; processing.value=true;
  for(const f of files){
    try{
      const { data } = await Tesseract.recognize(f, 'eng');
      const rawText = (data && data.text ? data.text : '').toString();
      const entries = parseMulti(rawText);
      results.value.push({ file:f.name, entries });
    }catch(err){
      console.error('OCR error', err);
      results.value.push({ file:f.name, entries:[] , error:true});
    }
    processed.value++;
  }
  processing.value=false;
}

const selectCount = computed(()=> results.value.reduce((acc,img)=> acc + img.entries.filter(e=>e.include && e.amount).length,0));
function calcPts(amount, up){
  if(!amount) return '-';
  const r = calcActualRounded(Number(amount), up);
  return r.total;
}
function toggleMode(entry){ entry.selectedMode = entry.selectedMode==='up'?'noUp':'up'; }
function addManual(img){ img.entries.push({ amount:0, date:'', include:true, selectedMode:'noUp' }); }
function reset(){ results.value=[]; }
function commit(){
  results.value.forEach(img=>{
    img.entries.filter(e=>e.include && e.amount).forEach(e=>{
      store.add(e.amount, e.selectedMode, e.date);
    });
  });
  reset();
}

// 開發測試用: 可在瀏覽器 console 輸入 window.__testParse(str)
if(typeof window!=='undefined'){
  window.__testParse = (text)=> parseMulti(text);
}
</script>

<style scoped>
.progress{font-size:.8rem;color:#23408e;margin:.5rem 0}
.image-block{margin-top:1rem;border:1px solid #d9e1ef;border-radius:.6rem;padding:.7rem .75rem;background:#fdfefe}
.img-title{font-size:.75rem;font-weight:600;color:#23408e;margin-bottom:.4rem;display:flex;align-items:center;gap:.5rem}
.img-title .cnt{color:#5a6b8a;font-weight:400}
.preview-table{width:100%;border-collapse:collapse;font-size:.72rem}
.preview-table th,.preview-table td{border:1px solid #e2e7f1;padding:.3rem .4rem;text-align:center}
.preview-table input{width:100%;box-sizing:border-box;font-size:.7rem;padding:.25rem .3rem}
.preview-table .amt{width:70px}
.preview-table .date{width:70px}
.preview-table tr.skip{opacity:.4}
.mode-btn{background:#64748b;color:#fff;border:none;border-radius:.4rem;padding:.25rem .5rem;font-size:.65rem;cursor:pointer}
.mode-btn.up{background:#d97706}
.mode-btn.noUp{background:#1d4ed8}
.pts{padding:.15rem .25rem;border-radius:.35rem;background:#eef2f7;font-weight:600;min-width:42px}
.pts.active{background:#23408e;color:#fff}
.empty{font-size:.7rem;color:#666}
.actions{margin-top:1rem;display:flex;gap:.6rem}
.actions button{padding:.55rem .9rem;border:none;border-radius:.6rem;background:#23408e;color:#fff;font-size:.75rem;font-weight:600;cursor:pointer}
.actions button.secondary{background:#64748b}
.actions button:disabled{opacity:.5;cursor:not-allowed}
</style>
