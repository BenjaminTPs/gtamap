<script setup>
import { onMounted, ref } from 'vue';
import { getHealth } from './services/api.js';

const healthStatus = ref('Vérification de la connexion...');
const isError = ref(false);

onMounted(async () => {
  try {
    const data = await getHealth();
    healthStatus.value = `API OK (${data.status}) — MySQL : ${data.db}`;
    isError.value = false;
  } catch (error) {
    healthStatus.value = `Connexion impossible : ${error.message}`;
    isError.value = true;
  }
});
</script>

<template>
  <main style="padding: 2rem; font-family: system-ui, sans-serif;">
    <h1>Étape 0 — Test de liaison</h1>
    <p :style="{ color: isError ? '#c62828' : '#2e7d32', fontWeight: 600 }">
      {{ healthStatus }}
    </p>
  </main>
</template>