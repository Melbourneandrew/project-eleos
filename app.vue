<template>
  <div>
    <Playground />
  </div>
</template>

<script setup>
import Playground from "./pages/playground.vue";
</script>

<style>
@import "./web/fredoka/font.css";
* {
  font-family: "Fredoka", sans-serif;
}
body,
html {
  padding: 0;
  margin: 0;
  width: 100%;
  min-height: 100vh;
}
body {
  background: rgb(34, 193, 195);
  background: linear-gradient(
    0deg,
    rgba(34, 193, 195, 1) 0%,
    rgba(253, 187, 45, 1) 100%
  );
}
</style>
