const { ipcRenderer } = require('electron');

const params = new URLSearchParams(window.location.search);
const petId = parseInt(params.get('petId') || '0', 10);

const DEFAULT_CAT_SVG = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#FFB347"/>
      <stop offset="100%" style="stop-color:#FF9933"/>
    </linearGradient>
  </defs>
  <ellipse cx="100" cy="140" rx="55" ry="45" fill="url(#bodyGrad)"/>
  <ellipse cx="100" cy="125" rx="40" ry="35" fill="#FFD699"/>
  <polygon points="55,95 70,60 85,95" fill="#FFB347"/>
  <polygon points="60,90 70,68 80,90" fill="#FFD699"/>
  <polygon points="115,95 130,60 145,95" fill="#FFB347"/>
  <polygon points="120,90 130,68 140,90" fill="#FFD699"/>
  <ellipse cx="100" cy="100" rx="38" ry="32" fill="url(#bodyGrad)"/>
  <ellipse cx="100" cy="105" rx="25" ry="18" fill="#FFD699"/>
  <ellipse cx="85" cy="95" rx="7" ry="8" fill="#4A4340"/>
  <ellipse cx="115" cy="95" rx="7" ry="8" fill="#4A4340"/>
  <ellipse cx="87" cy="93" rx="3" ry="3.5" fill="#fff"/>
  <ellipse cx="117" cy="93" rx="3" ry="3.5" fill="#fff"/>
  <ellipse cx="100" cy="105" rx="4" ry="3" fill="#FF8C8C"/>
  <path d="M 95 108 Q 100 113 105 108" stroke="#4A4340" stroke-width="1.5" fill="none" stroke-linecap="round"/>
  <line x1="65" y1="100" x2="78" y2="102" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <line x1="65" y1="106" x2="78" y2="106" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <line x1="122" y1="102" x2="135" y2="100" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <line x1="122" y1="106" x2="135" y2="106" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <ellipse cx="70" cy="165" rx="14" ry="8" fill="#FFB347"/>
  <ellipse cx="130" cy="165" rx="14" ry="8" fill="#FFB347"/>
  <path d="M 145 135 Q 165 115 160 95" stroke="#FFB347" stroke-width="8" fill="none" stroke-linecap="round"/>
  <ellipse cx="72" cy="165" rx="6" ry="4" fill="#FFD699"/>
  <ellipse cx="132" cy="165" rx="6" ry="4" fill="#FFD699"/>
</svg>`;

const SLEEP_CAT_SVG = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#FFB347"/>
      <stop offset="100%" style="stop-color:#FF9933"/>
    </linearGradient>
  </defs>
  <ellipse cx="100" cy="150" rx="60" ry="35" fill="url(#bodyGrad)"/>
  <ellipse cx="100" cy="145" rx="40" ry="22" fill="#FFD699"/>
  <ellipse cx="100" cy="120" rx="38" ry="28" fill="url(#bodyGrad)"/>
  <ellipse cx="100" cy="125" rx="25" ry="16" fill="#FFD699"/>
  <polygon points="60,100 72,72 84,100" fill="#FFB347"/>
  <polygon points="64,97 72,80 80,97" fill="#FFD699"/>
  <polygon points="116,100 128,72 140,100" fill="#FFB347"/>
  <polygon points="120,97 128,80 136,97" fill="#FFD699"/>
  <path d="M 80 115 Q 85 112 90 115" stroke="#4A4340" stroke-width="2" fill="none" stroke-linecap="round"/>
  <path d="M 110 115 Q 115 112 120 115" stroke="#4A4340" stroke-width="2" fill="none" stroke-linecap="round"/>
  <ellipse cx="100" cy="128" rx="4" ry="3" fill="#FF8C8C"/>
  <ellipse cx="70" cy="170" rx="16" ry="7" fill="#FFB347"/>
  <ellipse cx="130" cy="170" rx="16" ry="7" fill="#FFB347"/>
  <path d="M 140 130 Q 158 115 155 100" stroke="#FFB347" stroke-width="7" fill="none" stroke-linecap="round"/>
</svg>`;

