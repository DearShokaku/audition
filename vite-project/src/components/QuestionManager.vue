<template>
  <div class="question-manager">
    <h2 class="section-title">自定义题库</h2>
    
    <div class="tabs">
      <button
        :class="['tab-btn', { active: activeTab === 'add' }]"
        @click="activeTab = 'add'"
      >
        ➕ 添加题目
      </button>
      <button
        :class="['tab-btn', { active: activeTab === 'import' }]"
        @click="activeTab = 'import'"
      >
        📥 导入/导出
      </button>
      <button
        :class="['tab-btn', { active: activeTab === 'list' }]"
        @click="activeTab = 'list'"
      >
        📋 我的题库 ({{ customQuestionsCount }})
      </button>
    </div>

    <div class="tab-content">
      <div v-show="activeTab === 'add'" class="add-form">
        <form @submit.prevent="addQuestion">
          <div class="form-group">
            <label for="category">题库分类</label>
            <select
              id="category"
              v-model="newQuestion.categoryId"
              required
            >
              <option value="">选择或输入新分类</option>
              <option v-for="cat in existingCategories" :key="cat.id" :value="cat.id">
                {{ cat.name }}
              </option>
            </select>
            <input
              type="text"
              v-model="newCategoryName"
              placeholder="或输入新分类名称..."
              class="new-category-input"
            />
          </div>

          <div class="form-group">
            <label for="title">题目标题 *</label>
            <textarea
              id="title"
              v-model="newQuestion.title"
              rows="2"
              placeholder="输入题目内容..."
              required
            ></textarea>
          </div>

          <div class="form-group">
            <label for="description">题目描述（可选）</label>
            <textarea
              id="description"
              v-model="newQuestion.description"
              rows="2"
              placeholder="输入提示或补充说明..."
            ></textarea>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label for="difficulty">难度</label>
              <select
                id="difficulty"
                v-model="newQuestion.difficulty"
              >
                <option value="基础">基础</option>
                <option value="进阶">进阶</option>
                <option value="困难">困难</option>
              </select>
            </div>

            <div class="form-group">
              <label for="estimatedTime">预计时长（秒）</label>
              <input
                type="number"
                id="estimatedTime"
                v-model.number="newQuestion.estimatedTime"
                min="30"
                step="30"
              />
              <div class="preset-times">
                <button type="button" @click="newQuestion.estimatedTime = 180">3分</button>
                <button type="button" @click="newQuestion.estimatedTime = 300">5分</button>
                <button type="button" @click="newQuestion.estimatedTime = 420">7分</button>
                <button type="button" @click="newQuestion.estimatedTime = 600">10分</button>
              </div>
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="submit-btn">
              ✅ 添加题目
            </button>
            <button type="button" class="reset-btn" @click="resetForm">
              🔄 重置
            </button>
          </div>
        </form>
      </div>

      <div v-show="activeTab === 'import'" class="import-export">
        <div class="section">
          <h3>导入JSON题库</h3>
          <p class="description">
            导入JSON格式的题库文件。格式要求：
            <code>{ categories: [{ id, name, questions: [{ id, title, description, difficulty, estimatedTime }] }] }</code>
          </p>
          <div class="action-buttons">
            <button class="import-btn" @click="importJson">
              📥 选择JSON文件
            </button>
            <input
              type="file"
              ref="fileInput"
              accept=".json"
              @change="handleFileSelect"
              style="display: none"
            />
          </div>
          <div class="format-example">
            <h4>JSON格式示例：</h4>
            <pre><code>{
  "categories": [
    {
      "id": "custom-category",
      "name": "我的分类",
      "questions": [
        {
          "id": "q1",
          "title": "题目标题",
          "description": "题目描述",
          "difficulty": "基础",
          "estimatedTime": 300
        }
      ]
    }
  ]
}</code></pre>
          </div>
        </div>

        <div class="section">
          <h3>导出当前自定义题库</h3>
          <p class="description">将您添加的所有自定义题目导出为JSON文件。</p>
          <button class="export-btn" @click="exportJson" :disabled="customQuestionsCount === 0">
            📤 导出JSON文件
          </button>
        </div>
      </div>

      <div v-show="activeTab === 'list'" class="question-list">
        <div v-if="customQuestionsCount === 0" class="empty-state">
          <div class="empty-icon">📭</div>
          <p>还没有添加自定义题目</p>
          <button class="add-hint-btn" @click="activeTab = 'add'">
            去添加第一个题目 →
          </button>
        </div>
        
        <div v-else>
          <div class="list-header">
            <span>共 {{ customQuestionsCount }} 道题目</span>
            <button class="clear-all-btn" @click="confirmClearAll">
              🗑 清空所有
            </button>
          </div>
          
          <div v-for="category in customQuestions.categories" :key="category.id" class="category-section">
            <h4 class="category-name">
              {{ category.name }}
              <span class="count">({{ category.questions.length }}题)</span>
            </h4>
            <div class="questions">
              <div
                v-for="question in category.questions"
                :key="question.id"
                class="question-item"
              >
                <div class="question-header">
                  <span class="difficulty" :class="getDifficultyClass(question.difficulty)">
                    {{ question.difficulty }}
                  </span>
                  <span class="time">⏱ {{ formatTime(question.estimatedTime) }}</span>
                </div>
                <p class="question-title">{{ question.title }}</p>
                <p class="question-desc" v-if="question.description">{{ question.description }}</p>
                <div class="question-actions">
                  <button class="delete-btn" @click="deleteQuestion(category.id, question.id)">
                    删除
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { presetQuestions } from '../data/presetQuestions.js';

