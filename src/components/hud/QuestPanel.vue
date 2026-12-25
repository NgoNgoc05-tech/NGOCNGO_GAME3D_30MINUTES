<template>
  <aside
    v-if="quests && quests.items && quests.items.length > 0"
    class="quest-panel"
    aria-label="Bảng nhiệm vụ"
  >
    <header class="quest-header">
      <span class="quest-heading">Nhiệm vụ</span>
      <span class="quest-count">{{ quests.completedCount }}/{{ quests.totalCount }}</span>
    </header>

    <ul class="quest-list">
      <li
        v-for="item in quests.items"
        :key="item.id"
        :class="['quest-item', { done: item.completed }]"
      >
        <span class="quest-check" aria-hidden="true">{{ item.completed ? '✓' : '' }}</span>
        <span class="quest-title">{{ item.title }}</span>
      </li>
    </ul>
  </aside>
</template>

<script setup>
defineProps({
  quests: {
    type: Object,
    default: null,
  },
});
</script>

<style scoped>
.quest-panel {
  margin-top: 8px;
  width: min(268px, 60vw);
  padding: 9px 12px;
  border-radius: 12px;
  background: rgba(15, 22, 33, 0.68);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  border: 1px solid rgba(255, 248, 232, 0.13);
  box-shadow: 0 6px 20px rgba(8, 12, 20, 0.25);
}

.quest-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
}

.quest-heading {
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #e7b96b;
}

.quest-count {
  font-size: 11px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: #b9c7d8;
}

.quest-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.quest-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  line-height: 1.35;
  color: #eef2f6;
}

.quest-check {
  flex-shrink: 0;
  width: 15px;
  height: 15px;
  border-radius: 50%;
  border: 1.5px solid rgba(255, 248, 232, 0.35);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  font-size: 10px;
  font-weight: 700;
  color: #101924;
}

.quest-item.done .quest-check {
  background: #5ee0a8;
  border-color: #5ee0a8;
}

.quest-item.done .quest-title {
  color: #9cb0c4;
  text-decoration: line-through;
}
</style>
