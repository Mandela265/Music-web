// Open and close the menu on phones
const m=document.getElementById('menu');document.getElementById('menuBtn').onclick=()=>m.classList.toggle('open');
// Show the current year in the footer
document.getElementById('year').textContent=new Date().getFullYear();

// Fade items in as you scroll to them
const watcher = new IntersectionObserver(entries => entries.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('show'); watcher.unobserve(e.target); }
}), { threshold: 0.15 });
document.querySelectorAll('main h2, main p, main .card, main .btn').forEach(el => {
  el.classList.add('reveal');
  watcher.observe(el);
});
