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
    <header class="gazette-masthead flex items-end justify-between gap-2">
      <div>
        <p class="font-mono text-[11px] uppercase tracking-widest text-[#5c5142]">
          Liste partagée
        </p>
        <h1 class="text-3xl font-serif font-black tracking-tight text-[#1f1b16] mt-0.5">
          À faire
        </h1>
      </div>

      <span class="font-mono text-xs font-bold text-[#3b332a]">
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
        class="px-4 py-2.5 border-2 border-[#231f1a] bg-[#8b2626] text-[#fbf6eb] font-mono text-xs uppercase tracking-wider font-bold hover:bg-[#741d1d] disabled:opacity-40 cursor-pointer shrink-0"
      >
        + Noter
      </button>
    </form>

    <p
      v-if="store.error"
      class="font-mono text-xs text-[#6e1b1b] bg-[#f3d9d6] border-2 border-[#6e1b1b] px-3.5 py-2.5"
    >
      {{ store.error }}
    </p>

    <!-- Feuille de notes -->
    <section class="journal-sheet !p-0 overflow-hidden">
      <div
        v-if="store.todos.length === 0 && !store.loading"
        class="p-6 text-center font-serif italic text-sm text-[#7c705e]"
      >
        Page vierge — ajoutez votre première envie.
      </div>

      <ul v-else class="divide-y divide-dashed divide-[#231f1a]/40">
        <li
          v-for="todo in store.todos"
          :key="todo.id"
          class="px-4 py-3.5 flex items-start justify-between gap-3 hover:bg-[#ede2cc]/50 transition-colors"
        >
          <label class="flex items-start gap-3 flex-1 cursor-pointer select-none min-w-0">
            <input
              type="checkbox"
              :checked="Boolean(todo.is_done)"
              @change="handleToggle(todo)"
              class="mt-1 h-4 w-4 accent-[#231f1a] rounded-none border border-[#231f1a] cursor-pointer shrink-0"
            />
            <div class="min-w-0">
              <p
                class="text-sm leading-snug break-words"
                :class="
                  todo.is_done
                    ? 'line-through font-mono text-xs text-[#7c705e]'
                    : 'font-serif font-semibold text-[#1f1b16]'
                "
              >
                {{ todo.title }}
              </p>
              <p
                v-if="todo.created_by_name"
                class="font-mono text-[10px] uppercase tracking-wider text-[#6b5e4c] mt-1"
              >
                par {{ todo.created_by_name }}
              </p>
            </div>
          </label>

          <button
            type="button"
            @click="handleDelete(todo.id)"
            aria-label="Supprimer"
            class="font-mono text-xs text-[#6b5e4c] hover:text-[#8b2626] px-1.5 py-0.5 cursor-pointer shrink-0"
          >
            [×]
          </button>
        </li>
      </ul>
    </section>
  </div>
</template>