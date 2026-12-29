/* ========== 1. DEMO DATA ========== */
// FIREBASE: delete these accounts and use Authentication
const accounts = [
  { reg: 'BAMUS4025', password: '123456', role: 'Admin' },
  { reg: 'EXEC001', password: 'exec123', role: 'Executive' }
];
// FIREBASE: load these from an "events" collection
let events = [
  { name: 'Demo Live Concert', date: '2027-02-13', time: '18:00', venue: 'Venue to be confirmed', about: 'An evening of performances from our bands.' },
  { name: 'Demo Open Rehearsal', date: '2027-01-22', time: '16:00', venue: 'Venue to be confirmed', about: 'Visit, listen and join in.' },
  { name: 'Demo Welcome Session', date: '2026-10-10', time: '14:00', venue: 'Venue to be confirmed', about: 'New members met the society.' }
];
let user = null; // null = ordinary visitor
const $ = id => document.getElementById(id);

function add(parent, tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  parent.appendChild(element);
  return element;
}

/* ========== 2. SHOW THE EVENTS ========== */
function show() {
  $('loginForm').hidden = user !== null;
  $('eventForm').hidden = user === null;
  $('upcoming').replaceChildren();
  $('past').replaceChildren();
  const today = new Date().toLocaleDateString('en-CA'); // like 2027-01-22
  events.sort((a, b) => a.date.localeCompare(b.date));
  events.forEach(event => {
    const card = add($(event.date >= today ? 'upcoming' : 'past'), 'article', '');
    const nice = new Date(event.date + 'T00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
    add(card, 'div', `${nice} at ${event.time}`, 'when');
    const details = add(card, 'div', '', 'details');
    add(details, 'h3', event.name);
    add(details, 'p', event.venue);
    add(details, 'p', event.about);
    if (user) add(details, 'button', 'Delete').onclick = () => {
      events = events.filter(e => e !== event);
      show();
    };
  });
}

/* ========== 3. LOG IN AND LOG OUT ========== */
$('loginForm').onsubmit = e => {
  e.preventDefault();
  const reg = $('loginReg').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  user = accounts.find(a => a.reg === reg && a.password === $('loginPass').value) || null;
  $('message').textContent = user ? '' : 'Only executives and the admin can log in.';
  e.target.reset();
  show();
};
$('logout').onclick = () => { user = null; show(); };

/* ========== 4. ADD AN EVENT ========== */
$('eventForm').onsubmit = e => {
  e.preventDefault();
  if (!user) return;
  events.push({ name: $('name').value, date: $('date').value, time: $('time').value, venue: $('venue').value, about: $('about').value });
  e.target.reset();
  show();
};
show();
