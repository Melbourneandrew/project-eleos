// https://v3.nuxtjs.org/api/configuration/nuxt.config
export default defineNuxtConfig({
  runtimeConfig: {
    MONGO_URI: process.env.MONGO_URI,
    JWT_SECRET: process.env.JWT_SECRET,
    CLOUDFLARE_TOKEN: process.env.CLOUDFLARE_TOKEN,
    CLOUDFLARE_DELIVERY_URL: process.env.CLOUDFLARE_DELIVERY_URL,
    CLOUDFLARE_UPLOAD_URL: process.env.CLOUDFLARE_UPLOAD_URL
  },
});