const props = defineProps({
  customQuestions: {
    type: Object,
    default: () => ({ categories: [] })
  }
});

const emit = defineEmits(['update:customQuestions', 'questions-updated']);

const activeTab = ref('add');
const fileInput = ref(null);

const newQuestion = ref({
  categoryId: '',
  title: '',
  description: '',
  difficulty: '基础',
  estimatedTime: 300
});

const newCategoryName = ref('');

const existingCategories = computed(() => {
  const presetCats = presetQuestions.categories.map(c => ({ id: c.id, name: c.name + ' (预设)' }));
  const customCats = props.customQuestions.categories.map(c => ({ id: c.id, name: c.name }));
  return [...presetCats, ...customCats];
});

const customQuestionsCount = computed(() => {
  return props.customQuestions.categories.reduce((total, cat) => {
    return total + (cat.questions?.length || 0);
  }, 0);
});

function generateId() {
  return 'custom-' + Date.now() + '-' + Math.random().toString(36).substr(2, 9);
}

function resetForm() {
  newQuestion.value = {
    categoryId: '',
    title: '',
    description: '',
    difficulty: '基础',
    estimatedTime: 300
  };
  newCategoryName.value = '';
}

function addQuestion() {
  if (!newQuestion.value.title.trim()) {
    alert('请输入题目标题');
    return;
  }

  let categoryId = newQuestion.value.categoryId;
  let categoryName = '';

  if (newCategoryName.value.trim()) {
    categoryId = 'custom-' + generateId();
    categoryName = newCategoryName.value.trim();
  } else if (categoryId) {
    const existingCat = existingCategories.value.find(c => c.id === categoryId);
    categoryName = existingCat ? existingCat.name.replace(' (预设)', '') : '';
    
    if (categoryId.startsWith('custom-')) {
    } else {
      categoryId = 'custom-' + categoryId;
    }
  } else {
    alert('请选择或输入分类名称');
    return;
  }

  const question = {
    id: generateId(),
    title: newQuestion.value.title.trim(),
    description: newQuestion.value.description.trim(),
    difficulty: newQuestion.value.difficulty,
    estimatedTime: newQuestion.value.estimatedTime
  };

  const updatedQuestions = JSON.parse(JSON.stringify(props.customQuestions));
  
  let category = updatedQuestions.categories.find(c => c.id === categoryId);
  if (!category) {
    category = {
      id: categoryId,
      name: categoryName,
      questions: []
    };
    updatedQuestions.categories.push(category);
  }
  
  category.questions.push(question);

  emit('update:customQuestions', updatedQuestions);
  emit('questions-updated');
  resetForm();
  alert('题目添加成功！');
}

function deleteQuestion(categoryId, questionId) {
  if (!confirm('确定要删除这道题目吗？')) return;

  const updatedQuestions = JSON.parse(JSON.stringify(props.customQuestions));
  const category = updatedQuestions.categories.find(c => c.id === categoryId);
  
  if (category) {
    category.questions = category.questions.filter(q => q.id !== questionId);
    if (category.questions.length === 0) {
      updatedQuestions.categories = updatedQuestions.categories.filter(c => c.id !== categoryId);
    }
  }

  emit('update:customQuestions', updatedQuestions);
  emit('questions-updated');
}

function confirmClearAll() {
  if (confirm('确定要清空所有自定义题目吗？此操作不可恢复。')) {
    emit('update:customQuestions', { categories: [] });
    emit('questions-updated');
  }
}

function importJson() {
  if (fileInput.value) {
    fileInput.value.click();
  }
}

function handleFileSelect(event) {
  const file = event.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    try {
      const data = JSON.parse(e.target.result);
      if (!data.categories || !Array.isArray(data.categories)) {
        throw new Error('无效的JSON格式：缺少categories数组');
      }

      const updatedQuestions = JSON.parse(JSON.stringify(props.customQuestions));
      
      for (const category of data.categories) {
        if (!category.id || !category.name || !category.questions) continue;

        let existingCat = updatedQuestions.categories.find(c => c.id === category.id);
        if (!existingCat) {
          existingCat = {
            id: category.id,
            name: category.name,
            questions: []
          };
          updatedQuestions.categories.push(existingCat);
        }

        for (const question of category.questions) {
          if (!question.id) {
            question.id = generateId();
          }
          existingCat.questions.push(question);
        }
      }

      emit('update:customQuestions', updatedQuestions);
      emit('questions-updated');
      alert('导入成功！');
    } catch (error) {
      alert('导入失败：' + error.message);
    }
  };
  reader.readAsText(file);
  event.target.value = '';
}

