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

  Member: () =>
    box('<h2>Announcements</h2><ul><li>Elections are open.</li></ul>') +
    box('<h2>Practice Timetable</h2><ul><li>Monday, 16:00 to 18:00: Band One</li></ul>'),

  Executive: () =>
    box('<h2>Manage</h2>' + link('Announcements.html', 'Announcements') +
      link('Events.html', 'Events') + link('Bands.html', 'Practice timetable')),

  Admin: () =>
    pages.Executive() +
    box(`<h2>Registration Numbers</h2>
      <form id="addPerson">
        <input id="newReg" placeholder="Registration number" required>
        <input id="newPass" placeholder="Temporary password" required>
        <select id="newRole"><option>Member</option><option>Executive</option><option>Admin</option></select>
        <button>Add person</button>
      </form>
      <p id="message"></p>
      <ul>${accounts.map(a => `<li>${safe(a.reg)} (${a.role})</li>`).join('')}</ul>`)
};

/* ========== 4. SHOW A PAGE (each role only gets its own) ========== */
function show() {
  let page = document.body.dataset.page;
  if (page !== 'Auth' && (!user || user.role !== page)) return go(user ? user.role : 'Auth');
  const title = page === 'Auth' ? '' :
    `<h1>${page} Dashboard</h1><p>Logged in as ${safe(user.reg)} <button id="logout">Log out</button></p><br>`;
  document.getElementById('app').innerHTML = title + pages[page]();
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
    message.textContent = 'Demo only: no email was sent. Firebase will send the link.';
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
