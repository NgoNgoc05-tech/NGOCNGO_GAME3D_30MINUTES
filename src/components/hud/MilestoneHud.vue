<template>
  <div class="hud-layer">
    <div class="hud-top">
      <div class="title-badge">
        <span class="badge-tag">Milestone 1 • Low Poly 3D</span>
        <h1>30 Phút – Ngã Rẽ Cuộc Đời</h1>
      </div>

      <div class="perf-box">
        <div><strong>{{ stats.fps }}</strong> FPS (Target {{ targetFps }})</div>
        <div>Render: {{ stats.renderWidth }}×{{ stats.renderHeight }} (PR {{ stats.pixelRatio }})</div>
        <div>Draw calls: {{ stats.drawCalls }} | Tris: {{ stats.triangles }}</div>
        <div>Geo/Tex: {{ stats.geometries }} / {{ stats.textures }}</div>
      </div>
    </div>

    <div class="hud-bottom">
      <div class="mood-controls">
        <span class="control-label">Tông màu cảm xúc (không hậu kỳ):</span>
        <button
          v-for="(preset, key) in moodPresets"
          :key="key"
          type="button"
          :class="['mood-btn', { active: currentMood === key }]"
          @click="$emit('change-mood', key)"
        >
          {{ preset.label }}
        </button>
      </div>

      <div class="action-controls">
        <button type="button" class="action-btn" @click="$emit('toggle-fps')">
          FPS Cap: {{ targetFps === 30 ? '30 FPS (GF63)' : '60 FPS' }}
        </button>
        <button type="button" class="action-btn" @click="$emit('toggle-pause')">
          {{ isPaused ? 'Tiếp tục (ESC)' : 'Tạm dừng (ESC)' }}
        </button>
      </div>
    </div>

    <div v-if="isPaused" class="pause-backdrop">
      <div class="pause-card">
        <h2>Tạm dừng</h2>
        <p>Nền tảng Three.js + Vue 3 (JavaScript thuần) đang sẵn sàng.</p>
        <button type="button" class="resume-btn" @click="$emit('toggle-pause')">
          Tiếp tục xem cảnh
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
defineProps({
  stats: {
    type: Object,
    required: true,
  },
  moodPresets: {
    type: Object,
    required: true,
  },
  currentMood: {
    type: String,
    required: true,
  },
  targetFps: {
    type: Number,
    required: true,
  },
  isPaused: {
    type: Boolean,
    required: true,
  },
});

defineEmits(['change-mood', 'toggle-fps', 'toggle-pause']);
</script>

<style scoped>
.hud-layer {
  position: absolute;
  inset: 0;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 14px 18px;
}

.hud-top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}

.title-badge {
  background: rgba(11, 14, 20, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  padding: 8px 12px;
}

.badge-tag {
  display: inline-block;
  font-size: 11px;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: #8be0c8;
  margin-bottom: 2px;
}

.title-badge h1 {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.perf-box {
  background: rgba(11, 14, 20, 0.78);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  padding: 8px 12px;
  font-size: 12px;
  line-height: 1.45;
  font-variant-numeric: tabular-nums;
  text-align: right;
}

.hud-bottom {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  gap: 12px;
  flex-wrap: wrap;
}

.mood-controls,
.action-controls {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
  background: rgba(11, 14, 20, 0.76);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 8px;
  padding: 8px 10px;
}

.control-label {
  font-size: 12px;
  color: #c2cad6;
  margin-right: 4px;
}

.mood-btn,
.action-btn,
.resume-btn {
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: rgba(34, 43, 58, 0.9);
  color: #f3f5f8;
  border-radius: 6px;
  padding: 5px 10px;
  font-size: 12px;
  cursor: pointer;
  transition: background-color 0.15s ease, border-color 0.15s ease;
}

.mood-btn:hover,
.action-btn:hover,
.resume-btn:hover {
  background: rgba(56, 72, 97, 0.95);
}

.mood-btn.active {
  background: #2f7d6d;
  border-color: #7ee0cb;
}

.pause-backdrop {
  position: absolute;
  inset: 0;
  pointer-events: auto;
  background: rgba(8, 11, 17, 0.65);
  display: flex;
  align-items: center;
  justify-content: center;
}

.pause-card {
  background: #141a24;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 10px;
  padding: 20px 26px;
  text-align: center;
  max-width: 340px;
}

.pause-card h2 {
  margin: 0 0 8px;
  font-size: 18px;
}

.pause-card p {
  margin: 0 0 16px;
  font-size: 13px;
  color: #c5cdd9;
}

.resume-btn {
  padding: 8px 16px;
  background: #2f7d6d;
  border-color: #7ee0cb;
  font-weight: 600;
}
</style>
