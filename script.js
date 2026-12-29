// Mobile menu
const menu = document.getElementById('menu'), menuBtn = document.getElementById('menuBtn');
menuBtn.onclick = () => menuBtn.setAttribute('aria-expanded', menu.classList.toggle('open'));

// Hero slideshow
const slides = document.querySelectorAll('.slide'), dotsBox = document.querySelector('.dots');
let current = 0, timer;
const dots = [...slides].map((_, i) => {
  const d = document.createElement('button');
  d.setAttribute('aria-label', 'Show picture ' + (i + 1));
  d.onclick = () => show(i);
  dotsBox.appendChild(d);
  return d;
});
function show(n) {
  current = (n + slides.length) % slides.length;
  slides.forEach((s, i) => s.classList.toggle('on', i === current));
  dots.forEach((d, i) => d.classList.toggle('on', i === current));
  clearInterval(timer);                        // restart the 5 second count
  timer = setInterval(() => show(current + 1), 5000);
}
document.querySelector('.prev').onclick = () => show(current - 1);
document.querySelector('.next').onclick = () => show(current + 1);
show(0);

// Announcements: add new ones here; the newest date is shown
const announcements = [
  { title: 'Membership registration is open', date: '2026-12-01', text: 'Sign up to join the Music Society.' }
];
const latest = [...announcements].sort((a, b) => b.date.localeCompare(a.date))[0];
document.getElementById('news').innerHTML =
  `<h3>${latest.title}</h3><small>${latest.date}</small><p>${latest.text}</p>`;
document.getElementById('year').textContent = new Date().getFullYear();
