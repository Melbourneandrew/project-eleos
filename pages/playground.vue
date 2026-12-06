<template>
  <main>
    <LotusLogo aria-hidden="true"/>
    <p class="eyebrow">Eleos Social</p>
    <h1>Positivity playground</h1>
    <p>How do models read the tone of a message? Try a short example to see its sentiment and a separate content safety assessment.</p>
    <form @submit.prevent="analyze">
      <label for="message">Your message</label>
      <textarea id="message" maxlength="800" rows="4" placeholder="Write something positive…" v-model="draft" required></textarea>
      <small>When you select Analyze, Cloudflare Workers AI processes this text. Eleos does not publish or save it. Please leave out personal information.</small>
      <button :disabled="busy || !draft.trim()">{{ busy ? 'Analyzing…' : 'Analyze' }}</button>
    </form>
    <section v-if="result" aria-live="polite"><h2>{{result.sentiment}}</h2><p>Content safety assessment · {{result.flagged ? 'Flagged' : 'Passed'}}</p><p class="note">Model judgments can be wrong.</p></section>
    <p role="alert" v-if="error">{{error}}</p>
    <footer>The original Eleos experiment explored how sentiment and moderation shape a social feed.</footer>
  </main>
</template>
<script setup>
import {ref} from 'vue'
import LotusLogo from '../components/LotusLogo.vue'
const draft=ref(''),busy=ref(false),result=ref(null),error=ref('')
async function analyze(){
 busy.value=true;result.value=null;error.value=''
 try{
  const response=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:draft.value})})
  if(!response.ok)throw Error(response.status===429?'The request limit has been reached. Try again later.':'Analysis is temporarily unavailable.')
  result.value=await response.json()
 }catch(e){error.value=e.message}finally{busy.value=false}
}
</script>
<style>
*{box-sizing:border-box}html{min-height:100%;background:linear-gradient(160deg,#ffe0a0,#f4c57a 35%,#6fcaba)}body{margin:0;color:#25332f;font-family:ui-rounded,system-ui,sans-serif}main{width:min(39rem,calc(100% - 2rem));margin:clamp(1rem,7vh,5rem) auto;padding:clamp(1.2rem,5vw,3rem);border-radius:1.4rem;background:#fffaf1;box-shadow:0 14px 55px #365e4d20}h1{font-size:clamp(2rem,5.5vw,3.2rem);line-height:1.03;letter-spacing:-.04em;margin:.25em 0}.eyebrow{font-weight:700;font-size:.83rem;letter-spacing:.09em;text-transform:uppercase;color:#65501d}p,small,footer{line-height:1.55}label{display:block;font-weight:650;margin:1.5rem 0 .4rem}textarea{width:100%;resize:vertical;border:1px solid #81938b;border-radius:.6rem;padding:.8rem;font:inherit;background:white}small,.note,footer{display:block;color:#4d5d55}button{display:block;margin:.9rem 0 0;background:#234d42;color:white;border:none;border-radius:2em;padding:.62em 1.3em;font:inherit;font-weight:650;cursor:pointer}button:disabled{opacity:.6;cursor:default}section{background:#e9f5ed;border-radius:.6rem;padding:.4rem 1rem;margin-top:1.1rem}footer{font-size:.8rem;border-top:1px solid #d8d9c9;padding-top:1rem;margin-top:2rem}
</style>
