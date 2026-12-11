<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useCoupleStore } from '../stores/couple.js';

const router = useRouter();
const store = useCoupleStore();

const pin = ref('');
const profiles = ref([]);
const step = ref('pin'); // 'pin' | 'profile'
const errorMsg = ref('');
const submitting = ref(false);

async function handlePinSubmit() {
  errorMsg.value = '';
  submitting.value = true;
  try {
    const list = await store.verifyPin(pin.value.trim());
    profiles.value = list;
    step.value = 'profile';
  } catch (err) {
    errorMsg.value = err.message || 'Code PIN invalide';
  } finally {
    submitting.value = false;
  }
}

function selectProfile(slug) {
  store.setActiveUser(slug);
  router.push('/');
}
</script>

<template>
  <section class="min-h-[80vh] flex flex-col justify-center">
    <div class="bg-white rounded-3xl p-6 shadow-sm border border-rose-100 space-y-6">
      <div class="text-center space-y-1">
        <p class="text-xs uppercase tracking-widest text-rose-400 font-semibold">
          Accès privé
        </p>
        <h1 class="text-2xl font-bold text-stone-800">Notre QG</h1>
        <p class="text-sm text-stone-500">
          {{ step === 'pin' ? 'Entre le code secret du couple' : 'Qui est connecté ?' }}
        </p>
      </div>

      <form v-if="step === 'pin'" @submit.prevent="handlePinSubmit" class="space-y-4">
        <input
          v-model="pin"
          type="password"
          inputmode="numeric"
          autocomplete="current-password"
          placeholder="Code PIN"
          class="w-full px-4 py-3 text-center text-lg tracking-widest rounded-2xl border border-rose-200 focus:outline-none focus:border-rose-400"
          required
        />

        <p v-if="errorMsg" class="text-sm text-rose-600 text-center">
          {{ errorMsg }}
        </p>

        <button
          type="submit"
          :disabled="submitting"
          class="w-full py-3 rounded-2xl bg-rose-500 hover:bg-rose-600 disabled:opacity-50 text-white font-semibold transition"
        >
          {{ submitting ? 'Vérification...' : 'Continuer' }}
        </button>
      </form>

      <div v-else class="space-y-3">
        <button
          v-for="user in profiles"
          :key="user.slug"
          type="button"
          @click="selectProfile(user.slug)"
          class="w-full py-4 px-5 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-left flex items-center justify-between transition"
        >
          <span class="font-semibold text-stone-800">{{ user.display_name }}</span>
          <span class="text-xs font-medium text-rose-500">Choisir →</span>
        </button>

        <button
          type="button"
          @click="step = 'pin'; errorMsg = ''"
          class="w-full pt-2 text-xs text-stone-400 hover:text-stone-600"
        >
          Changer de code PIN
        </button>
      </div>
    </div>
  </section>
</template>