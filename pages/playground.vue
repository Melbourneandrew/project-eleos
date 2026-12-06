<template>
  <main class="playground">
    <LotusLogo aria-hidden="true" />
    <h1 class="pg-head">Eleos - Positivity System</h1>
    <textarea id="message" class="post-textarea" placeholder="Write something positive..." aria-label="Your message" maxlength="800" autofocus v-model="draft"></textarea>
    <div v-if="draft.trim()" class="submission">
      <small>Analyze sends this text to Cloudflare Workers AI. Eleos does not save or publish it.</small>
      <button type="button" :disabled="busy" @click="analyze">Analyze</button>
    </div>
    <pre class="sentiment" aria-live="polite">{{ result }}</pre>
    <LoadingWheel v-if="busy" aria-label="Analyzing" role="status" />
    <p v-if="error" role="alert">{{ error }}</p>
  </main>
</template>

<script setup>
import {ref} from 'vue'
import LoadingWheel from '../components/LoadingWheel.vue'
import LotusLogo from '../components/LotusLogo.vue'
const draft=ref(''),busy=ref(false),result=ref(''),error=ref('')
async function analyze(){
  if(busy.value || !draft.value.trim())return
  busy.value=true;result.value='';error.value=''
  try{
    const response=await fetch('/api/analyze',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text:draft.value})})
    if(!response.ok)throw Error(response.status===429?'The request limit has been reached. Try again later.':'Analysis is temporarily unavailable.')
    const data=await response.json()
    result.value=JSON.stringify({sentiment:data.sentiment,flagged:data.flagged},null,2).slice(1,-1)
  }catch(e){error.value=e.message}finally{busy.value=false}
}
</script>

<style scoped>
.playground {
  width: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding-top: 20px;
}
.pg-head{
    color: white;
    font-size: 40px;
    padding-inline: 20px;
}
.post-textarea {
  width: 60%;
  height: 150px;
  font-size: 25px;
  padding: 15px;
  border-radius: 10px;
  resize: none;
  margin-bottom: 30px;
}

.sentiment{
    color: white;
    font-size: 20px;
    margin-bottom: 20px;
}
@media only screen and (max-width: 600px) {
  .post-textarea{
    width: 80%;
  }
}

.submission { display:flex; align-items:center; justify-content:center; flex-wrap:wrap; gap:.75rem; max-width:80%; }
.submission button { font:inherit; cursor:pointer; }
.sentiment { white-space:pre-wrap; }
</style>
