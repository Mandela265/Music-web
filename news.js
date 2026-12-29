/* DEMO DATA: front end only. It resets when the page is refreshed. */
const accounts = [
  { reg: 'BAMUS4025', password: '123456', role: 'Admin' },
  { reg: 'EXEC001', password: 'exec123', role: 'Executive' },
  { reg: 'MEM001', password: 'member123', role: 'Member' },
  { reg: 'MEM002', password: 'member123', role: 'Member' }
];
let posts = [{ title: 'Elections are coming', category: 'Important Notices', body: 'Watch this page for the ballot.', author: 'BAMUS4025', date: '26 December 2026' }];
let candidates = [
  { name: 'Demo Candidate A', position: 'President', bio: 'Third year vocalist.', votes: 0 },
  { name: 'Demo Candidate B', position: 'President', bio: 'Band drummer.', votes: 0 }
];
let stage = 'setup';          // setup, open, closed, published
let choices = {};             // position -> chosen candidate
let reviewing = false;
let voted = new Set();        // who has submitted a ballot
let user = null;
let editing = null;           // announcement being edited

const $ = id => document.getElementById(id);
const say = text => { $('msg').textContent = text; };
function add(parent, tag, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  parent.appendChild(element);
  return element;
}
function button(parent, text, action) {
  add(parent, 'button', text).onclick = () => { say(''); action(); show(); };
}
const positions = () => [...new Set(candidates.map(c => c.position))];
const standing = position => candidates.filter(c => c.position === position);
function face(parent, c) {
  if (!c.photo) return add(parent, 'div', c.name.slice(-1), 'photo');
  const img = add(parent, 'img', '', 'photo');
  img.src = c.photo;
  img.alt = c.name;
}

/* ANNOUNCEMENTS: newest first */
function showNews() {
  $('news').replaceChildren();
  if (!posts.length) add($('news'), 'p', 'No announcements yet.');
  posts.forEach(p => {
    const card = add($('news'), 'article', '', p.category === 'Important Notices' ? 'important' : '');
    add(card, 'span', p.category, 'tag');
    add(card, 'h3', p.title);
    add(card, 'small', `${p.date} by ${p.author}`);
    const more = add(card, 'details');
    add(more, 'summary', 'Read announcement');
    add(more, 'p', p.body);
    if (user && (user.role === 'Admin' || user.reg === p.author)) {
      button(card, 'Edit', () => {
        editing = p;
        ['title', 'category', 'body'].forEach(k => { $(k).value = p[k]; });
        $('post').scrollIntoView();
      });
      button(card, 'Delete', () => { posts = posts.filter(x => x !== p); });
    }
  });
}

/* BALLOT AND RESULTS */
function showElection() {
  const area = $('election');
  area.replaceChildren();
  if (stage === 'published') return showResults(area);
  if (stage !== 'open') return add(area, 'p', 'There is no active election right now.', 'box');
  if (!user) return add(area, 'p', 'Log in to vote.', 'box');
  if (user.role === 'Admin') return add(area, 'p', 'Voting is open. Manage it below.', 'box');
  if (voted.has(user.reg)) return add(area, 'p', 'Your ballot has been submitted. Thank you!', 'box');

  if (reviewing) {
    const box = add(area, 'div', '', 'box');
    add(box, 'h3', 'Review your choices');
    positions().forEach(p => add(box, 'p', `${p}: ${choices[p].name}`));
    add(box, 'p', 'You cannot change your vote after submitting.');
    button(box, 'Submit my ballot', () => {
      positions().forEach(p => choices[p].votes++);
      voted.add(user.reg);
      reviewing = false;
    });
    button(box, 'Go back', () => { reviewing = false; });
    return;
  }
  positions().forEach(position => {
    add(area, 'h3', position);
    const grid = add(area, 'div', '', 'grid');
    standing(position).forEach(c => {
      const chosen = choices[position] === c;
      const card = add(grid, 'div', '', chosen ? 'candidate chosen' : 'candidate');
      face(card, c);
      add(card, 'h3', c.name);
      add(card, 'small', position);
      add(card, 'p', c.bio || '');
      button(card, chosen ? 'Selected ✓' : 'Select candidate', () => { choices[position] = c; });
    });
  });
  button(area, 'Review my ballot', () => {
    if (positions().every(p => choices[p])) reviewing = true;
    else say('Choose a candidate for every position first.');
    $('msg').scrollIntoView({ block: 'center' });
  });
}

