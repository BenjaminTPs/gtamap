<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useCoupleStore } from '../stores/couple.js';

const router = useRouter();
const store = useCoupleStore();

const pin = ref('');
const profiles = ref([]);
const step = ref('pin');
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
  <section class="min-h-[78vh] flex flex-col justify-center">
    <div class="journal-sheet space-y-5">
      <div class="border-b border-dashed border-stone-300 pb-4">
        <span class="journal-stamp">Accès privé</span>
        <h1 class="text-3xl font-serif italic font-bold text-stone-900 mt-2">
          Carnet de bord
        </h1>
        <p class="font-mono text-xs text-stone-500 mt-1">
          {{ step === 'pin' ? 'Saisir le code du couple' : 'Sélectionner un profil' }}
        </p>
      </div>

      <form v-if="step === 'pin'" @submit.prevent="handlePinSubmit" class="space-y-4">
        <input
          v-model="pin"
          type="password"
          inputmode="numeric"
          autocomplete="current-password"
          placeholder="••••"
          class="journal-input text-center text-lg tracking-[0.4em] font-mono"
          required
        />

        <p v-if="errorMsg" class="font-mono text-xs text-rose-700 text-center">
          {{ errorMsg }}
        </p>

        <button type="submit" :disabled="submitting" class="journal-btn-dark">
          {{ submitting ? 'Vérification...' : 'Ouvrir le carnet' }}
        </button>
      </form>

      <div v-else class="space-y-2.5">
        <button
          v-for="user in profiles"
          :key="user.slug"
          type="button"
          @click="selectProfile(user.slug)"
          class="w-full py-3.5 px-4 border-[1.5px] border-stone-800 bg-amber-50/40 hover:bg-rose-50 text-left flex items-center justify-between transition cursor-pointer"
        >
          <span class="font-serif text-lg font-bold text-stone-900">
            {{ user.display_name }}
          </span>
          <span class="font-mono text-xs uppercase tracking-wider text-rose-600">
            Entrer →
          </span>
        </button>

        <button
          type="button"
          @click="step = 'pin'; errorMsg = ''"
          class="w-full pt-2 font-mono text-[11px] underline underline-offset-4 text-stone-500 hover:text-stone-900 cursor-pointer"
        >
          Changer de code PIN
        </button>
      </div>
    </div>
  </section>
</template>