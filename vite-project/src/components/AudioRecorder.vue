<template>
  <div class="audio-recorder">
    <h2 class="section-title">录音与回放</h2>
    
    <div class="recording-status" :class="statusClass">
      <div class="status-icon">{{ statusIcon }}</div>
      <div class="status-info">
        <div class="status-text">{{ statusText }}</div>
        <div class="recording-time" v-if="isRecording || isPaused">
          {{ formattedRecordingTime }}
        </div>
        <div class="recording-duration" v-else-if="hasRecording">
          录音时长：{{ formatAudioDuration(audioDuration) }}
        </div>
      </div>
    </div>

    <div class="visualizer-container" v-if="isRecording || isPlaying">
      <canvas ref="visualizerCanvas" class="visualizer"></canvas>
    </div>

    <div class="recording-controls">
      <button
        class="control-btn record"
        @click="startRecording"
        :disabled="isRecording || isPlaying"
        v-if="!isRecording && !isPaused"
      >
        🎤 开始录音
      </button>
      <button
        class="control-btn pause-record"
        @click="pauseRecording"
        :disabled="!isRecording"
        v-if="isRecording"
      >
        ⏸ 暂停
      </button>
      <button
        class="control-btn resume-record"
        @click="resumeRecording"
        :disabled="!isPaused"
        v-if="isPaused"
      >
        ▶ 继续
      </button>
      <button
        class="control-btn stop"
        @click="stopRecording"
        :disabled="!isRecording && !isPaused"
        v-if="isRecording || isPaused"
      >
        ⏹ 结束
      </button>
      <button
        class="control-btn play"
        @click="playRecording"
        :disabled="!hasRecording || isRecording || isPlaying"
        v-if="hasRecording && !isRecording && !isPaused"
      >
        ▶ 回放
      </button>
      <button
        class="control-btn stop-play"
        @click="stopPlaying"
        :disabled="!isPlaying"
        v-if="isPlaying"
      >
        ⏹ 停止
      </button>
      <button
        class="control-btn save"
        @click="saveRecording"
        :disabled="!hasRecording || isRecording || isPlaying"
        v-if="hasRecording && !isRecording && !isPaused"
      >
        💾 保存
      </button>
      <button
        class="control-btn clear"
        @click="clearRecording"
        :disabled="!hasRecording || isRecording || isPlaying"
        v-if="hasRecording && !isRecording && !isPaused"
      >
        🗑 清除
      </button>
    </div>

    <div class="playback-progress" v-if="hasRecording && !isRecording">
      <div class="progress-info">
        <span>{{ formatAudioDuration(playbackTime) }}</span>
        <span>/</span>
        <span>{{ formatAudioDuration(audioDuration) }}</span>
      </div>
      <div class="progress-bar-container">
        <div class="progress-bar" :style="{ width: playbackProgress + '%' }"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted, watch } from 'vue';

const visualizerCanvas = ref(null);

let audioContext = null;
let mediaRecorder = null;
let audioChunks = [];
let audioBlob = null;
let audioBuffer = null;
let sourceNode = null;
let analyser = null;
let animationId = null;
let recordingStartTime = 0;
let recordingElapsedTime = 0;
let playbackStartTime = 0;
let playbackOffset = 0;
let mediaStream = null;
let mediaStreamSource = null;
let isUnmounted = false;
let pendingDecode = null;

const isRecording = ref(false);
const isPaused = ref(false);
const isPlaying = ref(false);
const recordingTime = ref(0);
const playbackTime = ref(0);
const audioDuration = ref(0);
const hasRecording = ref(false);

const statusIcon = computed(() => {
  if (isRecording.value) return '🔴';
  if (isPaused.value) return '⏸';
  if (isPlaying.value) return '▶';
  if (hasRecording.value) return '🎵';
  return '🎤';
});

const statusText = computed(() => {
  if (isRecording.value) return '录音中...';
  if (isPaused.value) return '录音已暂停';
  if (isPlaying.value) return '回放中...';
  if (hasRecording.value) return '已有录音';
  return '准备录音';
});

const statusClass = computed(() => {
  if (isRecording.value) return 'recording';
  if (isPaused.value) return 'paused';
  if (isPlaying.value) return 'playing';
  if (hasRecording.value) return 'has-recording';
  return 'idle';
});

