<template>
  <div class="playground">
    <LotusLogo></LotusLogo>
    <h1 class="pg-head">Eleos - Positivity System</h1>
    <textarea
      placeholder="Write something positive..."
      autofocus
      class="post-textarea"
      v-model="postTextArea"
    ></textarea>
    <pre class="sentiment">{{sentimentResponses}}</pre>
    <LoadingWheel v-if="showLoadingWheel"></LoadingWheel>
  </div>
</template>

<script setup>
import { ref,watch } from "vue";
import LoadingWheel from '../components/LoadingWheel.vue'
import LotusLogo from '../components/LotusLogo.vue'
const postTextArea = ref("");
const showLoadingWheel = ref(false);
const sentimentResponses = ref("");
var timer;
watch(postTextArea, ()=>{
    clearTimeout(timer);

    timer = setTimeout(async ()=>{
        console.log("Posting for analysis")
        showLoadingWheel.value = true;
        let res = await $fetch('https://eleos-service-dev-wxxd2b4cca-uc.a.run.app', {
            method: 'POST',
            body: JSON.stringify({text: postTextArea.value})
        });
        console.log(res);
        let resJson = JSON.stringify(res,undefined,2)
        resJson = resJson.slice(1,resJson.length-1)
        sentimentResponses.value = resJson;
        showLoadingWheel.value = false;
    }, 1500)
})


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
</style>
