<!-- Authored Vue SFC source. A static `class` is checked; a dynamic
     `:class` binding is skipped (its classes are not knowable from source). -->
<template>
  <div class="c-card">
    <div class="c-card__body">
      <p class="c-prose">{{ route }}</p>
      <button class="c-btn c-btn--ghost" type="button">Export GeoJSON</button>
      <span class="c-tag" :class="{ 'is-active': active }">{{ trips }}</span>
    </div>
  </div>
</template>

<script setup>
defineProps({ route: String, trips: Number, active: Boolean });
</script>