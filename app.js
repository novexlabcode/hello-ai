{
const app = document.getElementById('app');
const img = (n, cls = '', alt = '') => `<img src="img/${n}.webp" class="${cls}" alt="${alt}">`;
const store = {
  get: k => { try { return JSON.parse(localStorage.getItem('hello-ai-' + k)); } catch { return null; } },
  set: (k, v) => { try { localStorage.setItem('hello-ai-' + k, JSON.stringify(v)); } catch {} }
};
let done = store.get('done') || [];
const canTalk = 'speechSynthesis' in window;
function speak(t) {
  if (!canTalk) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(t); u.lang = 'en-US'; u.rate = .9; u.pitch = 1.15;
  speechSynthesis.speak(u);
}

// addresses: #home, #home-notes, #family, #family-notes ...
const here = () => {
  const h = location.hash.slice(1), grown = h.endsWith('-notes'), id = h.replace(/-notes$/, '');
  return { grown, lesson: LESSONS.find(l => l.id === id) };
};
const link = (id, grown) => '#' + id + (grown ? '-notes' : '');
let lastSide = null;

function show() {
  if (canTalk) speechSynthesis.cancel();
  const { grown, lesson } = here();
  document.body.classList.toggle('grown', grown);
  document.getElementById('side-kids').setAttribute('aria-pressed', !grown);
  document.getElementById('side-grown').setAttribute('aria-pressed', grown);
  document.querySelector('.logo').href = link('home', grown);
  if (!lesson) home(grown); else if (grown) notes(lesson); else play(lesson);
  document.title = (lesson ? (grown ? lesson.grown : lesson.kids).title + ' · ' : '') + 'Hello, AI!';
  if (lastSide !== null && lastSide !== grown) {
    app.classList.remove('turn'); void app.offsetWidth; app.classList.add('turn');
  }
  if (lastSide !== null) { scrollTo(0, 0); app.focus({ preventScroll: true }); }
  lastSide = grown;
}
app.addEventListener('animationend', e => e.target === app && app.classList.remove('turn'));
const flipTo = grown => { const { lesson } = here(); location.hash = link(lesson ? lesson.id : 'home', grown); };
document.getElementById('side-kids').onclick = () => flipTo(false);
document.getElementById('side-grown').onclick = () => flipTo(true);

function home(grown) {
  app.innerHTML = `<section class="hero"><div class="wrap">
    <div class="words"><h1>Hello, AI!</h1><p class="say">${grown ? 'The same ideas, ready for an interview.' : 'Hi, I’m Robo! Let’s play and find out how AI works.'}</p></div>
    ${img(grown ? 'word' : 'wave', 'bot', 'Robo, a round white robot')}</div></section>
  <section class="doors"><div class="wrap"><h2>${grown ? 'Pick a topic' : 'Pick a game'}</h2><div class="grid">${LESSONS.map(l => {
    const s = grown ? l.grown : l.kids;
    return `<a class="door" href="${link(l.id, grown)}"><div class="pic ${l.color}">${img(l.art)}</div>
      <div class="txt"><h3>${s.title}</h3><p>${grown ? s.question : s.intro}</p></div>${!grown && done.includes(l.id) ? img('star', 'done', 'Finished') : ''}</a>`;
  }).join('')}</div></div></section>`;
}

function notes(l) {
  const g = l.grown, next = LESSONS[(LESSONS.indexOf(l) + 1) % LESSONS.length];
  app.innerHTML = `<section class="notes"><div class="wrap"><div class="top"><a class="btn" href="#home-notes">All topics</a></div>
  <article class="sheet"><div class="head"><div><h1>${g.title}</h1><p class="q">${g.question}</p></div>${img(l.art)}</div>
    <h2>My answer</h2><p class="answer">${g.answer}</p>
    <h2>Words to know</h2><dl>${g.terms.map(([a, b]) => `<dt>${a}</dt><dd>${b}.</dd>`).join('')}</dl>
    <h2>Easy mistake</h2><p>${g.trap}</p>
    <h2>If they ask: ${g.follow[0]}</h2><p>${g.follow[1]}</p>
    <h2>Explain it to a five-year-old</h2><p>${l.kids.learned}</p>
    <div class="foot"><a class="btn go" href="${link(l.id)}">Flip to the kids’ game</a><a class="btn" href="${link(next.id, true)}">Next: ${next.grown.title}</a></div>
  </article></div></section>`;
}

function play(l) {
  const k = l.kids;
  app.innerHTML = `<section class="play ${l.color}"><div class="wrap"><div class="top"><a class="btn" href="#home">All games</a>
    ${canTalk ? '<button type="button" id="read">Read to me</button>' : ''}</div>
    <h1>${k.title}</h1><p class="intro">${k.intro}</p><div id="stage" aria-live="polite"></div></div></section>`;
  const stage = document.getElementById('stage');
  let line = k.intro;
  const read = document.getElementById('read');
  if (read) read.onclick = () => speak(line);
  const api = {
    stage, k,
    line: t => { line = t; },
    dots: (n, total) => `<div class="dots" role="img" aria-label="${n} of ${total} done">${Array.from({ length: total }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</div>`,
    win: () => {
      if (!done.includes(l.id)) { done = [...done, l.id]; store.set('done', done); }
      const next = LESSONS.find(x => !done.includes(x.id)) || LESSONS[(LESSONS.indexOf(l) + 1) % LESSONS.length];
      line = k.learned;
      document.querySelector('.intro').hidden = true;
      stage.innerHTML = `<div class="win">${k.game === 'family' ? `<div class="phone"><div>${img('wave')}</div></div>` : img('yay')}<h2>You did it!</h2><p>${k.learned}</p>
        <div class="opts"><a class="btn go" href="${link(next.id)}">Next game</a><button type="button" id="again">Play again</button><a class="btn" href="${link(l.id, true)}">Grown-up side</a></div></div>`;
      document.getElementById('again').onclick = () => play(l);
    }
  };
  games[k.game](api);
}
const wrong = b => { b.classList.add('shake', 'nope'); b.disabled = true; };
const mixed = (a, n) => a.map((_, i) => a[(i + n) % a.length]);

const games = {
  family({ stage, k, line, dots, win }) {
    let n = 0;
    (function round() {
      if (n === k.jobs.length) return win();
      const [job, who] = k.jobs[n];
      line(job + ' Who can help?');
      stage.innerHTML = `<div class="talk">${img('kid', '', 'A child with a magnifying glass')}<p class="say" id="job">${job}</p></div>
        <div class="friends">${k.friends.map(f => `<button type="button" data-id="${f.id}">${img(f.id)}${f.name}</button>`).join('')}</div><p class="note" id="msg"></p>${dots(n, k.jobs.length)}`;
      stage.querySelectorAll('.friends button').forEach(b => b.onclick = () => {
        const f = k.friends.find(x => x.id === b.dataset.id), msg = document.getElementById('msg');
        if (f.id !== who) { wrong(b); msg.textContent = `${f.hint} Try another friend.`; line(msg.textContent); return; }
        b.classList.add('good'); stage.querySelectorAll('.friends button').forEach(x => x.disabled = true);
        msg.innerHTML = `Yes! ${f.hint}<br><button type="button" class="go" id="next">Next</button>`; line('Yes! ' + f.hint);
        document.querySelector('.dots').children[n].className = 'on'; n++;
        const nx = document.getElementById('next'); nx.onclick = round; nx.focus({ preventScroll: true });
        nx.scrollIntoView({ block: 'nearest' });
      });
    })();
  },
  guess({ stage, k, line, dots, win }) {
    let n = 0;
    (function round() {
      if (n === k.rounds.length) return win();
      const r = k.rounds[n];
      line(r.say + '... what comes next?');
      stage.innerHTML = `<div class="talk">${img('think', '', 'Robo thinking')}<p class="say">${r.say} <span class="blank">?</span></p></div>
        <div id="pick" class="opts">${mixed(r.options, n + 1).map(o => `<button type="button">${o[0]}</button>`).join('')}</div>${dots(n, k.rounds.length)}`;
      stage.querySelectorAll('#pick button').forEach(b => b.onclick = () => {
        stage.querySelector('.blank').textContent = b.textContent;
        stage.querySelector('.talk img').src = 'img/yay.webp';
        line(`You said ${b.textContent}. ${r.after}`);
        const box = document.getElementById('pick'); box.className = '';
        box.innerHTML = `<div class="bars"><h2>Robo’s guesses</h2>${r.options.map(o => `<div class="bar"><span>${o[0]}</span><div><b style="width:${o[1]}%"></b></div></div>`).join('')}</div><p class="note">${r.after}</p><button type="button" class="go" id="next">Next</button>`;
        n++; stage.querySelector('.dots').children[n - 1].className = 'on';
        const nx = document.getElementById('next'); nx.onclick = round; nx.focus({ preventScroll: true });
      });
    })();
  },
  sort({ stage, k, line, dots, win }) {
    let n = 0;
    (function round() {
      if (n === k.rounds.length) return win();
      const [say, ans, after] = k.rounds[n];
      line(say + ' ' + k.choices.join(' Or, '));
      stage.innerHTML = `<div class="talk">${img('wave', '', 'Robo talking')}<p class="say">${say}</p></div>
        <div id="pick" class="opts">${k.choices.map((c, i) => `<button type="button" data-i="${i}">${c}</button>`).join('')}</div><p class="note" id="msg"></p>${dots(n, k.rounds.length)}`;
      stage.querySelectorAll('#pick button').forEach(b => b.onclick = () => {
        const msg = document.getElementById('msg');
        if (+b.dataset.i !== ans) { wrong(b); msg.textContent = 'Hmm, think again!'; line('Hmm, think again!'); return; }
        b.classList.add('good'); stage.querySelectorAll('#pick button').forEach(x => x.disabled = true);
        stage.querySelector('.talk img').src = `img/${k.choices[0].startsWith('Yes') && ans ? 'oops' : 'yay'}.webp`;
        msg.innerHTML = `${after}<br><br><button type="button" class="go" id="next">Next</button>`; line(after);
        n++; stage.querySelector('.dots').children[n - 1].className = 'on';
        const nx = document.getElementById('next'); nx.onclick = round; nx.focus({ preventScroll: true });
      });
    })();
  },
  backpack({ stage, k, line, win }) {
    let bag = [], told = new Set(), retold = false;
    stage.innerHTML = `<div class="pack"><div><p class="say" id="talk">What do you love?</p>${img('bot', 'bot', 'Robo')}</div>
      <div class="bag">${img('packback', 'back')}<div class="in"></div>${img('packfront', 'front', 'A pink backpack')}</div></div>
      <div class="shelf">${k.toys.map(([a, name]) => `<button type="button" data-a="${a}">${img(a)}${name}</button>`).join('')}</div>
      <p class="note" id="msg">The backpack holds ${k.size} toys.</p><div id="end"></div>`;
    const talk = document.getElementById('talk'), msg = document.getElementById('msg'), bot = stage.querySelector('.bot');
    const name = a => k.toys.find(t => t[0] === a)[1];
    stage.querySelectorAll('.shelf button').forEach(b => b.onclick = () => {
      const a = b.dataset.a; let say, face = 'yay', gone;
      if (bag.includes(a)) say = `I know about your ${name(a)}! It’s in my backpack.`;
      else {
        const again = told.has(a);
        bag.push(a); told.add(a);
        if (bag.length > k.size) gone = bag.shift();
        say = again ? `What ${name(a)}? Oh, you told me again. Got it!` : `You love your ${name(a)}? Got it!`;
        if (again) retold = true;
        if (gone) { face = 'oops'; say += ` Oops! Bye, ${name(gone)}!`; }
        stage.querySelector('.in').innerHTML = bag.map(x => img(x)).join('');
        stage.querySelector('.bye')?.remove();
        if (gone) stage.querySelector('.bag').insertAdjacentHTML('beforeend', img(gone === 'teddy' ? 'sad' : gone, 'bye'));
        stage.querySelectorAll('.shelf button').forEach(x => x.classList.toggle('in', bag.includes(x.dataset.a)));
      }
      talk.textContent = say; bot.src = `img/${face}.webp`; line(say);
      const lost = [...told].filter(x => !bag.includes(x));
      msg.textContent = retold ? 'You told Robo again, and now it knows!' : lost.length ? `Robo forgot ${lost.map(name).join(' and ')}. Tap to tell Robo again!` : bag.length === k.size ? 'The backpack is full. What happens if you add one more?' : `Room for ${k.size - bag.length} more.`;
      if (retold && !document.getElementById('next')) {
        document.getElementById('end').innerHTML = '<button type="button" class="go" id="next">I get it!</button>';
        document.getElementById('next').onclick = win;
      }
    });
  }
};
addEventListener('hashchange', show);
show();
}
