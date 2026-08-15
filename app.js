const promptInput = document.querySelector('#prompt');
const negativePromptInput = document.querySelector('#negativePrompt');
const promptCount = document.querySelector('#promptCount');
const generateButton = document.querySelector('#generateButton');
const emptyState = document.querySelector('#emptyState');
const loadingState = document.querySelector('#loadingState');
const generatedImage = document.querySelector('#generatedImage');
const imageOverlay = document.querySelector('#imageOverlay');
const imageStage = document.querySelector('#imageStage');
const historyGrid = document.querySelector('#historyGrid');
const toast = document.querySelector('#toast');
let selectedAspect = '1:1';
let imageCount = 1;
let lastImageUrl = '';
let toastTimer;
const loraStyle = 'Semi Realistic style illustrious, Smooth Detailer Booster, Noobai, Illustrious, Pony';

function updatePromptCount() {
  const count = promptInput.value.length;
  promptCount.textContent = `${count} / 1.000`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
}

function setLoading(isLoading) {
  generateButton.disabled = isLoading;
  generateButton.querySelector('span:nth-child(2)').textContent = isLoading ? 'Creando…' : 'Generar imagen';
  loadingState.classList.toggle('hidden', !isLoading);
  emptyState.classList.toggle('hidden', isLoading || Boolean(lastImageUrl));
  generatedImage.classList.toggle('hidden', isLoading || !lastImageUrl);
  imageOverlay.classList.toggle('hidden', isLoading || !lastImageUrl);
}

function addHistoryCard(url, text) {
  const card = document.createElement('button');
  card.className = 'history-card generated-history';
  card.style.backgroundImage = `url("${url}")`;
  card.innerHTML = `<span>${text.slice(0, 22)}${text.length > 22 ? '…' : ''}</span><small>ahora</small>`;
  card.dataset.prompt = text;
  historyGrid.prepend(card);
  while (historyGrid.children.length > 4) historyGrid.lastElementChild.remove();
  card.addEventListener('click', () => { promptInput.value = text; updatePromptCount(); showToast('Prompt cargado en el editor'); });
}

async function generate() {
  const prompt = promptInput.value.trim();
  if (!prompt) { promptInput.focus(); showToast('Escribe una idea para comenzar'); return; }
  setLoading(true);
  try {
    const negativePrompt = negativePromptInput.value.trim();
    const generationPrompt = negativePrompt
      ? `${prompt}, ${loraStyle}. Negative prompt: ${negativePrompt}`
      : `${prompt}, ${loraStyle}`;
    const result = await websim.imageGen({ prompt: generationPrompt, aspect_ratio: selectedAspect });
    if (!result?.url) throw new Error('No se recibió una imagen');
    lastImageUrl = result.url;
    generatedImage.src = result.url;
    generatedImage.alt = prompt;
    emptyState.classList.add('hidden');
    loadingState.classList.add('hidden');
    generatedImage.classList.remove('hidden');
    imageOverlay.classList.remove('hidden');
    addHistoryCard(result.url, prompt);
    showToast('Imagen lista · guardada en tu colección');
  } catch (error) {
    console.error(error);
    showToast('No se pudo generar la imagen. Inténtalo de nuevo.');
    lastImageUrl = '';
    setLoading(false);
  } finally {
    generateButton.disabled = false;
    generateButton.querySelector('span:nth-child(2)').textContent = 'Generar imagen';
  }
}

promptInput.addEventListener('input', updatePromptCount);
updatePromptCount();
generateButton.addEventListener('click', generate);

document.querySelectorAll('.suggestion-chip, .history-card').forEach((button) => {
  button.addEventListener('click', () => {
    promptInput.value = button.dataset.prompt || '';
    updatePromptCount();
    promptInput.focus();
  });
});

document.querySelectorAll('.aspect-control button').forEach((button) => {
  button.addEventListener('click', () => {
    selectedAspect = button.dataset.aspect;
    document.querySelectorAll('.aspect-control button').forEach((item) => item.classList.toggle('active', item === button));
    showToast(`Formato ${selectedAspect} seleccionado`);
  });
});

document.querySelector('#minusCount').addEventListener('click', () => {
  imageCount = Math.max(1, imageCount - 1);
  document.querySelector('#imageCount').textContent = imageCount;
});
document.querySelector('#plusCount').addEventListener('click', () => {
  imageCount = Math.min(4, imageCount + 1);
  document.querySelector('#imageCount').textContent = imageCount;
});

document.querySelector('#magicToggle').addEventListener('click', (event) => {
  event.currentTarget.classList.toggle('on');
});
document.querySelectorAll('.quality-option').forEach((option) => option.addEventListener('click', () => {
  document.querySelectorAll('.quality-option').forEach((item) => item.classList.toggle('active', item === option));
}));
document.querySelectorAll('.mode-tab').forEach((tab) => tab.addEventListener('click', () => {
  document.querySelectorAll('.mode-tab').forEach((item) => item.classList.toggle('active', item === tab));
  if (tab.textContent.includes('Imagen')) showToast('Sube una imagen desde tu dispositivo para usar este modo');
}));
document.querySelectorAll('.nav-item').forEach((item) => item.addEventListener('click', () => {
  document.querySelectorAll('.nav-item').forEach((nav) => nav.classList.remove('active'));
  item.classList.add('active');
}));
document.querySelector('#downloadButton').addEventListener('click', () => {
  if (!lastImageUrl) return;
  const link = document.createElement('a');
  link.href = lastImageUrl;
  link.download = 'lumen-creation.png';
  link.target = '_blank';
  link.click();
});
document.querySelector('#remixButton').addEventListener('click', () => {
  promptInput.value = `${promptInput.value}, una variación creativa, nueva composición`;
  updatePromptCount();
  showToast('Variación preparada en el prompt');
});