const formattedRecordingTime = computed(() => {
  const hours = Math.floor(recordingTime.value / 3600);
  const mins = Math.floor((recordingTime.value % 3600) / 60);
  const secs = recordingTime.value % 60;
  if (hours > 0) {
    return `${hours}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
});

const playbackProgress = computed(() => {
  if (audioDuration.value <= 0) return 0;
  return (playbackTime.value / audioDuration.value) * 100;
});

function initAudioContext() {
  if (!audioContext) {
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
}

function stopMediaStream() {
  if (mediaStream) {
    mediaStream.getTracks().forEach(track => {
      track.stop();
      mediaStream.removeTrack(track);
    });
    mediaStream = null;
  }
  if (mediaStreamSource) {
    mediaStreamSource.disconnect();
    mediaStreamSource = null;
  }
}

async function startRecording() {
  try {
    initAudioContext();
    audioChunks = [];
    recordingElapsedTime = 0;
    recordingTime.value = 0;

    stopMediaStream();

    mediaStream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: true,
        noiseSuppression: true,
        autoGainControl: true
      }
    });

    mediaRecorder = new MediaRecorder(mediaStream, {
      mimeType: 'audio/webm;codecs=opus'
    });

    mediaRecorder.ondataavailable = (event) => {
      if (event.data.size > 0) {
        audioChunks.push(event.data);
      }
    };

    mediaRecorder.onstop = async () => {
      if (isUnmounted) {
        try {
          if (audioContext && audioContext.state !== 'closed') {
            await audioContext.close();
          }
        } catch (e) {
          // 忽略关闭时的错误
        }
        return;
      }

      audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
      hasRecording.value = true;
      
      try {
        const arrayBuffer = await audioBlob.arrayBuffer();
        pendingDecode = audioContext.decodeAudioData(arrayBuffer);
        audioBuffer = await pendingDecode;
        audioDuration.value = audioBuffer.duration;
      } catch (e) {
        if (!isUnmounted) {
          console.error('解码音频失败:', e);
        }
      } finally {
        pendingDecode = null;
      }
    };

    mediaRecorder.start();
    isRecording.value = true;
    isPaused.value = false;
    recordingStartTime = Date.now();
    startVisualizer(mediaStream);
    startRecordingTimer();
  } catch (error) {
    console.error('无法开始录音:', error);
    alert('无法访问麦克风，请确保已授权麦克风权限。');
  }
}

function pauseRecording() {
  if (mediaRecorder && mediaRecorder.state === 'recording') {
    mediaRecorder.pause();
    isRecording.value = false;
    isPaused.value = true;
    recordingElapsedTime += Date.now() - recordingStartTime;
  }
}

function resumeRecording() {
  if (mediaRecorder && mediaRecorder.state === 'paused') {
    mediaRecorder.resume();
    isRecording.value = true;
    isPaused.value = false;
    recordingStartTime = Date.now();
  }
}

function stopRecording() {
  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
    isRecording.value = false;
    isPaused.value = false;
    stopVisualizer();
    stopRecordingTimer();
  }
  stopMediaStream();
}

let recordingTimerInterval = null;

function startRecordingTimer() {
  recordingTimerInterval = setInterval(() => {
    const currentElapsed = recordingElapsedTime + (Date.now() - recordingStartTime);
    recordingTime.value = Math.floor(currentElapsed / 1000);
  }, 1000);
}

function stopRecordingTimer() {
  if (recordingTimerInterval) {
    clearInterval(recordingTimerInterval);
    recordingTimerInterval = null;
  }
}

let playbackTimerInterval = null;

async function playRecording() {
  if (!audioBuffer || !audioContext) return;

  initAudioContext();

  if (sourceNode) {
    sourceNode.stop();
  }

  sourceNode = audioContext.createBufferSource();
  sourceNode.buffer = audioBuffer;

  analyser = audioContext.createAnalyser();
  analyser.fftSize = 256;
  sourceNode.connect(analyser);
  analyser.connect(audioContext.destination);

  sourceNode.onended = () => {
    isPlaying.value = false;
    stopVisualizer();
    stopPlaybackTimer();
    playbackTime.value = audioDuration.value;
    playbackOffset = 0;
  };

  playbackOffset = playbackTime.value >= audioDuration.value ? 0 : playbackTime.value;
  sourceNode.start(0, playbackOffset);
  playbackStartTime = audioContext.currentTime;
  
  isPlaying.value = true;
  startVisualizerForPlayback();
  startPlaybackTimer();
}

function stopPlaying() {
  if (sourceNode) {
    sourceNode.stop();
    sourceNode = null;
  }
  isPlaying.value = false;
  stopVisualizer();
  stopPlaybackTimer();
}

function startPlaybackTimer() {
  playbackTimerInterval = setInterval(() => {
    const elapsed = audioContext.currentTime - playbackStartTime;
    playbackTime.value = Math.min(playbackOffset + elapsed, audioDuration.value);
  }, 100);
}

function stopPlaybackTimer() {
  if (playbackTimerInterval) {
    clearInterval(playbackTimerInterval);
    playbackTimerInterval = null;
  }
}

function startVisualizer(stream) {
  if (!visualizerCanvas.value) return;

  const canvas = visualizerCanvas.value;
  const ctx = canvas.getContext('2d');

  if (!analyser) {
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 256;
  }

  if (mediaStreamSource) {
    mediaStreamSource.disconnect();
  }

  mediaStreamSource = audioContext.createMediaStreamSource(stream);
  mediaStreamSource.connect(analyser);

  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);

  function draw() {
    animationId = requestAnimationFrame(draw);

    analyser.getByteFrequencyData(dataArray);

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const barWidth = (canvas.width / bufferLength) * 2.5;
    let barHeight;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      barHeight = (dataArray[i] / 255) * canvas.height;

      const gradient = ctx.createLinearGradient(0, canvas.height - barHeight, 0, canvas.height);
      gradient.addColorStop(0, '#6366f1');
      gradient.addColorStop(1, '#8b5cf6');

      ctx.fillStyle = gradient;
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

      x += barWidth + 1;
    }
  }

  draw();
}

function startVisualizerForPlayback() {
  if (!visualizerCanvas.value || !analyser) return;

  const canvas = visualizerCanvas.value;
  const ctx = canvas.getContext('2d');
  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);

  function draw() {
    animationId = requestAnimationFrame(draw);

    analyser.getByteFrequencyData(dataArray);

    ctx.fillStyle = '#1a1a2e';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const barWidth = (canvas.width / bufferLength) * 2.5;
    let barHeight;
    let x = 0;

    for (let i = 0; i < bufferLength; i++) {
      barHeight = (dataArray[i] / 255) * canvas.height;

      const gradient = ctx.createLinearGradient(0, canvas.height - barHeight, 0, canvas.height);
      gradient.addColorStop(0, '#10b981');
      gradient.addColorStop(1, '#34d399');

      ctx.fillStyle = gradient;
      ctx.fillRect(x, canvas.height - barHeight, barWidth, barHeight);

      x += barWidth + 1;
    }
  }

  draw();
}

function stopVisualizer() {
  if (animationId) {
    cancelAnimationFrame(animationId);
    animationId = null;
  }
}

async function saveRecording() {
  if (!audioBlob) return;

  try {
    const arrayBuffer = await audioBlob.arrayBuffer();
    const wavBuffer = await convertToWav(audioBuffer);
    const uint8Array = new Uint8Array(wavBuffer);

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    const filename = `面试录音_${timestamp}.wav`;

    if (window.electronAPI) {
      const result = await window.electronAPI.saveAudio(Array.from(uint8Array), filename);
      if (result.success) {
        alert(`录音已保存到：${result.path}`);
      }
    } else {
      const wavBlob = new Blob([wavBuffer], { type: 'audio/wav' });
      const url = URL.createObjectURL(wavBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    }
  } catch (error) {
    console.error('保存录音失败:', error);
    alert('保存录音失败');
  }
}

function convertToWav(buffer) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const format = 1;
  const bitDepth = 16;

  const bytesPerSample = bitDepth / 8;
  const blockAlign = numChannels * bytesPerSample;

  const dataLength = buffer.length * blockAlign;
  const bufferLength = 44 + dataLength;

  const arrayBuffer = new ArrayBuffer(bufferLength);
  const view = new DataView(arrayBuffer);

  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, format, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeString(view, 36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < buffer.length; i++) {
    for (let channel = 0; channel < numChannels; channel++) {
      const sample = buffer.getChannelData(channel)[i];
      const intSample = Math.max(-1, Math.min(1, sample));
      view.setInt16(offset, intSample < 0 ? intSample * 0x8000 : intSample * 0x7FFF, true);
      offset += 2;
    }
  }

  return arrayBuffer;
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

function clearRecording() {
  audioChunks = [];
  audioBlob = null;
  audioBuffer = null;
  hasRecording.value = false;
  recordingTime.value = 0;
  playbackTime.value = 0;
  audioDuration.value = 0;
  playbackOffset = 0;
}

function formatAudioDuration(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

watch(() => visualizerCanvas.value, (canvas) => {
  if (canvas) {
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;
  }
});

onUnmounted(() => {
  isUnmounted = true;

  stopPlaying();
  stopVisualizer();
  stopRecordingTimer();
  stopPlaybackTimer();
  stopMediaStream();

  if (mediaRecorder && mediaRecorder.state !== 'inactive') {
    mediaRecorder.stop();
    isRecording.value = false;
    isPaused.value = false;
  } else {
    if (audioContext && audioContext.state !== 'closed') {
      audioContext.close().catch(() => {});
    }
  }
});

defineExpose({
  isRecording,
  isPlaying,
  hasRecording,
  startRecording,
  stopRecording,
  clearRecording
});
</script>

<style scoped>
.audio-recorder {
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

.recording-status {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border-radius: 10px;
  margin-bottom: 20px;
  transition: all 0.3s ease;
}

.recording-status.idle {
  background: #f8f9fa;
}

.recording-status.recording {
  background: linear-gradient(135deg, #fee2e2 0%, #fecaca 100%);
  animation: recording-pulse 1.5s ease-in-out infinite;
}

.recording-status.paused {
  background: #fffbeb;
}

.recording-status.playing {
  background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
}

.recording-status.has-recording {
  background: #eff6ff;
}

@keyframes recording-pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.8; }
}

.status-icon {
  font-size: 2.5rem;
}

.status-info {
  flex: 1;
}

.status-text {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 4px;
}

.recording-time {
  font-size: 1.8rem;
  font-weight: 700;
  font-family: 'Courier New', monospace;
  color: #dc2626;
}

.recording-duration {
  font-size: 0.95rem;
  color: #666;
}

.visualizer-container {
  margin-bottom: 20px;
}

.visualizer {
  width: 100%;
  height: 120px;
  background: #1a1a2e;
  border-radius: 8px;
}

.recording-controls {
  display: flex;
  justify-content: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.control-btn {
  padding: 12px 24px;
  border: none;
  border-radius: 8px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.control-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.control-btn.record {
  background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
  color: white;
}

.control-btn.record:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(239, 68, 68, 0.4);
}

.control-btn.pause-record,
.control-btn.resume-record {
  background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
  color: white;
}

.control-btn.stop {
  background: linear-gradient(135deg, #434343 0%, #000000 100%);
  color: white;
}

.control-btn.play,
.control-btn.stop-play {
  background: linear-gradient(135deg, #10b981 0%, #059669 100%);
  color: white;
}

.control-btn.play:hover:not(:disabled),
.control-btn.stop-play:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
}

.control-btn.save {
  background: linear-gradient(135deg, #3b82f6 0%, #2563eb 100%);
  color: white;
}

.control-btn.save:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(59, 130, 246, 0.4);
}

.control-btn.clear {
  background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
  color: white;
}

.control-btn.clear:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(107, 114, 128, 0.4);
}

.playback-progress {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 16px;
}

.progress-info {
  display: flex;
  justify-content: center;
  gap: 8px;
  font-family: 'Courier New', monospace;
  font-size: 0.9rem;
  color: #666;
  margin-bottom: 10px;
}

.progress-bar-container {
  width: 100%;
  height: 8px;
  background: #e0e0e0;
  border-radius: 4px;
  overflow: hidden;
}

.progress-bar {
  height: 100%;
  background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
  border-radius: 4px;
  transition: width 0.1s ease;
}
</style>
