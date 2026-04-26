<template>
  <div class="countdown-timer">
    <div class="timer-display" :class="{ 'time-warning': isWarning, 'time-danger': isDanger }">
      <div class="time-text">{{ formattedTime }}</div>
      <div class="progress-container">
        <div class="progress-bar" :style="{ width: progressPercent + '%' }"></div>
      </div>
      <div class="timer-status">{{ statusText }}</div>
    </div>

    <div class="timer-controls">
      <div class="time-setting" v-if="!isRunning && !isPaused">
        <label>设置时长：</label>
        <div class="time-inputs">
          <div class="input-group">
            <input
              type="number"
              v-model.number="customMinutes"
              min="0"
              max="99"
              @change="updateCustomTime"
            />
            <span>分</span>
          </div>
          <div class="input-group">
            <input
              type="number"
              v-model.number="customSeconds"
              min="0"
              max="59"
              @change="updateCustomTime"
            />
            <span>秒</span>
          </div>
        </div>
      </div>

      <div class="preset-buttons" v-if="!isRunning && !isPaused">
        <button class="preset-btn" @click="setPresetTime(180)">3分钟</button>
        <button class="preset-btn" @click="setPresetTime(300)">5分钟</button>
        <button class="preset-btn" @click="setPresetTime(420)">7分钟</button>
        <button class="preset-btn" @click="setPresetTime(600)">10分钟</button>
      </div>

      <div class="control-buttons">
        <button
          class="control-btn start"
          v-if="!isRunning && !isPaused"
          @click="startTimer"
          :disabled="remainingTime <= 0"
        >
          ▶ 开始
        </button>
        <button
          class="control-btn pause"
          v-if="isRunning"
          @click="pauseTimer"
        >
          ⏸ 暂停
        </button>
        <button
          class="control-btn resume"
          v-if="isPaused && !isFinished"
          @click="resumeTimer"
        >
          ▶ 继续
        </button>
        <button
          class="control-btn reset"
          v-if="isRunning || isPaused || isFinished"
          @click="resetTimer"
        >
          ⏹ 重置
        </button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch, onUnmounted } from 'vue';

const props = defineProps({
  initialTime: {
    type: Number,
    default: 300
  }
});

const emit = defineEmits(['timer-finished', 'timer-started', 'timer-paused', 'timer-resumed', 'timer-reset']);

const totalTime = ref(props.initialTime);
const remainingTime = ref(props.initialTime);
const isRunning = ref(false);
const isPaused = ref(false);
const isFinished = ref(false);
const customMinutes = ref(5);
const customSeconds = ref(0);

let timerInterval = null;
let targetEndTime = null;
let pausedRemainingMs = null;

const formattedTime = computed(() => {
  const mins = Math.floor(remainingTime.value / 60);
  const secs = remainingTime.value % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
});

const progressPercent = computed(() => {
  if (totalTime.value <= 0) return 0;
  return (remainingTime.value / totalTime.value) * 100;
});

const isWarning = computed(() => {
  const percent = progressPercent.value;
  return percent <= 30 && percent > 10;
});

const isDanger = computed(() => {
  return progressPercent.value <= 10;
});

const statusText = computed(() => {
  if (isFinished.value) return '计时结束';
  if (isPaused.value) return '已暂停';
  if (isRunning.value) return '进行中';
  return '准备开始';
});

function updateCustomTime() {
  customMinutes.value = Math.max(0, Math.min(99, customMinutes.value || 0));
  customSeconds.value = Math.max(0, Math.min(59, customSeconds.value || 0));
  const totalSeconds = customMinutes.value * 60 + customSeconds.value;
  totalTime.value = totalSeconds;
  remainingTime.value = totalSeconds;
}

function setPresetTime(seconds) {
  totalTime.value = seconds;
  remainingTime.value = seconds;
  customMinutes.value = Math.floor(seconds / 60);
  customSeconds.value = seconds % 60;
}

function updateRemainingTime() {
  if (!targetEndTime) return;
  
  const now = Date.now();
  const diff = targetEndTime - now;
  
  if (diff <= 0) {
    remainingTime.value = 0;
    stopTimer();
    isFinished.value = true;
    emit('timer-finished');
  } else {
    remainingTime.value = Math.ceil(diff / 1000);
  }
}

