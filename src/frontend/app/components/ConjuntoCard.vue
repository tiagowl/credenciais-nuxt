<script setup lang="ts">
import type { Conjunto } from '../stores/conjuntos'

const props = defineProps<{
  conjunto: Conjunto
}>()

const emit = defineEmits<{
  renomear: [conjunto: Conjunto]
  excluir: [conjunto: Conjunto]
}>()

const menuAberto = ref(false)

function toggleMenu() {
  menuAberto.value = !menuAberto.value
}

function fecharMenu() {
  menuAberto.value = false
}

function renomear() {
  fecharMenu()
  emit('renomear', props.conjunto)
}

function excluir() {
  fecharMenu()
  emit('excluir', props.conjunto)
}
</script>

<template>
  <div class="group relative">
    <UiCard class="flex h-full flex-col gap-3">
      <NuxtLink
        :to="`/conjuntos/${conjunto.id}`"
        class="absolute inset-0 rounded-xl"
        :aria-label="`Abrir conjunto ${conjunto.nome}`"
      />

      <div class="flex items-start justify-between gap-2">
        <span class="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <UiIcon name="key" :size="20" />
        </span>

        <div class="relative z-10">
          <UiButton variant="ghost" icon :aria-label="`Menu de ações de ${conjunto.nome}`" @click="toggleMenu">
            <UiIcon name="dots" :size="18" />
          </UiButton>

          <div
            v-if="menuAberto"
            class="fixed inset-0 z-20"
            @click="fecharMenu"
          />

          <Transition
            enter-active-class="transition-all duration-150 ease-out"
            enter-from-class="opacity-0 scale-95"
            enter-to-class="opacity-100 scale-100"
            leave-active-class="transition-all duration-100 ease-in"
            leave-from-class="opacity-100 scale-100"
            leave-to-class="opacity-0 scale-95"
          >
            <div
              v-if="menuAberto"
              class="absolute right-0 top-12 z-30 w-44 overflow-hidden rounded-lg border border-line bg-white py-1 shadow-lg dark:bg-[var(--surface-strong)]"
              role="menu"
            >
              <button
                type="button"
                class="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-ink transition-colors hover:bg-surface-muted"
                role="menuitem"
                @click="renomear"
              >
                <UiIcon name="edit" :size="16" class="text-ink-soft" />
                Renomear
              </button>
              <button
                type="button"
                class="flex w-full items-center gap-2 px-3 py-2.5 text-left text-sm text-danger transition-colors hover:bg-danger-soft"
                role="menuitem"
                @click="excluir"
              >
                <UiIcon name="trash" :size="16" />
                Excluir
              </button>
            </div>
          </Transition>
        </div>
      </div>

      <div class="relative z-10 flex flex-1 flex-col gap-1">
        <h3 class="truncate text-base font-semibold text-ink">{{ conjunto.nome }}</h3>
        <p class="text-sm text-ink-soft">
          <UiBadge>{{ formatarContagem(conjunto.contagemChaves) }}</UiBadge>
        </p>
      </div>

      <div class="relative z-10 mt-2">
        <NuxtLink
          :to="`/conjuntos/${conjunto.id}`"
          class="inline-flex h-9 items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary-hover"
        >
          Abrir
          <UiIcon name="arrow-left" :size="15" class="rotate-180" />
        </NuxtLink>
      </div>
    </UiCard>
  </div>
</template>
