<script setup lang="ts">
import { computed } from 'vue'
import TreeGrid from './components/TreeGrid.vue'
import { TreeStore, type TreeItem } from './models'

const items: TreeItem[] = [
  { id: 1, parent: null, label: 'Item 1' },
  { id: '91064cee', parent: 1, label: 'Item 2' },
  { id: 3, parent: 1, label: 'Item 3' },
  { id: 4, parent: '91064cee', label: 'Item 4' },
  { id: 5, parent: '91064cee', label: 'Item 5' },
  { id: 6, parent: '91064cee', label: 'Item 6' },
  { id: 7, parent: 4, label: 'Item 7' },
  { id: 8, parent: 4, label: 'Item 8' },
]
</script>

<template>
  <main class="app-shell">
    <header class="app-header">
      <div>
        <h1>TreeStore</h1>
      </div>
    </header>

    <section class="table-section" aria-label="TreeStore table">
      <TreeGrid :items="items" />
    </section>
  </main>
</template>
