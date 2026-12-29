/* ========== 1. DEMO DATA ==========
   These reset when the page is refreshed. Firebase will replace them later. */
const accounts = [
  { reg: 'ADMIN001', password: 'admin123', role: 'Admin' },
  { reg: 'BAMUS4025', password: '123456', role: 'Admin' }, // your demo admin login
  { reg: 'EXEC001', password: 'exec123', role: 'Executive' }
];
const practices = [
  { band: 'Band One', day: 'Monday', from: '16:00', to: '18:00' }
];
const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
let user = null; // the person logged in (null = ordinary member)

/* ========== 2. HELPERS ========== */
const $ = id => document.getElementById(id);
const say = text => { $('message').textContent = text; };

// Makes one line in a list, with an optional button
function addLine(list, text, buttonText, onClick) {
  const line = document.createElement('li');
  line.textContent = text;
  if (buttonText) {
    const button = document.createElement('button');
    button.textContent = buttonText;
    button.onclick = onClick;
    line.appendChild(button);
  }
  $(list).appendChild(line);
}

// Makes one element and adds it to a parent
function make(parent, tag, text, className) {
  const element = document.createElement(tag);
  element.textContent = text;
  if (className) element.className = className;
  parent.appendChild(element);
  return element;
}

// Puts an existing practice into the form so it can be changed
let editing = null;
function startEdit(p) {
  editing = p;
  ['band', 'day', 'from', 'to'].forEach(key => { $(key).value = p[key]; });
  say('Change the details, then tap Save changes.');
  show();
}

/* ========== 3. SHOW THE PAGE ========== */
function show() {
  // Show or hide things depending on who is logged in
  $('loginForm').hidden = user !== null;
  $('welcome').hidden = user === null;
  $('practiceForm').hidden = user === null;
  $('adminPanel').hidden = !user || user.role !== 'Admin';
  if (user) $('welcome').firstElementChild.textContent = `Logged in as ${user.role} (${user.reg})`;

  // Timetable: one column for each day, earliest practice first
  practices.sort((a, b) => a.from.localeCompare(b.from));
  $('save').textContent = editing ? 'Save changes' : 'Add practice';
  $('timetable').replaceChildren();
  days.forEach(day => {
    const column = make($('timetable'), 'div', '', 'day');
    make(column, 'h3', day);
    const list = practices.filter(p => p.day === day);
    if (!list.length) make(column, 'p', 'Free');
    list.forEach(p => {
      const slot = make(column, 'div', '', 'slot');
      make(slot, 'strong', p.band);
      make(slot, 'span', `${p.from} to ${p.to}`);
      if (!user) return; // ordinary members can only look
      const buttons = make(slot, 'div', '');
      make(buttons, 'button', 'Edit').onclick = () => startEdit(p);
      make(buttons, 'button', 'Delete').onclick = () => {
        practices.splice(practices.indexOf(p), 1);
        if (editing === p) { editing = null; $('practiceForm').reset(); }
        show();
      };
    });
  });

  // List of people who can edit
  $('accounts').replaceChildren();
  accounts.forEach((a, i) => addLine('accounts', `${a.reg} (${a.role})`,
    a !== user && 'Remove', () => { accounts.splice(i, 1); show(); }));
}

/* ========== 4. LOG IN AND LOG OUT ========== */
$('loginForm').onsubmit = event => {
  event.preventDefault();
  // "BA mus 4025" and "BAMUS4025" are treated as the same number
  const reg = $('loginReg').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  user = accounts.find(a => a.reg === reg && a.password === $('loginPass').value) || null;
  say(user ? '' : 'Only executives and the admin can log in.');
  event.target.reset();
  show();
};
$('logout').onclick = () => { user = null; editing = null; $('practiceForm').reset(); say(''); show(); };

/* ========== 5. ADD A PRACTICE (stops clashes) ========== */
$('practiceForm').onsubmit = event => {
  event.preventDefault();
  if (!user) return;
  const practice = { band: $('band').value, day: $('day').value, from: $('from').value, to: $('to').value };
  if (practice.to <= practice.from) return say('The end time must be after the start time.');
  const clash = practices.find(p => p !== editing && p.day === practice.day && practice.from < p.to && practice.to > p.from);
  if (clash) return say(`Clash with ${clash.band}: ${clash.from} to ${clash.to}.`);
  if (editing) Object.assign(editing, practice);
  else practices.push(practice);
  editing = null;
  say('');
  event.target.reset();
  show();
};

/* ========== 6. ADMIN: ADD A REGISTRATION NUMBER ========== */
$('accountForm').onsubmit = event => {
  event.preventDefault();
  if (!user || user.role !== 'Admin') return;
  const reg = $('newReg').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (accounts.some(a => a.reg === reg)) return say('That registration number is already added.');
  accounts.push({ reg, password: $('newPass').value, role: $('newRole').value });
  say('');
  event.target.reset();
  show();
};

/* ========== 7. START ========== */
// The band names in the form come from the cards in the HTML
document.querySelectorAll('.card h2').forEach(title => $('band').add(new Option(title.textContent)));
days.forEach(day => $('day').add(new Option(day)));
show();
