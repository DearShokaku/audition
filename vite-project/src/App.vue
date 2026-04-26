<script setup>
import { ref, computed, watch, onMounted } from 'vue';
import QuestionBank from './components/QuestionBank.vue';
import CountdownTimer from './components/CountdownTimer.vue';
import AudioRecorder from './components/AudioRecorder.vue';
import QuestionManager from './components/QuestionManager.vue';

const questionBankRef = ref(null);
const countdownTimerRef = ref(null);
const audioRecorderRef = ref(null);

const activeTab = ref('practice');
const currentQuestion = ref(null);
const customQuestions = ref({ categories: [] });

const hasQuestion = computed(() => currentQuestion.value !== null);

onMounted(() => {
  const saved = localStorage.getItem('customQuestions');
  if (saved) {
    try {
      customQuestions.value = JSON.parse(saved);
    } catch (e) {
      console.error('加载自定义题目失败:', e);
    }
  }
});

watch(customQuestions.value, (newVal) => {
  localStorage.setItem('customQuestions', JSON.stringify(newVal));
}, { deep: true });

function handleQuestionSelected(question) {
  currentQuestion.value = question;
  if (countdownTimerRef.value) {
    countdownTimerRef.value.setPresetTime(question.estimatedTime || 300);
  }
}

function drawRandomQuestion() {
  if (!questionBankRef.value) return;
  
  const availableQuestions = questionBankRef.value.availableQuestions;
  if (!availableQuestions || availableQuestions.length === 0) {
    alert('请先选择至少一个题库分类');
    return;
  }

  const randomIndex = Math.floor(Math.random() * availableQuestions.length);
  const question = availableQuestions[randomIndex];
  handleQuestionSelected(question);
}

function clearCurrentQuestion() {
  currentQuestion.value = null;
  if (countdownTimerRef.value) {
    countdownTimerRef.value.resetTimer();
  }
}

function handleTimerFinished() {
  if (audioRecorderRef.value && audioRecorderRef.value.isRecording) {
    audioRecorderRef.value.stopRecording();
  }
}

function updateCustomQuestions(newQuestions) {
  customQuestions.value = newQuestions;
}

function getDifficultyClass(difficulty) {
  switch (difficulty) {
    case '基础': return 'difficulty-basic';
    case '进阶': return 'difficulty-advanced';
    case '困难': return 'difficulty-hard';
    default: return 'difficulty-basic';
  }
}

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}
</script>

<template>
  <div class="app">
    <header class="app-header">
      <h1 class="app-title">🎓 研究生面试模拟计时器</h1>
      <p class="app-subtitle">助力你的计算机专业研究生面试准备</p>
    </header>

    <nav class="app-nav">
      <button
        :class="['nav-btn', { active: activeTab === 'practice' }]"
        @click="activeTab = 'practice'"
      >
        🎯 模拟面试
      </button>
      <button
        :class="['nav-btn', { active: activeTab === 'manage' }]"
        @click="activeTab = 'manage'"
      >
        📚 题库管理
      </button>
    </nav>

    <main class="app-main">
      <div v-show="activeTab === 'practice'" class="practice-section">
        <div class="practice-layout">
          <div class="left-panel">
            <QuestionBank
              ref="questionBankRef"
              :customQuestions="customQuestions"
              @question-selected="handleQuestionSelected"
            />
          </div>

          <div class="right-panel">
            <div class="current-question" v-if="hasQuestion">
              <div class="question-header">
                <h2>📋 当前题目</h2>
                <button class="clear-btn" @click="clearCurrentQuestion">
                  ✕ 清除
                </button>
              </div>
              
              <div class="question-content">
                <div class="question-meta">
                  <span class="difficulty" :class="getDifficultyClass(currentQuestion.difficulty)">
                    {{ currentQuestion.difficulty }}
                  </span>
                  <span class="time">⏱ 预计 {{ formatTime(currentQuestion.estimatedTime) }}</span>
                </div>
                <h3 class="question-title">{{ currentQuestion.title }}</h3>
                <p class="question-description" v-if="currentQuestion.description">
                  💡 {{ currentQuestion.description }}
                </p>
              </div>
            </div>

            <div class="no-question" v-else>
              <div class="no-question-icon">🎯</div>
              <p>请从左侧选择题目或随机抽题</p>
              <button class="random-btn" @click="drawRandomQuestion">
                🎲 随机抽题
              </button>
            </div>

            <CountdownTimer
              ref="countdownTimerRef"
              :initialTime="currentQuestion?.estimatedTime || 300"
              @timer-finished="handleTimerFinished"
            />

            <AudioRecorder ref="audioRecorderRef" />
          </div>
        </div>
      </div>

      <div v-show="activeTab === 'manage'" class="manage-section">
        <QuestionManager
          :customQuestions="customQuestions"
          @update:customQuestions="updateCustomQuestions"
        />
      </div>
    </main>

    <footer class="app-footer">
      <p>💡 提示：选择题库分类 → 抽题 → 开始计时 → 录音回答 → 回放复盘</p>
    </footer>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.app {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.app-header {
  text-align: center;
  color: white;
  margin-bottom: 24px;
}

.app-title {
  font-size: 2rem;
  margin-bottom: 8px;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.2);
}

