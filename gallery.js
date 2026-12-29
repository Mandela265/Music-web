
// Phone menu and footer year
const menu = document.getElementById('menu');
document.getElementById('menuBtn').onclick = () => menu.classList.toggle('open');
document.getElementById('year').textContent = new Date().getFullYear();

// Top photo showcase: changes every 5 seconds, or click a small photo
const thumbs = document.querySelectorAll('.thumbs button');
const big = document.getElementById('big');
let now = 0, auto;
function show(n) {
  now = n % thumbs.length;
  const small = thumbs[now].querySelector('img');
  big.src = small.src;
  big.alt = small.alt;
  document.getElementById('caption').textContent = small.alt;
  big.classList.remove('fade'); void big.offsetWidth; big.classList.add('fade');
  thumbs.forEach((t, i) => t.classList.toggle('on', i === now));
  clearInterval(auto);
  auto = setInterval(() => show(now + 1), 5000);
}
thumbs.forEach((t, i) => t.onclick = () => show(i));
show(0);

// Executive cards: arrows, plus automatic sliding
const track = document.querySelector('.track');
const SPEED = 4000; // 4000 = 4 seconds. Change to make it faster or slower
let timer;
function slide(direction) {
  const step = track.querySelector('.member').offsetWidth + 20; // card + gap
  const end = track.scrollWidth - track.clientWidth - 5;
  if (direction > 0 && track.scrollLeft >= end) track.scrollTo({ left: 0 });
  else if (direction < 0 && track.scrollLeft <= 5) track.scrollTo({ left: track.scrollWidth });
  else track.scrollBy({ left: direction * step });
}
function start() { clearInterval(timer); timer = setInterval(() => slide(1), SPEED); }
document.querySelector('.team .prev').onclick = () => { slide(-1); start(); };
document.querySelector('.team .next').onclick = () => { slide(1); start(); };
track.onmouseenter = () => clearInterval(timer); // pause while reading
track.onmouseleave = start;
start();
