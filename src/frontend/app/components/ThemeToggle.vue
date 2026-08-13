<script setup lang="ts">
const theme = useTheme()

const rotulo = computed(() => (theme.isDark.value ? 'Ativar tema claro' : 'Ativar tema escuro'))
</script>

<template>
  <UiButton
    variant="ghost"
    size="sm"
    icon
    :aria-label="rotulo"
    :title="rotulo"
    @click="theme.alternar"
  >
    <UiIcon :name="theme.isDark ? 'sun' : 'moon'" :size="18" />
  </UiButton>
</template>