const EAT_CAT_SVG = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#FFB347"/>
      <stop offset="100%" style="stop-color:#FF9933"/>
    </linearGradient>
  </defs>
  <ellipse cx="100" cy="140" rx="55" ry="45" fill="url(#bodyGrad)"/>
  <ellipse cx="100" cy="125" rx="40" ry="35" fill="#FFD699"/>
  <polygon points="55,95 70,60 85,95" fill="#FFB347"/>
  <polygon points="60,90 70,68 80,90" fill="#FFD699"/>
  <polygon points="115,95 130,60 145,95" fill="#FFB347"/>
  <polygon points="120,90 130,68 140,90" fill="#FFD699"/>
  <ellipse cx="100" cy="100" rx="38" ry="32" fill="url(#bodyGrad)"/>
  <ellipse cx="100" cy="105" rx="25" ry="18" fill="#FFD699"/>
  <ellipse cx="85" cy="95" rx="7" ry="8" fill="#4A4340"/>
  <ellipse cx="115" cy="95" rx="7" ry="8" fill="#4A4340"/>
  <ellipse cx="87" cy="93" rx="3" ry="3.5" fill="#fff"/>
  <ellipse cx="117" cy="93" rx="3" ry="3.5" fill="#fff"/>
  <ellipse cx="100" cy="108" rx="6" ry="5" fill="#4A4340"/>
  <ellipse cx="100" cy="106" rx="4" ry="2.5" fill="#FF8C8C"/>
  <line x1="65" y1="100" x2="78" y2="102" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <line x1="65" y1="106" x2="78" y2="106" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <line x1="122" y1="102" x2="135" y2="100" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <line x1="122" y1="106" x2="135" y2="106" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <ellipse cx="70" cy="165" rx="14" ry="8" fill="#FFB347"/>
  <ellipse cx="130" cy="165" rx="14" ry="8" fill="#FFB347"/>
  <path d="M 145 135 Q 165 115 160 95" stroke="#FFB347" stroke-width="8" fill="none" stroke-linecap="round"/>
  <ellipse cx="72" cy="165" rx="6" ry="4" fill="#FFD699"/>
  <ellipse cx="132" cy="165" rx="6" ry="4" fill="#FFD699"/>
</svg>`;

const PLAY_CAT_SVG = `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" style="stop-color:#FFB347"/>
      <stop offset="100%" style="stop-color:#FF9933"/>
    </linearGradient>
  </defs>
  <ellipse cx="100" cy="135" rx="50" ry="42" fill="url(#bodyGrad)"/>
  <ellipse cx="100" cy="120" rx="35" ry="30" fill="#FFD699"/>
  <polygon points="55,88 70,52 85,88" fill="#FFB347"/>
  <polygon points="60,83 70,60 80,83" fill="#FFD699"/>
  <polygon points="115,88 130,52 145,88" fill="#FFB347"/>
  <polygon points="120,83 130,60 140,83" fill="#FFD699"/>
  <ellipse cx="100" cy="92" rx="38" ry="32" fill="url(#bodyGrad)"/>
  <ellipse cx="100" cy="97" rx="25" ry="18" fill="#FFD699"/>
  <ellipse cx="85" cy="87" rx="8" ry="9" fill="#4A4340"/>
  <ellipse cx="115" cy="87" rx="8" ry="9" fill="#4A4340"/>
  <ellipse cx="88" cy="85" rx="3.5" ry="4" fill="#fff"/>
  <ellipse cx="118" cy="85" rx="3.5" ry="4" fill="#fff"/>
  <ellipse cx="100" cy="97" rx="4" ry="3" fill="#FF8C8C"/>
  <path d="M 93 101 Q 100 108 107 101" stroke="#4A4340" stroke-width="2" fill="none" stroke-linecap="round"/>
  <line x1="65" y1="92" x2="78" y2="94" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <line x1="65" y1="98" x2="78" y2="98" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <line x1="122" y1="94" x2="135" y2="92" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <line x1="122" y1="98" x2="135" y2="98" stroke="#4A4340" stroke-width="1" stroke-linecap="round"/>
  <path d="M 55 140 Q 40 120 50 105" stroke="#FFB347" stroke-width="8" fill="none" stroke-linecap="round"/>
  <path d="M 145 135 Q 165 115 160 95" stroke="#FFB347" stroke-width="8" fill="none" stroke-linecap="round"/>
  <ellipse cx="65" cy="165" rx="14" ry="8" fill="#FFB347"/>
  <ellipse cx="135" cy="165" rx="14" ry="8" fill="#FFB347"/>
  <ellipse cx="67" cy="165" rx="6" ry="4" fill="#FFD699"/>
  <ellipse cx="137" cy="165" rx="6" ry="4" fill="#FFD699"/>
