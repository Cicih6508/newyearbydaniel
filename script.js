// ====== SETTINGS (change here) ======
const PIN = '130426';                                   // anniversary date: DDMMYY
const NAME = 'Audinda';
const SONG = 'assets/music/song.mp3';                   // replace this file to change the song
const START_DATE = new Date(2026, 3, 13);               // months start at 0, so 3 = April
const NEW_YEAR = new Date(2027, 0, 1);
const LOADING_TIME = 3200;                              // milliseconds
// ====================================

const $ = id => document.getElementById(id);
let input = '', busy = false, opened = false, celebrated = false;

// ---------- Music ----------
const audio = $('audio');
audio.src = SONG;
audio.volume = 0.7;
let songUrl = null;

// The song picked in the browser is remembered with IndexedDB
function store(mode, action) {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open('nailong-song', 1);
    open.onupgradeneeded = () => open.result.createObjectStore('s');
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const tx = open.result.transaction('s', mode);
      const req = action(tx.objectStore('s'));
      tx.oncomplete = () => resolve(req.result);
      tx.onerror = () => reject(tx.error);
    };
  });
}
function useSong(file) {
  if (songUrl) URL.revokeObjectURL(songUrl);
  songUrl = file ? URL.createObjectURL(file) : null;
  audio.src = songUrl || SONG;
  $('songName').textContent = file ? file.name : 'Default melody';
}
store('readonly', s => s.get('song')).then(f => f && useSong(f)).catch(() => {});

const playMusic = () => audio.play().catch(() => {});
const syncMusic = () => {
  $('music').classList.toggle('playing', !audio.paused);
  $('playBtn').textContent = audio.paused ? 'Play' : 'Pause';
};
audio.addEventListener('play', syncMusic);
audio.addEventListener('pause', syncMusic);
$('disc').addEventListener('click', () => { $('musicPanel').hidden = !$('musicPanel').hidden; });
$('playBtn').addEventListener('click', () => audio.paused ? playMusic() : audio.pause());
$('songFile').addEventListener('change', e => {
  const file = e.target.files[0];
  if (!file) return;
  useSong(file);
  playMusic();
  store('readwrite', s => s.put(file, 'song')).catch(() => {});
});
$('resetSong').addEventListener('click', () => {
  useSong(null);
  playMusic();
  store('readwrite', s => s.delete('song')).catch(() => {});
});

// ---------- PIN login ----------
const dots = [...$('dots').children];
const drawDots = () => dots.forEach((d, i) => d.classList.toggle('on', i < input.length));

function press(key) {
  if (busy) return;
  if (key === 'del') input = input.slice(0, -1);
  else if (input.length < PIN.length) input += key;
  drawDots();
  if (input.length < PIN.length) return;
  busy = true;
  if (input === PIN) {
    playMusic();   // must run directly inside the tap, otherwise browsers block autoplay
    $('lockDino').src = 'assets/img/wave.webp';
    $('pinMsg').textContent = 'Yay, it\'s you! 💛';
    burst(16, ['💛', '✨']);
    setTimeout(startLoading, 900);
  } else {
    const card = document.querySelector('.lock-card');
    card.classList.add('shake');
    $('pinMsg').textContent = 'Oops, wrong PIN! Nailong is sulking. Try our special day.';
    setTimeout(() => { card.classList.remove('shake'); input = ''; drawDots(); busy = false; }, 500);
  }
}
$('keypad').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (b) press(b.hasAttribute('data-del') ? 'del' : b.textContent);
});
document.addEventListener('keydown', e => {
  if ($('lock').hidden) return;
  if (/^\d$/.test(e.key)) press(e.key);
  if (e.key === 'Backspace') press('del');
});

// ---------- Loading, opening, home ----------
function startLoading() {
  $('lock').hidden = true;
  $('loading').hidden = false;
  setTimeout(() => { $('loadText').textContent = 'Almost there…'; }, LOADING_TIME / 2);
  setTimeout(showOpening, LOADING_TIME);
}

let autoOpen, show;
function showOpening() {
  $('openName').innerHTML = '';
  [...NAME].forEach((ch, i) => {
    const s = document.createElement('span');
    s.textContent = ch;
    s.style.animationDelay = 1.5 + i * 0.12 + 's';
    $('openName').appendChild(s);
  });
  $('opening').hidden = false;
  $('loading').classList.add('out');
  setTimeout(() => { $('loading').hidden = true; }, 600);
  requestAnimationFrame(() => requestAnimationFrame(() => $('opening').classList.add('play')));
  setTimeout(() => {
    firework();
    show = setInterval(firework, 700);
  }, 1600);
  autoOpen = setTimeout(openHome, 9000);
}

function openHome() {
  if (opened) return;
  opened = true;
  clearTimeout(autoOpen);
  clearInterval(show);
  $('home').hidden = false;
  $('taskbar').hidden = false;
  $('music').hidden = false;
  document.body.classList.remove('locked');
  window.scrollTo(0, 0);
  $('opening').classList.add('go');
  setTimeout(() => { $('opening').hidden = true; }, 1200);
  syncMusic();
  makeSparkles();
  startReveal();
  tick();
  setInterval(tick, 1000);
  burst(18, ['💛', '✨', '🎉']);
}
$('skipBtn').addEventListener('click', () => { playMusic(); openHome(); });

// Fill the task bar with rows of Nailongs
document.querySelectorAll('.crowd-stack .row > div').forEach(row => {
  for (let i = 0; i < 4; i++) {
    const img = new Image();
    img.src = 'assets/img/crowd.webp';
    img.alt = '';
    row.appendChild(img);
  }
});

