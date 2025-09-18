<template>
  <div class="app-layout" :class="{open:menuOpen}">
  <aside class="side">
      <div class="brand">Unicard 試算</div>
      <nav>
    <a href="#" :class="{active:view==='calc'}" @click.prevent="switchView('calc')">單筆試算</a>
    <a href="#" :class="{active:view==='reward'}" @click.prevent="switchView('reward')">1~1000 回饋表</a>
    <a href="#" :class="{active:view==='list'}" @click.prevent="switchView('list')">購買清單</a>
    <a href="#" :class="{active:view==='ocr'}" @click.prevent="switchView('ocr')">OCR 上傳</a>
      </nav>
    </aside>
  <div class="overlay" v-if="menuOpen" @click="menuOpen=false"></div>
    <header class="topbar">
      <button class="burger" @click="menuOpen=!menuOpen"><span></span><span></span><span></span></button>
      <h1>Unicard 回饋試算</h1>
    </header>
    <main>
  <SingleCalculator v-if="view==='calc'" />
  <RewardList v-else-if="view==='reward'" />
  <Purchases v-else-if="view==='list'" />
  <OcrUpload v-else />
    </main>
  </div>
</template>
<script setup>
import { ref } from 'vue';
import SingleCalculator from './components/SingleCalculator.vue';
import RewardList from './components/RewardList.vue';
import Purchases from './components/Purchases.vue';
import OcrUpload from './components/OcrUpload.vue';
const view = ref('calc');
const menuOpen = ref(false);
function switchView(v){ view.value=v; menuOpen.value=false; }
</script>
<style>
:root{--side-w:210px;--c-bg:#f5f7fa;--primary:#23408e;--layout-x:1rem;--base-font-size:17px}
html{font-size:var(--base-font-size)}
body,html,#app{margin:0;height:100%;background:var(--c-bg);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,"Noto Sans","Microsoft JhengHei",sans-serif;color:#222;overflow-x:hidden;line-height:1.55}
.app-layout{display:grid;grid-template-columns:var(--side-w) 1fr;grid-template-rows:56px 1fr;min-height:100vh}
.side{grid-row:1/3;background:#1f3466;color:#d5dcf0;padding:1rem var(--layout-x);display:flex;flex-direction:column;gap:1.2rem;box-shadow:2px 0 8px -4px rgba(0,0,0,.35);z-index:50}
.side .brand{font-weight:700;font-size:1rem}
.side nav{display:flex;flex-direction:column;gap:.35rem}
.side nav a{text-decoration:none;color:#d5dcf0;font-size:.8rem;padding:.5rem .65rem;border-radius:.5rem;font-weight:600}
.side nav a.active,.side nav a:hover{background:#31508f;color:#fff}
.topbar{grid-column:2/3;background:#fff;display:flex;align-items:center;gap:1rem;padding:0 var(--layout-x);box-shadow:0 2px 6px -2px rgba(0,0,0,.15);z-index:20}
.topbar h1{font-size:1.15rem;margin:0;font-weight:600;color:#23408e}
main{padding:1rem var(--layout-x);width:100%;display:flex;flex-direction:column;gap:1rem;min-width:0;box-sizing:border-box}
.card{background:#fff;border-radius:.75rem;padding:1rem var(--layout-x);box-shadow:0 4px 12px -6px rgba(0,0,0,.08),0 2px 4px -2px rgba(0,0,0,.06);overflow-x:auto;-webkit-overflow-scrolling:touch}
.burger{display:none;flex-direction:column;gap:5px;background:#23408e;border:none;padding:.55rem .6rem;border-radius:.6rem;cursor:pointer}
.burger span{display:block;width:22px;height:3px;background:#fff;border-radius:2px}
@media (max-width:900px){
  .app-layout{grid-template-columns:1fr}
  .side{position:fixed;left:0;top:0;bottom:0;transform:translateX(-105%);transition:.3s;width:var(--side-w)}
  .app-layout.open .side{transform:translateX(0)}
  .topbar{grid-column:1/2}
  .burger{display:flex}
  .overlay{position:fixed;inset:0;background:rgba(0,0,0,.35);backdrop-filter:blur(2px);z-index:40}
}
</style>
