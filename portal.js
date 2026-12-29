/* ========== 1. DEMO ACCOUNTS ==========
   FIREBASE: delete these and use Authentication */
const starters = [
  { reg: 'BAMUS4025', password: '123456', role: 'Admin' },
  { reg: 'EXEC001', password: 'exec123', role: 'Executive' },
  { reg: 'MEM001', password: 'member123', role: 'Member' }
];

/* ========== 2. REMEMBER THE LOGIN WHILE THIS TAB IS OPEN (demo only) ========== */
const read = (key, fallback) => {
  try { return JSON.parse(sessionStorage.getItem(key)) || fallback; } catch (e) { return fallback; }
};
const write = (key, value) => {
  try { sessionStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
};
let accounts = read('accounts', starters);
let user = read('user', null);

const clean = text => text.toUpperCase().replace(/[^A-Z0-9]/g, ''); // "BA mus 4025" = BAMUS4025
const safe = text => text.replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';');
const box = html => `<section class="box">${html}</section>`;
const link = (page, text) => `<a class="link" href="${page}">${text}</a>`;

/* ========== 3. WHAT EACH PAGE SHOWS ========== */
const pages = {
  // Log in, register and reset password: one card, three forms
  Auth: () => `<div class="auth">
    <aside>
      <h2>Turning Passion into Sound</h2>
      <p>Learn, perform and create with fellow music lovers.</p>
    </aside>
    <section>
      <form id="login">
        <h1>Welcome back</h1>
        <label>Registration number<input id="reg" required></label>
        <label>Password<input id="pass" type="password" required></label>
        <button type="button" class="text right" data-view="forgot">Forgot password?</button>
        <button class="wide">Log in</button>
        <p>Not yet a member? <button type="button" class="text" data-view="register">Register</button></p>
      </form>
      <form id="register" hidden>
        <h1>Create account</h1>
        <label>Full name<input id="name" required></label>
        <label>Registration number<input id="joinReg" required></label>
        <label>Email<input id="email" type="email" required></label>
        <label>Password (6 or more characters)<input id="joinPass" type="password" minlength="6" required></label>
        <label>Confirm password<input id="confirm" type="password" required></label>
        <button class="wide">Register</button>
        <p>Already a member? <button type="button" class="text" data-view="login">Log in</button></p>
      </form>
      <form id="forgot" hidden>
        <h1>Reset password</h1>
        <p>Enter your email and we will send you a reset link.</p>
        <label>Email<input id="resetEmail" type="email" required></label>
        <button class="wide">Send reset link</button>
        <button type="button" class="text" data-view="login">Back to log in</button>
      </form>
      <p id="message" aria-live="polite"></p>
    </section>
  </div>`,

  Member: () => layout({
    title: 'A big week of music ahead', note: 'Your band practises on Monday. Elections are open.', percent: 75, ring: 'attendance',
    cards: [['1', 'Open election'], ['2', 'Upcoming events'], ['3', 'Practices this month'], ['Active', 'Membership']],
    actions: [['Announcements.html', 'Read news'], ['Events.html', 'See events'], ['Bands.html', 'Practice times'], ['Gallery.html', 'Open gallery']]
  }),

  Executive: () => layout({
    title: 'Keep the society in tune', note: 'Post news, plan events and book practice times.', percent: 60, ring: 'week planned',
    cards: [['1', 'Announcements'], ['2', 'Upcoming events'], ['3', 'Bands'], ['4', 'Free days']],
    actions: [['Announcements.html', 'New announcement'], ['Events.html', 'Add an event'], ['Bands.html', 'Book practice'], ['Gallery.html', 'Open gallery']]
  }),

  Admin: () => layout({
 // change the admin's picture here
    title: 'The society at a glance', note: 'Manage people, roles and content from one place.',
    percent: Math.round(accounts.filter(a => a.role === 'Member').length / accounts.length * 100), ring: 'are members',
    cards: [[accounts.length, 'Accounts'], [accounts.filter(a => a.role === 'Admin').length, 'Admins'],
      [accounts.filter(a => a.role === 'Executive').length, 'Executives'], [accounts.filter(a => a.role === 'Member').length, 'Members']],
    actions: [['Announcements.html', 'New announcement'], ['Events.html', 'Add an event'], ['Bands.html', 'Book practice'], ['Gallery.html', 'Open gallery']]
  }) +
    '<div class="panels">' +
    box(`<h2>Add a person</h2><form id="addPerson">
        <input id="newReg" placeholder="Registration number" required>
        <input id="newPass" placeholder="Temporary password" required>
        <select id="newRole"><option>Member</option><option>Executive</option><option>Admin</option></select>
        <button>Add person</button>
      </form><p id="message"></p>`) +
    box('<h2>People and roles</h2><ul>' + accounts.map(a => `<li><span>${safe(a.reg)}</span><em>${a.role}</em></li>`).join('') + '</ul>') +
    '</div>'
};

