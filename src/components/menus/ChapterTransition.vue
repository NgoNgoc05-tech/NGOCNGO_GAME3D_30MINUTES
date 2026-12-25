<template>
  <transition name="chapter-fade">
    <section
      v-if="transition"
      class="chapter-transition"
      :class="transition.mode"
      aria-live="polite"
      @click="handleBackdropClick"
    >
      <div class="transition-card" @click.stop>
        <span class="transition-badge">
          {{ badgeText }}
        </span>
        <h2 class="transition-title">{{ transition.chapter.title }}</h2>
        <p class="transition-subtitle">
          {{ isCompleteLike ? transition.summary : transition.chapter.locationName }}
        </p>

        <p v-if="transition.mode === 'ending_ready'" class="transition-note">
          Điểm nối hệ thống kết thúc đã sẵn sàng (chưa triển khai màn Ending). Bạn có thể tiếp tục dạo quanh sân trường hoặc bắt đầu lượt mới.
        </p>
        <p v-else-if="transition.mode === 'complete' && !transition.nextChapterId" class="transition-note">
          Các chương tiếp theo đang được phát triển. Bạn có thể tiếp tục dạo quanh sân trường hoặc bắt đầu lượt mới.
        </p>

        <button
          v-if="isCompleteLike"
          type="button"
          class="transition-btn"
          @click="handleActionClick"
        >
          {{ transition.nextChapterId ? 'Sang chương tiếp theo' : 'Tiếp tục khám phá' }}
        </button>
      </div>
    </section>
  </transition>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  transition: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['dismiss', 'next-chapter']);

const isCompleteLike = computed(() => {
  return props.transition?.mode === 'complete' || props.transition?.mode === 'ending_ready';
});

const badgeText = computed(() => {
  if (props.transition?.mode === 'ending_ready') {
    return 'Hoàn thành hành trình';
  }
  if (props.transition?.mode === 'complete') {
    return 'Hoàn thành chương';
  }
  return `Chương ${props.transition?.chapter?.number ?? ''}`;
});

function handleBackdropClick() {
  if (props.transition?.mode === 'intro') {
    emit('dismiss');
  }
}

function handleActionClick() {
  if (props.transition?.nextChapterId) {
    emit('next-chapter');
  } else {
    emit('dismiss');
  }
}
</script>

<style scoped>
.chapter-transition {
  position: absolute;
  inset: 0;
  z-index: 28;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 24px;
  background: rgba(9, 13, 21, 0.72);
  -webkit-backdrop-filter: blur(6px);
  backdrop-filter: blur(6px);
}

.chapter-transition.intro {
  cursor: pointer;
  background: rgba(9, 13, 21, 0.8);
}

.transition-card {
  width: min(460px, 92vw);
  text-align: center;
  padding: 28px 26px;
  border-radius: 16px;
  background: rgba(15, 22, 33, 0.88);
  border: 1px solid rgba(255, 248, 232, 0.16);
  box-shadow: 0 22px 54px rgba(0, 0, 0, 0.55);
}

.transition-badge {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: #e7b96b;
  background: rgba(231, 185, 107, 0.14);
  padding: 4px 12px;
  border-radius: 999px;
  margin-bottom: 10px;
}

.transition-title {
  margin: 0;
  font-size: 26px;
  color: #faf6ee;
}

.transition-subtitle {
  margin: 10px 0 0;
  font-size: 13.5px;
  line-height: 1.5;
  color: #c5d1e0;
}

.transition-note {
  margin: 12px 0 0;
  font-size: 12px;
  color: #9bb0c4;
}

.transition-btn {
  margin-top: 18px;
  border: 1px solid rgba(145, 238, 214, 0.45);
  background: linear-gradient(135deg, #3da58a, #2c7e6c);
  color: #ffffff;
  border-radius: 10px;
  padding: 9px 20px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.transition-btn:hover {
  background: linear-gradient(135deg, #47b89a, #338f7b);
}

.chapter-fade-enter-active,
.chapter-fade-leave-active {
  transition: opacity 0.35s ease;
}

.chapter-fade-enter-from,
.chapter-fade-leave-to {
  opacity: 0;
}
</style>