function showResults(area) {
  add(area, 'p', `Official results. ${voted.size} ballot(s) submitted.`);
  const grid = add(area, 'div', '', 'grid');
  positions().forEach(position => {
    const list = standing(position);
    const top = Math.max(...list.map(c => c.votes));
    const best = list.filter(c => c.votes === top);
    const card = add(grid, 'div', '', 'candidate winner');
    add(card, 'small', position);
    if (!top) return add(card, 'h3', 'No votes');
    if (best.length > 1) return add(card, 'h3', 'Tie: run-off needed');
    face(card, best[0]);
    add(card, 'h3', `🏆 ${best[0].name}`);
    add(card, 'p', `${top} vote(s)`);
  });
}

/* ADMIN: statistics and controls */
function showAdmin() {
  const area = $('manage');
  area.replaceChildren();
  const eligible = accounts.filter(a => a.role !== 'Admin').length;
  add(area, 'p', `Status: ${stage} | Eligible voters: ${eligible} | Ballots: ${voted.size} | Turnout: ${Math.round(voted.size / eligible * 100)}%`);
  candidates.forEach(c => {
    const row = add(area, 'p', `${c.position}: ${c.name} (${c.votes} votes) `);
    if (stage !== 'setup') return;
    button(row, 'Edit', () => {
      $('cname').value = c.name;
      $('position').value = c.position;
      $('bio').value = c.bio || '';
      $('candidate').dataset.edit = candidates.indexOf(c);
    });
    button(row, 'Remove', () => { candidates = candidates.filter(x => x !== c); });
  });
  if (stage === 'setup' && candidates.length) button(area, 'Open ballot', () => { stage = 'open'; });
  if (stage === 'open') button(area, 'Close ballot', () => { stage = 'closed'; });
  if (stage === 'closed') button(area, 'Publish results', () => { stage = 'published'; });
  if (stage === 'closed' || stage === 'published') button(area, 'New election', () => {
    stage = 'setup'; choices = {}; voted = new Set(); candidates = [];
  });
  $('candidate').hidden = stage !== 'setup';
}

function show() {
  $('login').hidden = !!user;
  $('who').hidden = !user;
  if (user) $('who').firstElementChild.textContent = `Logged in as ${user.role} (${user.reg})`;
  $('post').hidden = !user || user.role === 'Member';
  $('admin').hidden = !user || user.role !== 'Admin';
  $('postButton').textContent = editing ? 'Save changes' : 'Publish';
  showNews();
  showElection();
  showAdmin();
}

/* FORMS */
$('login').onsubmit = e => {
  e.preventDefault();
  const reg = $('reg').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
  user = accounts.find(a => a.reg === reg && a.password === $('pass').value) || null;
  say(user ? '' : 'Wrong registration number or password.');
  e.target.reset();
  show();
};
$('logout').onclick = () => {
  user = null; editing = null; choices = {}; reviewing = false;
  $('post').reset(); say(''); show();
};
$('post').onsubmit = e => {
  e.preventDefault();
  if (!user || user.role === 'Member') return;
  const data = { title: $('title').value, category: $('category').value, body: $('body').value };
  if (editing) Object.assign(editing, data);
  else posts.unshift({ ...data, author: user.reg, date: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) });
  editing = null;
  e.target.reset();
  show();
};
$('candidate').onsubmit = e => {
  e.preventDefault();
  const old = candidates[e.target.dataset.edit];
  const file = $('photo').files[0];
  const data = { name: $('cname').value.trim(), position: $('position').value.trim(), bio: $('bio').value,
    photo: file ? URL.createObjectURL(file) : old && old.photo, votes: 0 };
  if (old) Object.assign(old, data);
  else candidates.push(data);
  delete e.target.dataset.edit;
  e.target.reset();
  show();
};
show();