// ---------- Scroll animations ----------
function startReveal() {
  const io = new IntersectionObserver(entries => entries.forEach(en => {
    if (!en.isIntersecting) return;
    en.target.classList.add('show');
    if (en.target.id === 'yearCard') setTimeout(() => en.target.classList.add('rolled'), 300);
    io.unobserve(en.target);
  }), { threshold: 0.15 });
  document.querySelectorAll('[data-anim]').forEach(el => io.observe(el));
}
const links = [...document.querySelectorAll('.menu a')];
addEventListener('scroll', () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  $('scrollFill').style.transform = `scaleY(${max > 0 ? scrollY / max : 0})`;
}, { passive: true });
links.forEach(a => a.addEventListener('click', () => {
  links.forEach(x => x.classList.toggle('active', x === a));
}));

// ---------- Day counter and countdown ----------
function tick() {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  $('days').textContent = Math.max(0, Math.round((today - START_DATE) / 864e5));
  const left = Math.ceil((NEW_YEAR - now) / 1000);
  const two = n => String(n).padStart(2, '0');
  if (left <= 0) {
    $('countdown').textContent = '🎆 Happy New Year 2027!';
    if (!celebrated) {
      celebrated = true;
      burst(40, ['🎆', '🎇', '🎉', '💛']);
      for (let i = 0; i < 14; i++) setTimeout(firework, i * 350);
    }
    return;
  }
  const d = Math.floor(left / 86400), h = Math.floor(left / 3600) % 24,
        m = Math.floor(left / 60) % 60, s = left % 60;
  $('countdown').textContent = `Countdown to 2027: ${d ? d + ' days ' : ''}${two(h)}:${two(m)}:${two(s)}`;
}

// ---------- Effects ----------
function burst(total, icons) {
  for (let i = 0; i < total; i++) {
    const el = document.createElement('i');
    el.textContent = icons[i % icons.length];
    el.style.left = Math.random() * 92 + '%';
    el.style.fontSize = 16 + Math.random() * 20 + 'px';
    el.style.animationDelay = Math.random() * 0.8 + 's';
    el.addEventListener('animationend', () => el.remove());
    $('fx').appendChild(el);
  }
}
$('loveBtn').addEventListener('click', () => burst(16, ['💛', '🧡']));

const canvas = $('fireworks'), ctx = canvas.getContext('2d');
let sparks = [], drawing = false;
function firework() {
  canvas.width = innerWidth;
  canvas.height = innerHeight;
  const x = innerWidth * (0.15 + Math.random() * 0.7), y = innerHeight * (0.1 + Math.random() * 0.4);
  const color = ['#ff5d73', '#ffffff', '#ff8a00', '#7c4dff', '#00a8a0'][Math.floor(Math.random() * 5)];
  for (let i = 0; i < 46; i++) {
    const a = i / 46 * Math.PI * 2, v = 2 + Math.random() * 2.5;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, color });
  }
  if (!drawing) { drawing = true; requestAnimationFrame(draw); }
}
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  sparks = sparks.filter(p => p.life > 0);
  for (const p of sparks) {
    p.x += p.vx; p.y += p.vy; p.vy += 0.04; p.vx *= 0.98; p.vy *= 0.98; p.life -= 0.016;
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, 7);
    ctx.fill();
  }
  drawing = sparks.length > 0;
  if (drawing) requestAnimationFrame(draw);
}

// ---------- Flowers fill the screen ----------
function fillFlowers() {
  const box = $('flowers'), petals = $('petals');
  box.textContent = petals.textContent = '';
  const icons = ['🌹', '🌸', '🌷', '🌺', '🌼', '🌻', '💐'];
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const size = innerWidth > 900 ? 62 : 46;
  const cols = Math.ceil(innerWidth / size) + 1, rows = Math.ceil(innerHeight / size) + 1;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const el = document.createElement('i');
      el.textContent = pick(icons);
      el.style.left = c * size + (r % 2) * size / 2 - 40 + Math.random() * 10 + 'px';
      el.style.top = r * size - 28 + Math.random() * 10 + 'px';
      const delay = (rows - r) * 0.11 + Math.random() * 0.3;   // blooms from the bottom up
      el.style.animationDelay = `${delay}s, ${delay + 0.9}s`;
      box.appendChild(el);
    }
  }
  for (let i = 0; i < 30; i++) {
    const el = document.createElement('i');
    el.textContent = pick(['🌸', '🌹', '💛', '✨']);
    el.style.left = Math.random() * 95 + '%';
    el.style.fontSize = 14 + Math.random() * 18 + 'px';
    el.style.animationDuration = 4 + Math.random() * 4 + 's';
    el.style.animationDelay = -Math.random() * 8 + 's';
    petals.appendChild(el);
  }
}
$('flowerBtn').addEventListener('click', () => {
  fillFlowers();
  $('musicPanel').hidden = true;
  $('bloom').hidden = false;
  $('bloom').scrollTop = 0;
  document.body.classList.add('locked');
});
$('closeBloom').addEventListener('click', () => {
  $('bloom').hidden = true;
  document.body.classList.remove('locked');
  $('reply').textContent = 'Yay, flowers received! I love you 💛';
  burst(22, ['🌹', '💛', '🌸']);
});

function makeSparkles() {
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('i');
    el.textContent = ['✨', '💛', '⭐'][i % 3];
    el.style.left = Math.random() * 94 + '%';
    el.style.top = Math.random() * 90 + '%';
    el.style.animationDelay = -Math.random() * 5 + 's';
    $('sparkles').appendChild(el);
  }
}
