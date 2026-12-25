<template>
  <section class="start-screen" aria-label="Màn hình bắt đầu">
    <div class="start-card">
      <span class="eyebrow">Câu chuyện tương tác 3D</span>
      <h1 class="game-title">30 PHÚT – NGÃ RẼ CUỘC ĐỜI</h1>
      <p class="game-subtitle">
        Mỗi quyết định nhỏ của sinh viên năm nhất đều tạo nên một hướng đi khác cho tương lai.
      </p>

      <div v-if="saveInfo.hasSave" class="save-meta">
        <span class="save-dot" />
        <div>
          <strong>{{ savedChapterLabel }}</strong>
          <small v-if="formattedSavedAt">Lưu lúc {{ formattedSavedAt }}</small>
        </div>
      </div>

      <div class="button-group">
        <button
          type="button"
          class="btn-continue"
          :disabled="!saveInfo.hasSave"
          @click="$emit('continue-game')"
        >
          Tiếp tục
        </button>
        <button
          type="button"
          class="btn-new-game"
          @click="$emit('new-game')"
        >
          Chơi mới
        </button>
      </div>

      <p class="hint-line">
        {{ saveInfo.hasSave ? 'Chọn "Chơi mới" sẽ đặt lại tiến trình đã lưu.' : 'Chưa có dữ liệu lưu hợp lệ trên trình duyệt này.' }}
      </p>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  saveInfo: {
    type: Object,
    required: true,
  },
  moodPresets: {
    type: Object,
    required: true,
  },
});

defineEmits(['new-game', 'continue-game']);

const savedChapterLabel = computed(() => {
  const key = props.saveInfo.currentChapter;
  return props.moodPresets[key]?.label || 'Tiến trình đã lưu';
});

const formattedSavedAt = computed(() => {
  if (!props.saveInfo.savedAt) {
    return '';
  }
  const date = new Date(props.saveInfo.savedAt);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
  });
});
</script>

<style scoped>
.start-screen {
  position: absolute;
  inset: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: linear-gradient(
    180deg,
    rgba(10, 16, 26, 0.38) 0%,
    rgba(10, 16, 26, 0.62) 100%
  );
}

.start-card {
  width: min(440px, 92vw);
  padding: 32px 30px 26px;
  border-radius: 18px;
  text-align: center;
  background: rgba(14, 21, 32, 0.84);
  -webkit-backdrop-filter: blur(10px);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 248, 232, 0.16);
  box-shadow: 0 24px 56px rgba(5, 9, 16, 0.58);
}

.eyebrow {
  display: inline-block;
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #7ee0c6;
  background: rgba(126, 224, 198, 0.12);
  padding: 4px 12px;
  border-radius: 999px;
  margin-bottom: 12px;
}

.game-title {
  margin: 0;
  font-size: 24px;
  line-height: 1.25;
  letter-spacing: 0.02em;
  color: #faf6ee;
}

.game-subtitle {
  margin: 10px 0 20px;
  font-size: 13.5px;
  line-height: 1.5;
  color: #c2cedd;
}

.save-meta {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 18px;
  padding: 9px 12px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(126, 224, 198, 0.25);
  text-align: left;
}

.save-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #5ee0a8;
  flex-shrink: 0;
}

.save-meta strong {
  display: block;
  font-size: 12.5px;
  color: #f3f6fa;
}

.save-meta small {
  display: block;
  font-size: 11px;
  color: #aebdce;
}

.button-group {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.btn-continue,
.btn-new-game {
  width: 100%;
  border-radius: 11px;
  padding: 11px 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: 1px solid transparent;
  transition: background-color 0.15s ease, border-color 0.15s ease, transform 0.1s ease;
}

.btn-continue {
  background: linear-gradient(135deg, #3da58a, #2c7e6c);
  border-color: rgba(145, 238, 214, 0.45);
  color: #ffffff;
}

.btn-continue:hover:not(:disabled) {
  background: linear-gradient(135deg, #47b89a, #338f7b);
  transform: translateY(-1px);
}

.btn-continue:disabled {
  background: rgba(255, 255, 255, 0.06);
  border-color: rgba(255, 255, 255, 0.1);
  color: #7c899a;
  cursor: not-allowed;
}

.btn-new-game {
  background: rgba(255, 248, 232, 0.08);
  border-color: rgba(231, 185, 107, 0.42);
  color: #f6e7c8;
}

.btn-new-game:hover {
  background: rgba(231, 185, 107, 0.18);
  transform: translateY(-1px);
}

.hint-line {
  margin: 14px 0 0;
  font-size: 11.5px;
  color: #93a3b7;
}
</style>