function exportJson() {
  const dataStr = JSON.stringify(props.customQuestions, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const a = document.createElement('a');
  a.href = url;
  a.download = `自定义题库_${new Date().toISOString().slice(0, 10)}.json`;
  a.click();
  
  URL.revokeObjectURL(url);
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

<style scoped>
.question-manager {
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

.tabs {
  display: flex;
  gap: 8px;
  margin-bottom: 24px;
}

.tab-btn {
  padding: 10px 20px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  font-size: 0.95rem;
  transition: all 0.2s ease;
}

.tab-btn:hover {
  border-color: #6366f1;
  background: #f0f4ff;
}

.tab-btn.active {
  border-color: #6366f1;
  background: #6366f1;
  color: white;
}

.tab-content {
  min-height: 400px;
}

.add-form {
  max-width: 700px;
}

.form-group {
  margin-bottom: 20px;
}

.form-group label {
  display: block;
  font-weight: 500;
  color: #333;
  margin-bottom: 8px;
}

.form-group select,
.form-group input[type="text"],
.form-group input[type="number"],
.form-group textarea {
  width: 100%;
  padding: 12px;
  border: 2px solid #e0e0e0;
  border-radius: 8px;
  font-size: 1rem;
  box-sizing: border-box;
  transition: border-color 0.2s ease;
}

.form-group select:focus,
.form-group input:focus,
.form-group textarea:focus {
  outline: none;
  border-color: #6366f1;
}

.form-group textarea {
  resize: vertical;
  min-height: 80px;
}

.new-category-input {
  margin-top: 10px !important;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
}

.preset-times {
  display: flex;
  gap: 8px;
  margin-top: 8px;
}

.preset-times button {
  padding: 6px 12px;
  border: 1px solid #e0e0e0;
  border-radius: 4px;
  background: white;
  cursor: pointer;
  font-size: 0.85rem;
}

.preset-times button:hover {
  background: #f0f4ff;
  border-color: #6366f1;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 30px;
}

.submit-btn,
.reset-btn,
.import-btn,
.export-btn,
.add-hint-btn,
.clear-all-btn {
  padding: 14px 32px;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.submit-btn {
  background: linear-gradient(135deg, #11998e 0%, #38ef7d 100%);
  color: white;
}

.submit-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(17, 153, 142, 0.4);
}

.reset-btn {
  background: #f3f4f6;
  color: #333;
}

.reset-btn:hover {
  background: #e5e7eb;
}

.import-export {
  max-width: 700px;
}

.section {
  margin-bottom: 30px;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 10px;
}

.section h3 {
  font-size: 1.1rem;
  margin-bottom: 12px;
  color: #1a1a2e;
}

.description {
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 16px;
  line-height: 1.5;
}

.description code {
  background: #e5e7eb;
  padding: 2px 6px;
  border-radius: 4px;
  font-family: monospace;
}

.action-buttons {
  margin-bottom: 16px;
}

.import-btn {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
}

.import-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.export-btn {
  background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
  color: white;
}

.export-btn:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(139, 92, 246, 0.4);
}

.export-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.format-example {
  background: #1a1a2e;
  border-radius: 8px;
  padding: 16px;
  overflow-x: auto;
}

.format-example h4 {
  color: #9ca3af;
  font-size: 0.85rem;
  margin-bottom: 10px;
}

.format-example pre {
  margin: 0;
}

.format-example code {
  color: #a5b4fc;
  font-family: 'Courier New', monospace;
  font-size: 0.85rem;
  line-height: 1.6;
}

.question-list {
  max-width: 100%;
}

.empty-state {
  text-align: center;
  padding: 60px 20px;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 16px;
}

.empty-state p {
  font-size: 1.1rem;
  color: #666;
  margin-bottom: 20px;
}

.add-hint-btn {
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  color: white;
}

.add-hint-btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(99, 102, 241, 0.4);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.list-header span {
  font-weight: 500;
  color: #333;
}

.clear-all-btn {
  padding: 8px 16px;
  font-size: 0.9rem;
  background: #fee2e2;
  color: #dc2626;
}

.clear-all-btn:hover {
  background: #fecaca;
}

.category-section {
  margin-bottom: 24px;
}

.category-name {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid #e0e0e0;
}

.category-name .count {
  font-weight: normal;
  font-size: 0.9rem;
  color: #666;
}

.questions {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 16px;
}

.question-item {
  padding: 16px;
  border: 2px solid #e0e0e0;
  border-radius: 10px;
  background: white;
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
  margin-bottom: 12px;
}

.question-actions {
  display: flex;
  justify-content: flex-end;
}

.delete-btn {
  padding: 6px 16px;
  border: none;
  border-radius: 6px;
  background: #fee2e2;
  color: #dc2626;
  font-size: 0.85rem;
  cursor: pointer;
}

.delete-btn:hover {
  background: #fecaca;
}
</style>