.app-subtitle {
  font-size: 1rem;
  opacity: 0.9;
}

.app-nav {
  display: flex;
  justify-content: center;
  gap: 12px;
  margin-bottom: 24px;
}

.nav-btn {
  padding: 12px 32px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  color: white;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.nav-btn:hover {
  background: rgba(255, 255, 255, 0.2);
  border-color: rgba(255, 255, 255, 0.5);
}

.nav-btn.active {
  background: white;
  color: #667eea;
  border-color: white;
}

.app-main {
  max-width: 1600px;
  margin: 0 auto;
}

.practice-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.left-panel,
.right-panel {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.current-question {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e0e0e0;
}

.question-header h2 {
  font-size: 1.25rem;
  color: #1a1a2e;
  margin: 0;
}

.clear-btn {
  padding: 8px 16px;
  border: none;
  border-radius: 6px;
  background: #fee2e2;
  color: #dc2626;
  font-size: 0.9rem;
  cursor: pointer;
}

.clear-btn:hover {
  background: #fecaca;
}

.question-content {
  padding: 8px 0;
}

.question-meta {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}

.difficulty {
  padding: 6px 16px;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
}

.difficulty-basic {
  background: #d1fae5;
  color: #059669;
}

.difficulty-advanced {
  background: #fef3c7;
  color: #d97706;
}

.difficulty-hard {
  background: #fee2e2;
  color: #dc2626;
}

.time {
  padding: 6px 16px;
  background: #e0e7ff;
  color: #4f46e5;
  border-radius: 20px;
  font-size: 0.9rem;
  font-weight: 500;
}

.question-title {
  font-size: 1.2rem;
  color: #1a1a2e;
  line-height: 1.6;
  margin-bottom: 12px;
}

.question-description {
  font-size: 1rem;
  color: #666;
  line-height: 1.6;
  background: #f8f9fa;
  padding: 12px 16px;
  border-radius: 8px;
}

.no-question {
  background: white;
  border-radius: 12px;
  padding: 60px 24px;
  text-align: center;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.no-question-icon {
  font-size: 4rem;
  margin-bottom: 16px;
}

.no-question p {
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 20px;
}

.random-btn {
  padding: 14px 36px;
  border: none;
  border-radius: 10px;
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.random-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 16px rgba(245, 87, 108, 0.4);
}

.manage-section {
  max-width: 1000px;
  margin: 0 auto;
}

.app-footer {
  text-align: center;
  margin-top: 32px;
  color: rgba(255, 255, 255, 0.8);
  font-size: 0.9rem;
}

@media (max-width: 1200px) {
  .practice-layout {
    grid-template-columns: 1fr;
  }
  
  .app-title {
    font-size: 1.5rem;
  }
}
</style>
