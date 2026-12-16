<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useCoupleStore } from '../stores/couple.js';

const store = useCoupleStore();

const MOOD_OPTIONS = [
  { key: 'love', label: 'Amoureux(se)', emoji: '😍' },
  { key: 'happy', label: 'Heureux(se)', emoji: '😊' },
  { key: 'motivated', label: 'Motivé(e)', emoji: '⚡' },
  { key: 'proud', label: 'Fier(e)', emoji: '✨' },
  { key: 'tired', label: 'Fatigué(e)', emoji: '😴' },
  { key: 'sad', label: 'Triste', emoji: '🥺' },
  { key: 'angry', label: 'Énervé(e)', emoji: '😤' },
  { key: 'nostalgic', label: 'Nostalgique', emoji: '🥹' },
  { key: 'stressed', label: 'Stréssé(e)', emoji: '🌪️' },
  { key: 'missing', label: 'En manque', emoji: '💌' },
  { key: 'hungry', label: 'Affamé(e)', emoji: '🥐' },
  { key: 'sick', label: 'Malade', emoji: '🍵' },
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
    moodSavedBanner.value = 'Noté';
    setTimeout(() => {
      moodSavedBanner.value = '';
    }, 2000);
  } finally {
    savingMood.value = false;
  }
}
</script>

<template>
  <div class="space-y-5">
    <!-- En-tête éditorial -->
    <header class="gazette-masthead">
      <p class="font-mono text-[11px] uppercase tracking-widest text-[#5c5142]">
        à propos de
      </p>
      <h1 class="text-3xl font-serif font-black tracking-tight text-[#1f1b16] mt-0.5">
        Nous
      </h1>
    </header>

    <p
      v-if="store.error"
      class="font-mono text-xs text-[#6e1b1b] bg-[#f3d9d6] border-2 border-[#6e1b1b] px-3.5 py-2.5"
    >
      {{ store.error }}
    </p>

    <!-- Compteur de jours en fiche carnet -->
    <section class="journal-sheet space-y-2">
      <div class="flex items-center justify-between">
        <span class="journal-stamp">Recap</span>
        <span class="font-mono text-[11px] text-[#5c5142]">
          Depuis le {{ formattedStartDate }}
        </span>
      </div>

      <div class="journal-divider" />

      <div class="flex items-baseline justify-between pt-1">
        <span v-if="store.activeSlug == 'benjamin'" class="font-serif italic text-base text-[#3b332a]">
          Avec le plus Petit 🥝 depuis
        </span>
        <span v-if="store.activeSlug == 'camille'" class="font-serif italic text-base text-[#3b332a]">
          Avec le plus Gros 🥝 depuis
        </span>
        <div class="text-right">
          <span class="font-serif text-4xl font-black text-[#1f1b16]">
            {{ store.daysTogether }}
          </span>
          <span class="font-mono text-xs uppercase tracking-wider text-[#5c5142] ml-1.5">
            jours
          </span>
        </div>
      </div>
    </section>

    <!-- Sélection de mon humeur -->
    <section class="journal-sheet space-y-4">
      <div class="flex items-center justify-between gap-2">
        <span class="journal-stamp">Mon humeur du jour</span>
        <span v-if="moodSavedBanner" class="font-mono text-xs font-bold text-[#3f6236]">
          ✓ {{ moodSavedBanner }}
        </span>
      </div>

      <div class="grid grid-cols-3 gap-2">
        <button
          v-for="option in MOOD_OPTIONS"
          :key="option.key"
          type="button"
          @click="selectedMood = option.key"
          class="journal-mood-tile"
          :class="selectedMood === option.key ? 'journal-mood-tile--on' : 'journal-mood-tile--off'"
        >
          <span class="text-xl leading-none">{{ option.emoji }}</span>
          <span class="font-mono text-[11px]">{{ option.label }}</span>
        </button>
      </div>

      <div>
        <label class="block font-mono text-[10px] font-bold uppercase tracking-widest text-[#5c5142] mb-1.5">
          Mot d’accompagnement (max 140 car.)
        </label>
        <input
          v-model="moodNote"
          type="text"
          maxlength="140"
          placeholder="Aller dis ce qui a changé..."
          class="journal-input"
        />
      </div>

      <button
        type="button"
        :disabled="savingMood"
        @click="handleMoodSave"
        class="journal-btn-dark"
      >
        {{ savingMood ? 'Enregistrement...' : 'Enregistrer mon humeur' }}
      </button>
    </section>
  </div>
</template>