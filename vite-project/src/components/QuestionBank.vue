<template>
  <div class="question-bank">
    <h2 class="section-title">题库管理</h2>
    
    <div class="category-list">
      <h3>选择题库分类：</h3>
      <div class="categories">
        <button
          v-for="category in categories"
          :key="category.id"
          :class="['category-btn', { active: selectedCategories.includes(category.id) }]"
          @click="toggleCategory(category.id)"
        >
          {{ category.name }}
          <span class="count">({{ category.questions.length }})</span>
        </button>
      </div>
    </div>

    <div class="question-list" v-if="selectedCategories.length > 0">
      <h3>可选题目（共 {{ availableQuestions.length }} 题）：</h3>
      <div class="questions">
        <div
          v-for="question in availableQuestions"
          :key="question.id"
          class="question-item"
          :class="{ selected: selectedQuestion?.id === question.id }"
          @click="selectQuestion(question)"
        >
          <div class="question-header">
            <span class="difficulty" :class="getDifficultyClass(question.difficulty)">
              {{ question.difficulty }}
            </span>
            <span class="time">⏱ {{ formatTime(question.estimatedTime) }}</span>
          </div>
          <p class="question-title">{{ question.title }}</p>
          <p class="question-desc" v-if="question.description">{{ question.description }}</p>
        </div>
      </div>
    </div>

    <div class="empty-hint" v-else>
      <p>请先选择至少一个题库分类</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { presetQuestions } from '../data/presetQuestions.js';

const props = defineProps({
  customQuestions: {
    type: Object,
    default: () => ({ categories: [] })
  }
});

const emit = defineEmits(['question-selected']);

const selectedCategories = ref([]);
const selectedQuestion = ref(null);

const allCategories = computed(() => {
  const customCats = props.customQuestions.categories || [];
  return [...presetQuestions.categories, ...customCats];
});

const categories = computed(() => allCategories.value);

const availableQuestions = computed(() => {
  const questions = [];
  for (const category of categories.value) {
    if (selectedCategories.value.includes(category.id)) {
      questions.push(...category.questions);
    }
  }
  return questions;
});

function toggleCategory(categoryId) {
  const index = selectedCategories.value.indexOf(categoryId);
  if (index > -1) {
    selectedCategories.value.splice(index, 1);
  } else {
    selectedCategories.value.push(categoryId);
  }
  selectedQuestion.value = null;
}

function selectQuestion(question) {
  selectedQuestion.value = question;
  emit('question-selected', question);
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

defineExpose({
  availableQuestions,
  selectedCategories
});
</script>

<style scoped>
.question-bank {
  background: white;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

.section-title {
  font-size: 1.5rem;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid #e0e0e0;
}

.category-list h3,
.question-list h3 {
  font-size: 1rem;
  color: #555;
  margin-bottom: 12px;
}

.categories {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.category-btn {
  padding: 10px 20px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.category-btn:hover {
  border-color: #6366f1;
  background: #f0f4ff;
}

.category-btn.active {
  border-color: #6366f1;
  background: #6366f1;
  color: white;
}

.category-btn .count {
  font-size: 0.85rem;
  opacity: 0.8;
  margin-left: 4px;
}

.questions {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
  margin-top: 12px;
}

.question-item {
  padding: 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  cursor: pointer;
  transition: all 0.2s ease;
}

.question-item:hover {
  border-color: #6366f1;
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.15);
}

.question-item.selected {
  border-color: #6366f1;
  background: #f0f4ff;
}

.question-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.difficulty {
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 0.8rem;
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
  font-size: 0.85rem;
  color: #666;
}

.question-title {
  font-size: 0.95rem;
  font-weight: 500;
  color: #1a1a2e;
  margin-bottom: 8px;
  line-height: 1.5;
}

.question-desc {
  font-size: 0.85rem;
  color: #666;
  line-height: 1.5;
}

.empty-hint {
  text-align: center;
  padding: 40px;
  color: #999;
}
</style>