/* Centre card with ring, calendar, four cards and quick actions */
function layout(d) {
  const now = new Date();
  const week = [...Array(7)].map((_, i) => {
    const day = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 3 + i);
    return `<span class="${i === 3 ? 'now' : ''}">${'SMTWTFS'[day.getDay()]}<b>${day.getDate()}</b></span>`;
  }).join('');
  return `<div class="top-row">
    <div class="hero-card">
      <div><h2>${d.title}</h2><p>${d.note}</p><a href="${d.actions[0][0]}">${d.actions[0][1]}</a></div>
      <div class="ring" style="--p:${d.percent}"><span><b>${d.percent}%</b>${d.ring}</span></div>
    </div>
    <div class="box calendar">
      <h2>${now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
      <div class="week">${week}</div>
      <ul><li><span>Band One practice</span><em>Mon 16:00</em></li><li><span>Band Two practice</span><em>Wed 15:00</em></li></ul>
    </div>
  </div>
  <div class="stats">${d.cards.map(c => `<div><small>${c[1]}</small><b>${c[0]}</b></div>`).join('')}</div>
  <div class="actions">${d.actions.map(a => `<a href="${a[0]}">${a[1]}</a>`).join('')}</div>`;
}

/* ========== 4. SHOW A PAGE (each role only gets its own) ========== */
function show() {
  let page = document.body.dataset.page;
  if (page !== 'Auth' && (!user || user.role !== page)) return go(user ? user.role : 'Auth');
  document.body.dataset.role = page; // portal.css uses this to style the page
  const app = document.getElementById('app');
  if (page === 'Auth') { app.innerHTML = pages.Auth(); return; }
  // Sidebar on the left, greeting and cards on the right
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good Day' : hour < 17 ? 'Good Day' : 'Good Day';
  app.innerHTML = `<div class="dash">
    <aside class="side">
      <div class="who"><span class="logo">♫</span><b>Music Society</b></div>
      <small>MAIN</small><a class="on" href="${page}.html">Dashboard</a><a href="Announcements.html">Announcements</a><a href="Events.html">Events</a>
      <small>SOCIETY</small><a href="Bands.html">Bands</a><a href="Gallery.html">Gallery</a><a href="About.html">About</a>
      <button id="logout">Log out</button>
    </aside>
    <div class="content">
      <div class="top"><div><h1>${greeting}, ${page}</h1><p>${safe(user.reg)}</p></div></div>
      ${pages[page]()}
    </div>
  </div>`;
}
function go(page) {
  if (window.PREVIEW) { document.body.dataset.page = page; show(); }
  else location.href = page + '.html';
}

/* ========== 5. LOG IN, LOG OUT, ADD PEOPLE ========== */
const value = id => document.getElementById(id).value;

document.addEventListener('submit', event => {
  event.preventDefault();
  const message = document.getElementById('message');
  if (event.target.id === 'login') {
    const found = accounts.find(a => a.reg === clean(value('reg')) && a.password === value('pass'));
    if (!found) return message.textContent = 'Wrong registration number or password.';
    user = found;
    write('user', user);
    go(user.role); // Admin, Executive or Member dashboard
  }
  // Everyone who registers is a Member; only the admin gives other roles
  if (event.target.id === 'register') {
    const reg = clean(value('joinReg'));
    if (value('joinPass') !== value('confirm')) return message.textContent = 'The passwords do not match.';
    if (accounts.some(a => a.reg === reg)) return message.textContent = 'That number already has an account.';
    accounts.push({ reg, password: value('joinPass'), role: 'Member' });
    write('accounts', accounts);
    event.target.reset();
    openForm('login');
    message.textContent = 'Account created. You can now log in.';
  }
  // FIREBASE: sendPasswordResetEmail goes here. No email is sent in this demo.
  if (event.target.id === 'forgot') {
   
  }
  if (event.target.id === 'addPerson' && user && user.role === 'Admin') {
    const reg = clean(value('newReg'));
    if (accounts.some(a => a.reg === reg)) return message.textContent = 'Already added.';
    accounts.push({ reg, password: value('newPass'), role: value('newRole') });
    write('accounts', accounts);
    show();
  }
});

// Shows one of the three forms: login, register or forgot
function openForm(name) {
  ['login', 'register', 'forgot'].forEach(id => { document.getElementById(id).hidden = id !== name; });
  document.getElementById('message').textContent = '';
}

document.addEventListener('click', event => {
  if (event.target.dataset.view) return openForm(event.target.dataset.view);
  if (event.target.id !== 'logout') return;
  user = null;
  write('user', null);
  go('Auth');
});

show();
