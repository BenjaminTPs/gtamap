<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useCoupleStore } from '../stores/couple.js';

const store = useCoupleStore();

const MOOD_OPTIONS = [
  { key: 'happy', label: 'Heureux', emoji: '😊' },
  { key: 'hug', label: 'Câlin', emoji: '🤗' },
  { key: 'proud', label: 'Fier', emoji: '✨' },
  { key: 'tired', label: 'Fatigué', emoji: '😴' },
  { key: 'sad', label: 'Triste', emoji: '🥺' },
  { key: 'angry', label: 'Énervé', emoji: '😤' },
];

const selectedMood = ref('happy');
const moodNote = ref('');
const savingMood = ref(false);
const moodSavedBanner = ref('');

const formattedStartDate = computed(() => {
  if (!store.config?.start_date) return '';
  const [y, m, d] = String(store.config.start_date).slice(0, 10).split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
});

watch(
  () => store.currentUser,
  (user) => {
    if (user) {
      selectedMood.value = user.mood || 'happy';
      moodNote.value = user.mood_note || '';
    }
  },
  { immediate: true }
);

onMounted(async () => {
  if (!store.users.length) {
    try {
      await store.fetchHome();
    } catch {
      // Géré dans store.error
    }
  }
});

async function handleMoodSave() {
  savingMood.value = true;
  moodSavedBanner.value = '';
  try {
    await store.saveMood({
      mood: selectedMood.value,
      mood_note: moodNote.value,
    });
    moodSavedBanner.value = 'Humeur mise à jour';
    setTimeout(() => {
      moodSavedBanner.value = '';
    }, 2000);
  } finally {
    savingMood.value = false;
  }
}
</script>

<template>
  <div class="space-y-4">
    <header class="pt-1">
      <h1 class="text-2xl font-extrabold tracking-tight text-stone-800">Nous</h1>
      <p class="text-xs text-stone-500">Notre compteur et ton humeur du moment</p>
    </header>

    <p
      v-if="store.error"
      class="text-sm text-rose-700 bg-rose-100 border border-rose-200 px-4 py-3 rounded-2xl"
    >
      {{ store.error }}
    </p>

    <!-- Durée de la relation -->
    <section class="home-card text-center bg-gradient-to-b from-white to-rose-50/50 space-y-1">
      <p class="home-section-label">Ensemble depuis le {{ formattedStartDate }}</p>
      <div class="pt-1 flex items-baseline justify-center gap-1.5">
        <span class="text-5xl font-black tracking-tight text-rose-600">
          {{ store.daysTogether }}
        </span>
        <span class="text-sm font-semibold text-rose-400">jours</span>
      </div>
    </section>

    <!-- Sélection de mon humeur -->
    <section class="home-card space-y-3.5">
      <div class="flex items-center justify-between">
        <h2 class="home-section-label">Mon humeur du moment</h2>
        <span v-if="moodSavedBanner" class="text-xs font-semibold text-emerald-600">
          ✓ {{ moodSavedBanner }}
        </span>
      </div>

      <div class="grid grid-cols-3 gap-2">
        <button
          v-for="option in MOOD_OPTIONS"
          :key="option.key"
          type="button"
          @click="selectedMood = option.key"
          class="mood-pill"
          :class="selectedMood === option.key ? 'mood-pill--active' : 'mood-pill--inactive'"
        >
          <span class="text-xl leading-none">{{ option.emoji }}</span>
          <span>{{ option.label }}</span>
        </button>
      </div>

      <input
        v-model="moodNote"
        type="text"
        maxlength="140"
        placeholder="Ajouter un petit mot..."
        class="w-full px-4 py-2.5 text-sm rounded-2xl bg-rose-50/40 border border-rose-200/80 placeholder:text-stone-400 focus:outline-none focus:bg-white focus:border-rose-400 transition"
      />

      <button
        type="button"
        :disabled="savingMood"
        @click="handleMoodSave"
        class="w-full py-3 rounded-2xl bg-stone-800 hover:bg-stone-900 disabled:opacity-50 text-white text-sm font-semibold transition cursor-pointer"
      >
        {{ savingMood ? 'Enregistrement...' : 'Mettre à jour mon humeur' }}
      </button>
    </section>
  </div>
</template>