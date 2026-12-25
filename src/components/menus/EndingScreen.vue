<template>
  <section class="ending-screen" aria-label="Màn hình kết thúc">
    <div class="ending-card" :style="{ '--ending-accent': ending.accentColor }">
      <header class="ending-header">
        <span class="ending-badge">Kết thúc hành trình</span>
        <h1 class="ending-title">{{ ending.title }}</h1>
        <p class="ending-subtitle">{{ ending.subtitle }}</p>
      </header>

      <p class="ending-message">{{ ending.message }}</p>
      <p class="ending-reflection">{{ ending.reflection }}</p>

      <div class="ending-grid">
        <section class="panel stats-panel" aria-label="Chỉ số cuối">
          <div class="panel-head">
            <h2>Chỉ số cuối</h2>
            <span class="avg-chip">TB {{ ending.averageStat }}/100</span>
          </div>
          <div class="stat-list">
            <div v-for="stat in ending.stats" :key="stat.key" class="stat-row">
              <div class="stat-label-row">
                <span>{{ stat.label }}</span>
                <strong>{{ stat.value }}</strong>
              </div>
              <div class="stat-track">
                <div
                  class="stat-fill"
                  :style="{
                    width: `${stat.value}%`,
                    backgroundColor: statColor(stat.value),
                  }"
                />
              </div>
            </div>
          </div>
          <p v-if="ending.metrics.pulledTuanOut" class="bonus-note">
            Bạn cũng đã giúp Tuấn nhận ra giới hạn và cùng chọn hướng an toàn hơn.
          </p>
        </section>

        <section class="panel decisions-panel" aria-label="Các quyết định quan trọng">
          <div class="panel-head">
            <h2>Quyết định quan trọng</h2>
            <span class="avg-chip">{{ ending.metrics.totalChoices }} lượt chọn</span>
          </div>
          <ul class="decision-list">
            <li v-for="item in ending.keyDecisions" :key="item.key" class="decision-item">
              <div class="decision-meta">
                <span class="decision-npc">{{ item.npcName }}</span>
                <span class="decision-tag" :style="{ backgroundColor: item.typeColor }">
                  {{ item.typeLabel }}
                </span>
              </div>
              <p class="decision-text">{{ item.text }}</p>
            </li>
          </ul>
        </section>
      </div>

      <footer class="ending-actions">
        <button type="button" class="btn-primary" @click="$emit('new-game')">
          Chơi mới
        </button>
        <button type="button" class="btn-secondary" @click="$emit('explore')">
          Dạo quanh sân trường
        </button>
      </footer>
    </div>
  </section>
</template>

<script setup>
defineProps({
  ending: {
    type: Object,
    required: true,
  },
});

defineEmits(['new-game', 'explore']);

function statColor(value) {
  if (value >= 70) {
    return '#5ee0a8';
  }
  if (value >= 50) {
    return '#e7b96b';
  }
  return '#e07a7a';
}
</script>

<style scoped>
.ending-screen {
  position: absolute;
  inset: 0;
  z-index: 35;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(9, 14, 22, 0.78);
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
}

.ending-card {
  width: min(880px, 95vw);
  max-height: calc(100% - 16px);
  overflow-y: auto;
  padding: 24px 26px 20px;
  border-radius: 18px;
  background: rgba(15, 22, 34, 0.94);
  border: 1px solid rgba(255, 248, 232, 0.16);
  border-top: 4px solid var(--ending-accent, #5ee0a8);
  box-shadow: 0 26px 60px rgba(0, 0, 0, 0.62);
}

.ending-header {
  text-align: center;
  margin-bottom: 12px;
}

.ending-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--ending-accent, #5ee0a8);
  background: rgba(255, 255, 255, 0.06);
  padding: 4px 12px;
  border-radius: 999px;
  margin-bottom: 8px;
}

.ending-title {
  margin: 0;
  font-size: 28px;
  color: #faf6ee;
}

.ending-subtitle {
  margin: 4px 0 0;
  font-size: 13px;
  color: #c2cedd;
}

.ending-message {
  margin: 10px 0 6px;
  font-size: 13.5px;
  line-height: 1.55;
  color: #eef1f5;
  text-align: center;
}

.ending-reflection {
  margin: 0 0 16px;
  font-size: 12.5px;
  font-style: italic;
  color: #b7c8da;
  text-align: center;
}

.ending-grid {
  display: grid;
  grid-template-columns: 0.9fr 1.1fr;
  gap: 14px;
  margin-bottom: 18px;
}

.panel {
  background: rgba(9, 14, 22, 0.56);
  border: 1px solid rgba(255, 248, 232, 0.1);
  border-radius: 12px;
  padding: 12px 14px;
}

.panel-head {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.panel-head h2 {
  margin: 0;
  font-size: 12.5px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #e7b96b;
}

.avg-chip {
  font-size: 11px;
  font-weight: 600;
  color: #b9c7d8;
  font-variant-numeric: tabular-nums;
}

.stat-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.stat-label-row {
  display: flex;
  justify-content: space-between;
  font-size: 12px;
  color: #dce4ee;
  margin-bottom: 3px;
}

.stat-label-row strong {
  font-variant-numeric: tabular-nums;
}

.stat-track {
  height: 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.09);
  overflow: hidden;
}

.stat-fill {
  height: 100%;
  border-radius: 999px;
  transition: width 0.3s ease;
}

.bonus-note {
  margin: 12px 0 0;
  padding: 7px 10px;
  border-radius: 8px;
  font-size: 11.5px;
  color: #8be0c8;
  background: rgba(94, 224, 168, 0.1);
  border: 1px solid rgba(94, 224, 168, 0.25);
}

.decision-list {
  list-style: none;
  margin: 0;
  padding: 0;
  max-height: 215px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.decision-item {
  padding: 7px 9px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.04);
  border: 1px solid rgba(255, 255, 255, 0.06);
}

.decision-meta {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 3px;
}

.decision-npc {
  font-size: 11.5px;
  font-weight: 700;
  color: #faf6ee;
}

.decision-tag {
  font-size: 10px;
  font-weight: 700;
  color: #101722;
  padding: 1px 6px;
  border-radius: 4px;
}

.decision-text {
  margin: 0;
  font-size: 11.5px;
  line-height: 1.4;
  color: #d3deea;
}

.ending-actions {
  display: flex;
  justify-content: center;
  gap: 10px;
}

.btn-primary,
.btn-secondary {
  border-radius: 10px;
  padding: 10px 22px;
  font-size: 13.5px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
}

.btn-primary {
  background: linear-gradient(135deg, #3da58a, #2c7e6c);
  border-color: rgba(145, 238, 214, 0.45);
  color: #ffffff;
}

.btn-primary:hover {
  background: linear-gradient(135deg, #47b89a, #338f7b);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.07);
  border-color: rgba(255, 255, 255, 0.16);
  color: #dce5f0;
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.14);
}
</style>