function startTimer() {
  if (remainingTime.value <= 0) return;
  isRunning.value = true;
  isPaused.value = false;
  isFinished.value = false;
  
  targetEndTime = Date.now() + remainingTime.value * 1000;
  
  emit('timer-started');
  
  updateRemainingTime();
  timerInterval = setInterval(updateRemainingTime, 100);
}

function pauseTimer() {
  isRunning.value = false;
  isPaused.value = true;
  clearInterval(timerInterval);
  
  pausedRemainingMs = targetEndTime - Date.now();
  targetEndTime = null;
  
  emit('timer-paused');
}

function resumeTimer() {
  isPaused.value = false;
  isRunning.value = true;
  
  targetEndTime = Date.now() + pausedRemainingMs;
  remainingTime.value = Math.ceil(pausedRemainingMs / 1000);
  pausedRemainingMs = null;
  
  emit('timer-resumed');
  
  updateRemainingTime();
  timerInterval = setInterval(updateRemainingTime, 100);
}

function stopTimer() {
  isRunning.value = false;
  clearInterval(timerInterval);
  targetEndTime = null;
  pausedRemainingMs = null;
}

function resetTimer() {
  stopTimer();
  isPaused.value = false;
  isFinished.value = false;
  remainingTime.value = totalTime.value;
  emit('timer-reset');
}

watch(() => props.initialTime, (newTime) => {
  if (!isRunning.value && !isPaused.value && !isFinished.value) {
    totalTime.value = newTime;
    remainingTime.value = newTime;
    customMinutes.value = Math.floor(newTime / 60);
    customSeconds.value = newTime % 60;
  }
});

onUnmounted(() => {
  clearInterval(timerInterval);
});

defineExpose({
  remainingTime,
  isRunning,
  isPaused,
  isFinished,
  setPresetTime,
  resetTimer
});
</script>

<style scoped>
.countdown-timer {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.timer-display {
  text-align: center;
  padding: 30px 20px;
  border-radius: 10px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  margin-bottom: 24px;
  transition: all 0.3s ease;
}

.timer-display.time-warning {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
}

.timer-display.time-danger {
  background: linear-gradient(135deg, #ff416c 0%, #ff4b2b 100%);
  animation: pulse 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.02); }
}

.time-text {
  font-size: 4rem;
  font-weight: 700;
  font-family: 'Courier New', monospace;
  margin-bottom: 16px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.progress-container {
  width: 100%;
  height: 8px;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 12px;
}

.progress-bar {
  height: 100%;
  background: white;
  border-radius: 4px;
  transition: width 0.5s ease;
}

.timer-status {
  font-size: 1rem;
  opacity: 0.9;
}

.timer-controls {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.time-setting {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.time-setting label {
  font-weight: 500;
  color: #333;
}

.time-inputs {
  display: flex;
  gap: 8px;
}

.input-group {
  display: flex;
  align-items: center;
  gap: 4px;
}

.input-group input {
  width: 60px;
  padding: 8px 12px;
  border: 2px solid #e0e0e0;
  border-radius: 6px;
  font-size: 1rem;
  text-align: center;
}

.input-group input:focus {
  outline: none;
  border-color: #6366f1;
}

.input-group span {
  color: #666;
  font-size: 0.9rem;
}

.preset-buttons {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.preset-btn {
  padding: 10px 20px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.preset-btn:hover {
  border-color: #6366f1;
  background: #f0f4ff;
}

.control-buttons {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
}

.control-btn {
  padding: 14px 32px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.control-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.control-btn.start {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  color: white;
}

.control-btn.start:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(17, 153, 142, 0.4);
}

.control-btn.pause {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

.control-btn.pause:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 87, 108, 0.4);
}

.control-btn.resume {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: white;
}

.control-btn.resume:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(79, 172, 254, 0.4);
}

.control-btn.reset {
  background: linear-gradient(135deg, #434343 0%, #000000 100%);
  color: white;
}

.control-btn.reset:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.4);
}
</style>
