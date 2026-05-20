AOS.init({ once: true, duration: 900, easing: 'ease-out-cubic' });

const playMusicBtn = document.getElementById('playMusicBtn');
const galleryGrid = document.querySelector('.gallery-grid');
const lightbox = document.getElementById('lightbox');
const lightboxClose = document.getElementById('lightboxClose');
const lightboxImage = document.querySelector('.lightbox-image');
const lightboxTitle = document.getElementById('lightboxTitle');
const lightboxDesc = document.getElementById('lightboxDesc');
const typingCard = document.getElementById('typingCard');

let audioContext;
let oscillatorNodes = [];

const createMelody = () => {
  if (!window.AudioContext && !window.webkitAudioContext) return;
  if (audioContext) return;

  audioContext = new (window.AudioContext || window.webkitAudioContext)();
  const masterGain = audioContext.createGain();
  masterGain.gain.value = 0.14;
  masterGain.connect(audioContext.destination);

  const notes = [261.63, 311.13, 349.23, 392.00, 440.00];
  notes.forEach((freq, index) => {
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = 'sine';
    oscillator.frequency.value = freq;
    gain.gain.value = 0;
    oscillator.connect(gain).connect(masterGain);
    oscillator.start(audioContext.currentTime + index * 0.4);
    gain.gain.setValueAtTime(0, audioContext.currentTime + index * 0.4);
    gain.gain.linearRampToValueAtTime(0.09, audioContext.currentTime + index * 0.7);
    gain.gain.linearRampToValueAtTime(0, audioContext.currentTime + index * 2.2);
    oscillator.stop(audioContext.currentTime + index * 2.5);
    oscillatorNodes.push(oscillator);
  });
};

playMusicBtn.addEventListener('click', () => {
  if (!audioContext) {
    createMelody();
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume();
  }
  playMusicBtn.textContent = 'Playing 🎵';
  playMusicBtn.disabled = true;
});

const openLightbox = (item) => {
  const imageUrl = item.style.backgroundImage.slice(5, -2);
  const title = item.dataset.title || 'Family Memory';
  const desc = item.dataset.desc || '';
  lightboxImage.style.backgroundImage = `url('${imageUrl}')`;
  lightboxTitle.textContent = title;
  lightboxDesc.textContent = desc;
  lightbox.classList.add('open');
};

if (galleryGrid) {
  galleryGrid.addEventListener('click', (e) => {
    const item = e.target.closest('.gallery-item');
    if (item) openLightbox(item);
  });
}

lightboxClose.addEventListener('click', () => lightbox.classList.remove('open'));
lightbox.addEventListener('click', (event) => {
  if (event.target.classList.contains('lightbox') || event.target.classList.contains('lightbox-backdrop')) {
    lightbox.classList.remove('open');
  }
});

const heroTitle = document.querySelector('.hero-title');
const heroEmoji = document.querySelector('.hero-emoji');
const balloons = document.querySelectorAll('.balloon');

gsap.from(heroTitle, { opacity: 0, y: 40, duration: 1.2, ease: 'power3.out' });
gsap.from('.hero-copy', { opacity: 0, y: 30, duration: 1.2, delay: 0.2, ease: 'power3.out' });
gsap.from('.hero-actions button, .hero-actions a', { opacity: 0, y: 20, duration: 1.1, delay: 0.4, stagger: 0.12 });

balloons.forEach((balloon, index) => {
  gsap.to(balloon, {
    y: -24,
    x: 6,
    duration: 5 + index,
    repeat: -1,
    yoyo: true,
    ease: 'sine.inOut'
  });
});

const messages = Array.from(typingCard.querySelectorAll('p'));
messages.forEach((paragraph, index) => {
  paragraph.style.opacity = '0';
  gsap.to(paragraph, {
    opacity: 1,
    duration: 0.9,
    delay: 1.2 + index * 0.24,
    ease: 'power1.out'
  });
});

const sparkles = document.createElement('div');
sparkles.className = 'confetti';
document.body.appendChild(sparkles);
for (let i = 0; i < 28; i += 1) {
  const dot = document.createElement('div');
  dot.className = 'confetti-dot';
  dot.style.left = `${Math.random() * 100}%`;
  dot.style.animationDelay = `${Math.random() * 2}s`;
  dot.style.background = ['#f6c96f', '#ff8a3d', '#fff'][Math.floor(Math.random() * 3)];
  sparkles.append(dot);
}

document.querySelectorAll('.lightbox, .lightbox-backdrop').forEach(el => {
  el.addEventListener('click', (event) => {
    if (event.target.classList.contains('lightbox')) {
      lightbox.classList.remove('open');
    }
  });
});

// Handle image uploads from device and add to gallery
const imageInput = document.getElementById('imageInput');
if (imageInput && galleryGrid) {
  imageInput.addEventListener('change', (e) => {
    const files = Array.from(e.target.files || []);
    files.forEach(file => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        const dataUrl = ev.target.result;
        const div = document.createElement('div');
        div.className = 'gallery-item uploaded';
        div.style.backgroundImage = `url("${dataUrl}")`;
        div.dataset.title = file.name;
        div.dataset.desc = 'Uploaded from device';
        galleryGrid.appendChild(div);
      };
      reader.readAsDataURL(file);
    });
    imageInput.value = '';
  });
}
