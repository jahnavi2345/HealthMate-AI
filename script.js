// HealthMate AI application logic
const chatWindow = document.getElementById('chatWindow');
const chatForm = document.getElementById('chatForm');
const chatInput = document.getElementById('chatInput');
const quickButtons = document.querySelectorAll('.pill');
const themeToggle = document.getElementById('themeToggle');
const dailyTip = document.getElementById('dailyTip');
const generateTipButton = document.getElementById('generateTipButton');
const bmiButton = document.getElementById('bmiButton');
const waterButton = document.getElementById('waterButton');
const stepButton = document.getElementById('stepButton');
const stepsDisplay = document.getElementById('stepsDisplay');
const stepPercent = document.getElementById('stepPercent');
const bmiResult = document.getElementById('bmiResult');
const waterResult = document.getElementById('waterResult');
const heightInput = document.getElementById('heightInput');
const weightInput = document.getElementById('weightInput');
const waterWeightInput = document.getElementById('waterWeightInput');
const stepInput = document.getElementById('stepInput');

const TIPS = [
  'Take a 10-minute walk to support circulation and improve mood.',
  'Drink a glass of water after waking up to rehydrate your body.',
  'Wash your hands regularly to reduce exposure to germs.',
  'Stretch gently in the morning to release tension and improve flexibility.',
  'Include at least one serving of leafy greens with lunch or dinner.'
];

const responses = {
  fever: 'A low-grade fever may indicate infection or inflammation. Stay hydrated, rest, and monitor temperature. If fever is high or persistent, consult a doctor.',
  headache: 'Headaches can come from stress, dehydration, or sleep changes. Try hydration, rest, and a calm environment. Seek professional advice if pain is severe or recurring.',
  cold: 'Cold symptoms often resolve with rest, fluids, and warm nourishment. Maintain hygiene and consider a doctor if symptoms worsen beyond a few days.',
  cough: 'A cough can be from irritation or infection. Keep hydrated, avoid smoke, and see a physician if breathing changes or cough persists for more than a week.',
  stomach: 'Stomach discomfort may be due to diet, stress, or mild irritation. Eat light meals, stay hydrated, and contact a medical professional if pain intensifies.',
  default: 'I recommend resting, drinking water, and observing your symptoms. If you feel unwell or your symptoms worsen, please consult a healthcare provider.'
};

const SEVERE_KEYWORDS = ['chest pain', 'breath', 'shortness', 'faint', 'bleeding', 'severe', 'unconscious', 'vomit', 'dizzy'];

function saveChat(messages) {
  localStorage.setItem('healthmateChatHistory', JSON.stringify(messages));
}

function loadChat() {
  const stored = localStorage.getItem('healthmateChatHistory');
  if (!stored) return [];
  try {
    return JSON.parse(stored);
  } catch (error) {
    return [];
  }
}