</svg>`;

const STATE_SVGS = {
  idle: DEFAULT_CAT_SVG,
  sleep: SLEEP_CAT_SVG,
  eat: EAT_CAT_SVG,
  play: PLAY_CAT_SVG
};

const STATE_MESSAGES = {
  idle: '🐱 闲逛中~',
  sleep: '😴 呼噜噜...',
  eat: '😋 嗷呜嗷呜~',
  play: '🎾 好开心呀!'
};

let currentState = 'idle';
let isUsingCustomImage = false;
let actionTimeout = null;

const pet = document.getElementById('pet');
const catSvg = document.getElementById('catSvg');
const catCustom = document.getElementById('catCustom');
const petStatus = document.getElementById('petStatus');
const petBall = document.getElementById('petBall');
const petFood = document.getElementById('petFood');
const zzz = document.getElementById('zzz');
const actionBar = document.getElementById('actionBar');
const petEffects = document.getElementById('petEffects');

catSvg.innerHTML = DEFAULT_CAT_SVG;

document.addEventListener('dragstart', (e) => {
  e.preventDefault();
  return false;
});

async function loadSavedSkin() {
  const dataUrl = await ipcRenderer.invoke('check-saved-skin', petId);
  if (dataUrl) {
    catCustom.src = dataUrl;
    catCustom.style.display = 'block';
    catSvg.style.display = 'none';
    isUsingCustomImage = true;
  }
}

function setState(state) {
  if (actionTimeout) {
    clearTimeout(actionTimeout);
    actionTimeout = null;
  }

  currentState = state;
  pet.className = `pet ${state}`;
  if (petStatus) petStatus.textContent = STATE_MESSAGES[state];

  petBall.style.display = state === 'play' ? 'block' : 'none';
  petFood.style.display = state === 'eat' ? 'block' : 'none';
  zzz.style.display = state === 'sleep' ? 'flex' : 'none';

  if (!isUsingCustomImage) {
    catSvg.innerHTML = STATE_SVGS[state] || DEFAULT_CAT_SVG;
    catSvg.style.display = 'block';
    catCustom.style.display = 'none';
  }

  if (state === 'eat') {
    actionTimeout = setTimeout(() => setState('idle'), 8000);
  } else if (state === 'play') {
    actionTimeout = setTimeout(() => setState('idle'), 10000);
  }
}

function spawnHeart() {
  const heart = document.createElement('div');
  heart.className = 'heart';
  heart.textContent = '❤️';
  heart.style.left = (40 + Math.random() * 80) + 'px';
  heart.style.top = (20 + Math.random() * 40) + 'px';
  petEffects.appendChild(heart);
  setTimeout(() => heart.remove(), 1000);
}

function showLoading() {
  const loader = document.createElement('div');
  loader.className = 'loading-overlay';
  loader.id = 'loadingOverlay';
  loader.innerHTML = '<div class="loading-spinner"></div><div class="loading-text">🪄 抠图中...</div>';
  document.body.appendChild(loader);
}

function hideLoading() {
  const loader = document.getElementById('loadingOverlay');
  if (loader) loader.remove();
}

document.querySelectorAll('.action-btn').forEach(btn => {
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    const action = btn.dataset.action;

    if (action === 'upload') {
      uploadImage();
      return;
    }

    setState(action);
    spawnHeart();
    hideActionBar();
  });
});

async function uploadImage() {
  const dataUrl = await ipcRenderer.invoke('upload-image');
  if (!dataUrl) return;

  showLoading();
  hideActionBar();

  try {
    const { removeBackground } = require('@imgly/background-removal');
    const response = await fetch(dataUrl);
    const blob = await response.blob();
    const resultBlob = await removeBackground(blob, {
      model: 'medium',
      output: {
        format: 'image/png',
        quality: 0.9
      }
    });
    const resultDataUrl = await blobToDataUrl(resultBlob);

    catCustom.src = resultDataUrl;
    catCustom.style.display = 'block';
    catSvg.style.display = 'none';
    isUsingCustomImage = true;

    ipcRenderer.send('save-skin-data', { petId, dataUrl: resultDataUrl });
    spawnHeart();
  } catch (err) {
    console.error('Background removal failed, using original:', err);
    catCustom.src = dataUrl;
    catCustom.style.display = 'block';
    catSvg.style.display = 'none';
    isUsingCustomImage = true;
    ipcRenderer.send('save-skin-data', { petId, dataUrl });
  } finally {
    hideLoading();
  }
}

function blobToDataUrl(blob) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(blob);
  });
}

let clickTimer = null;

pet.addEventListener('mousedown', (e) => {
  if (e.button !== 0) return;
  if (clickTimer) clearTimeout(clickTimer);
  clickTimer = setTimeout(() => {
    clickTimer = null;
  }, 300);
});

pet.addEventListener('mouseup', (e) => {
  if (e.button !== 0) return;
  if (clickTimer !== null) {
    clearTimeout(clickTimer);
    clickTimer = null;
    spawnHeart();
    toggleActionBar();
  }
});

pet.addEventListener('contextmenu', (e) => {
  e.preventDefault();
  const menuItems = [
    { id: 'play', label: '🎾 玩小球' },
    { id: 'eat', label: '🐟 吃饭' },
    { id: 'sleep', label: '💤 睡觉' },
    { id: 'idle', label: '🐾 闲逛' },
    { id: 'upload', label: '📷 换皮肤' },
    { id: 'reset', label: '🔄 恢复默认' },
    { id: 'sep1', label: '---' },
    { id: 'add', label: '➕ 添加宠物' },
    { id: 'remove', label: '🗑 删除此宠物' }
  ];
  ipcRenderer.send('show-context-menu', menuItems);
});

ipcRenderer.on('context-menu-command', (event, command) => {
  if (command === 'upload') {
    uploadImage();
  } else if (command === 'reset') {
    isUsingCustomImage = false;
    catCustom.style.display = 'none';
    catSvg.style.display = 'block';
    catSvg.innerHTML = STATE_SVGS[currentState];
    setState('idle');
    ipcRenderer.send('delete-skin', petId);
  } else if (command === 'add') {
    ipcRenderer.send('add-pet');
  } else if (command === 'remove') {
    ipcRenderer.send('remove-pet', petId);
  } else if (['play', 'eat', 'sleep', 'idle'].includes(command)) {
    setState(command);
    spawnHeart();
  }
});

let actionBarTimer = null;

function toggleActionBar() {
  if (actionBar.classList.contains('visible')) {
    hideActionBar();
  } else {
    showActionBar();
  }
}

function showActionBar() {
  actionBar.classList.add('visible');
  if (actionBarTimer) clearTimeout(actionBarTimer);
  actionBarTimer = setTimeout(hideActionBar, 5000);
}

function hideActionBar() {
  actionBar.classList.remove('visible');
  if (actionBarTimer) {
    clearTimeout(actionBarTimer);
    actionBarTimer = null;
  }
}

actionBar.addEventListener('mouseenter', () => {
  if (actionBarTimer) clearTimeout(actionBarTimer);
});

actionBar.addEventListener('mouseleave', () => {
  actionBarTimer = setTimeout(hideActionBar, 2000);
});

document.addEventListener('DOMContentLoaded', () => {
  ipcRenderer.send('resize-window', { width: 220, height: 260 });
  loadSavedSkin();
});
