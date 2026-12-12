<script setup>
import { computed, onMounted, ref } from 'vue';
import { useCoupleStore } from '../stores/couple.js';

const store = useCoupleStore();
const newTitle = ref('');
const adding = ref(false);

const remainingCount = computed(
  () => store.todos.filter((t) => !t.is_done).length
);

onMounted(async () => {
  try {
    await store.fetchTodos();
  } catch {
    // Géré dans store.error
  }
});

async function handleAddTodo() {
  const title = newTitle.value.trim();
  if (!title || adding.value) return;

  adding.value = true;
  try {
    await store.addTodo(title);
    newTitle.value = '';
  } finally {
    adding.value = false;
  }
}

async function handleToggle(todo) {
  await store.setTodoDone(todo.id, !todo.is_done);
}

async function handleDelete(id) {
  await store.removeTodo(id);
}
</script>

<template>
  <div class="space-y-5">
    <!-- En-tête éditorial -->
    <header class="border-b-[1.5px] border-stone-800 pb-3 flex items-end justify-between gap-2">
      <div>
        <p class="font-mono text-[11px] uppercase tracking-widest text-stone-500">
          Liste partagée
        </p>
        <h1 class="text-3xl font-serif italic font-bold tracking-tight text-stone-900 mt-0.5">
          À faire
        </h1>
      </div>

      <span class="font-mono text-xs text-stone-600">
        {{ remainingCount }} restant{{ remainingCount > 1 ? 's' : '' }}
      </span>
    </header>

    <!-- Ajout rapide -->
    <form @submit.prevent="handleAddTodo" class="flex gap-2">
      <input
        v-model="newTitle"
        type="text"
        maxlength="200"
        placeholder="Nouvelle idée, sortie, projet..."
        class="journal-input flex-1"
      />
      <button
        type="submit"
        :disabled="adding || !newTitle.trim()"
        class="px-4 py-2.5 border-[1.5px] border-stone-900 bg-rose-500 text-white font-mono text-xs uppercase tracking-wider font-semibold hover:bg-rose-600 disabled:opacity-40 cursor-pointer shrink-0"
      >
        + Noter
      </button>
    </form>

    <p
      v-if="store.error"
      class="font-mono text-xs text-rose-900 bg-rose-100 border border-rose-800 px-3.5 py-2.5"
    >
      {{ store.error }}
    </p>

    <!-- Feuille de notes -->
    <section class="journal-sheet p-0 overflow-hidden">
      <div
        v-if="store.todos.length === 0 && !store.loading"
        class="p-6 text-center font-serif italic text-sm text-stone-400"
      >
        Page vierge — ajoutez votre première envie.
      </div>

      <ul v-else class="divide-y divide-dashed divide-stone-300">
        <li
          v-for="todo in store.todos"
          :key="todo.id"
          class="px-4 py-3.5 flex items-start justify-between gap-3 hover:bg-amber-50/30 transition-colors"
        >
          <label class="flex items-start gap-3 flex-1 cursor-pointer select-none min-w-0">
            <input
              type="checkbox"
              :checked="Boolean(todo.is_done)"
              @change="handleToggle(todo)"
              class="mt-1 h-4 w-4 accent-stone-900 rounded-none border border-stone-800 cursor-pointer shrink-0"
            />
            <div class="min-w-0">
              <p
                class="text-sm leading-snug break-words"
                :class="
                  todo.is_done
                    ? 'line-through font-mono text-xs text-stone-400'
                    : 'font-medium text-stone-900'
                "
              >
                {{ todo.title }}
              </p>
              <p
                v-if="todo.created_by_name"
                class="font-mono text-[10px] uppercase tracking-wider text-stone-400 mt-1"
              >
                par {{ todo.created_by_name }}
              </p>
            </div>
          </label>

          <button
            type="button"
            @click="handleDelete(todo.id)"
            aria-label="Supprimer"
            class="font-mono text-xs text-stone-400 hover:text-rose-600 px-1.5 py-0.5 cursor-pointer shrink-0"
          >
            [×]
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>