function appendMessage(content, role) {
  const bubble = document.createElement('div');
  bubble.className = `chat-bubble ${role}`;
  bubble.innerHTML = `<p>${content}</p><small>${role === 'user' ? 'You' : 'HealthMate AI'}</small>`;
  chatWindow.appendChild(bubble);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function showTypingIndicator() {
  const indicator = document.createElement('div');
  indicator.className = 'chat-bubble ai';
  indicator.id = 'typingIndicator';
  indicator.innerHTML = `<div class="typing-indicator"><span></span><span></span><span></span> HealthMate AI is crafting a response...</div>`;
  chatWindow.appendChild(indicator);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function removeTypingIndicator() {
  const indicator = document.getElementById('typingIndicator');
  if (indicator) indicator.remove();
}

function getAIResponse(message) {
  const normalized = message.toLowerCase();
  for (const keyword of SEVERE_KEYWORDS) {
    if (normalized.includes(keyword)) {
      return 'Your symptoms may require immediate care. Contact emergency services or a medical professional as soon as possible.';
    }
  }

  if (normalized.includes('fever')) return responses.fever;
  if (normalized.includes('headache')) return responses.headache;
  if (normalized.includes('cold') || normalized.includes('sneeze')) return responses.cold;
  if (normalized.includes('cough')) return responses.cough;
  if (normalized.includes('stomach') || normalized.includes('nausea') || normalized.includes('pain')) return responses.stomach;
  if (normalized.includes('sleep') || normalized.includes('tired')) return 'Rest and sleep are essential. Aim for 7-8 hours and maintain a calm bedtime routine. Reach out if fatigue continues.';
  if (normalized.includes('stress') || normalized.includes('anxious') || normalized.includes('anxiety')) return 'Stress can impact your body. Try deep breathing, light movement, and talking to someone you trust. See a professional if you feel overwhelmed.';
  if (normalized.includes('water') || normalized.includes('hydration')) return 'Hydration is key to recovery and energy. Drink water regularly through the day and balance it with electrolytes if needed.';

  return `${responses.default} Remember, this AI assistant provides general information and is not a substitute for professional medical advice.`;
}

function displayChatHistory() {
  const history = loadChat();
  if (history.length === 0) {
    appendMessage('Hi there! Tell me about your symptoms or choose a quick suggestion to get started.', 'ai');
    return;
  }
  history.forEach((message) => appendMessage(message.text, message.role));
}

function storeMessage(text, role) {
  const history = loadChat();
  history.push({ text, role, createdAt: new Date().toISOString() });
  saveChat(history);
}

function handleChatSubmit(event) {
  event.preventDefault();
  const message = chatInput.value.trim();
  if (!message) {
    chatInput.focus();
    return;
  }
  appendMessage(message, 'user');
  storeMessage(message, 'user');
  chatInput.value = '';
  showTypingIndicator();

  setTimeout(() => {
    removeTypingIndicator();
    const aiResponse = getAIResponse(message);
    appendMessage(aiResponse, 'ai');
    storeMessage(aiResponse, 'ai');
  }, 1200);
}

function handleQuickAction(event) {
  const symptom = event.target.dataset.symptom;
  if (!symptom) return;
  chatInput.value = `I am feeling ${symptom}. What should I do?`;
  chatInput.focus();
  handleChatSubmit(new Event('submit'));
}

function randomTip() {
  const tip = TIPS[Math.floor(Math.random() * TIPS.length)];
  dailyTip.textContent = tip;
}

function calculateBMI() {
  const height = Number(heightInput.value);
  const weight = Number(weightInput.value);
  if (!height || !weight || height < 50 || weight < 20) {
    bmiResult.textContent = 'Please enter valid height and weight values.';
    return;
  }
  const meters = height / 100;
  const bmi = weight / (meters * meters);
  let category = 'Healthy weight';
  if (bmi < 18.5) category = 'Underweight';
  else if (bmi < 25) category = 'Normal weight';
  else if (bmi < 30) category = 'Overweight';
  else category = 'Obesity';
  bmiResult.textContent = `BMI: ${bmi.toFixed(1)} — ${category}.`;
}

function calculateWater() {
  const weight = Number(waterWeightInput.value);
  if (!weight || weight < 20) {
    waterResult.textContent = 'Please provide a valid weight value.';
    return;
  }
  const liters = Math.max(1.5, (weight * 0.035).toFixed(2));
  waterResult.textContent = `Recommended water intake: ${liters} L / day.`;
}

function updateSteps() {
  const steps = Number(stepInput.value);
  if (Number.isNaN(steps) || steps < 0) {
    stepPercent.textContent = '0%';
    stepsDisplay.textContent = '0';
    return;
  }
  const percent = Math.min(100, Math.round((steps / 10000) * 100));
  stepPercent.textContent = `${percent}%`;
  stepsDisplay.textContent = steps.toLocaleString();
  document.querySelector('.progress-ring').style.background = `conic-gradient(var(--accent) 0%, var(--accent) ${percent}%, rgba(29, 111, 165, 0.1) ${percent}%, rgba(29, 111, 165, 0.1) 100%)`;
}

function setTheme(theme) {
  const root = document.documentElement;
  if (theme === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.innerHTML = '<i class="fa-solid fa-sun"></i>';
  } else {
    document.body.classList.remove('dark-mode');
    themeToggle.innerHTML = '<i class="fa-solid fa-moon"></i>';
  }
  localStorage.setItem('healthmateTheme', theme);
}

function toggleTheme() {
  const currentTheme = localStorage.getItem('healthmateTheme') || 'light';
  setTheme(currentTheme === 'light' ? 'dark' : 'light');
}

function init() {
  const savedTheme = localStorage.getItem('healthmateTheme') || 'light';
  setTheme(savedTheme);
  displayChatHistory();
  randomTip();

  chatForm.addEventListener('submit', handleChatSubmit);
  quickButtons.forEach((button) => button.addEventListener('click', handleQuickAction));
  generateTipButton.addEventListener('click', randomTip);
  bmiButton.addEventListener('click', calculateBMI);
  waterButton.addEventListener('click', calculateWater);
  stepButton.addEventListener('click', updateSteps);
  themeToggle.addEventListener('click', toggleTheme);

  // Smooth scroll for all internal links.
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      event.preventDefault();
      const targetId = anchor.getAttribute('href').slice(1);
      const targetElement = document.getElementById(targetId);
      if (targetElement) targetElement.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

init();
