'use strict';
const one = selector => document.querySelector(selector);
const many = selector => Array.from(document.querySelectorAll(selector));
const compact = matchMedia('(max-width:880px)');
const still = matchMedia('(prefers-reduced-motion: reduce)');

function navigation() {
  const menu = one('.menu');
  const nav = one('.nav');
  function open(value) {
    if (value) requestAnimationFrame(() => nav.querySelector('a').focus({preventScroll:true}));
    menu.setAttribute('aria-expanded', String(value));
    menu.setAttribute('aria-label', value ? 'Close menu' : 'Open menu');
    nav.classList.toggle('open', value);
  }
  function resize() {
    menu.hidden = !compact.matches;
    open(false);
  }
  one('.top').classList.add('enhanced');
  menu.addEventListener('click', () => open(!nav.classList.contains('open')));
  document.addEventListener('click', event => {
    if (!menu.contains(event.target)) open(false);
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav.classList.contains('open')) {
      open(false);
      menu.focus();
    }
  });
  compact.addEventListener('change', resize);
  resize();
}

function archive() {
  const gallery = one('.gallery');
  const stage = one('.stage');
  const deck = one('.deck');
  const title = one('#deck-title');
  const planes = many('.plane');
  const count = planes.length;
  const arrow = title.querySelector('svg');
  let current = 0;
  let pointer;
  function show(n) {
    current = (n + count) % count;
    planes.forEach((p, i) => {
      const depth = (i - current + count) % count;
      for (let j = 0; j < count; j++) p.classList.toggle('depth' + j, j === depth);
      p.setAttribute('aria-hidden', String(depth !== 0));
    });
    const info = planes[current].dataset;
    one('.counter').textContent = String(current + 1).padStart(2, '0') + ' / ' + String(count).padStart(2, '0');
    title.href = info.url;
    title.firstChild.textContent = (current ? info.name : 'Selected projects') + ' ';
    arrow.style.transform = current ? 'rotate(-135deg)' : 'none';
  }
  one('#prev').addEventListener('click', () => show(current - 1));
  one('#next').addEventListener('click', () => show(current + 1));
  gallery.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      show(current + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  stage.addEventListener('pointerdown', e => {
    if (!e.isPrimary || e.button !== 0) return;
    pointer = {x:e.clientX, y:e.clientY, id:e.pointerId};
    stage.setPointerCapture(e.pointerId);
  });
  stage.addEventListener('pointercancel', () => {pointer = null});
  stage.addEventListener('pointerup', e => {
    if (pointer?.id !== e.pointerId) return;
    const x = e.clientX - pointer.x;
    const y = e.clientY - pointer.y;
    pointer = null;
    if (Math.abs(x) > Math.max(36, Math.abs(y))) show(current + (x < 0 ? 1 : -1));
    else if (Math.hypot(x,y) < 8) {
      if (current) title.click();
      else show(1);
    }
  });
  one('.deck-nav').hidden = false;
  let frame;
  function scroll() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = null;
      const top = gallery.getBoundingClientRect().top;
      const shift = still.matches ? 0 : Math.max(-18,Math.min(0,top*.09));
      deck.style.setProperty('--drift',shift+'px');
    });
  }
  addEventListener('scroll',scroll,{passive:true});
  still.addEventListener('change',scroll);
  scroll();
}

function workFilter() {
  const buttons = many('[data-role]');
  const items = many('.item');
  const catalog = one('.catalog');
  function apply(role) {
    const group = Math.max(0,buttons.findIndex(button => button.dataset.role === role));
    const rank = item => item.dataset.rank.split(' ')[group];
    const sorted = items.slice().sort((a,b) => (rank(a)==='-' ? 99 : Number(rank(a))) - (rank(b)==='-' ? 99 : Number(rank(b))));
    let amount = 0;
    for (const item of sorted) {
      const assigned = rank(item);
      const link = new URL(item.href);
      if (group) link.searchParams.set('role',buttons[group].dataset.role);
      else link.searchParams.delete('role');
      item.href = link.href;
      item.hidden = assigned === '-';
      if (!item.hidden) amount++;
      item.classList.toggle('featured',Number(assigned) < 3);
      catalog.append(item);
    }
    one('#count').textContent = String(amount).padStart(2,'0')+' projects';
    buttons.forEach((button,i) => button.setAttribute('aria-pressed',String(group === i)));
  }
  buttons.forEach(button => button.addEventListener('click', () => {
    const role = button.dataset.role;
    const url = new URL(location.href);
    if (role === 'all') url.searchParams.delete('role');
    else url.searchParams.set('role',role);
    url.hash = 'work';
    history.replaceState(null,'',url);
    apply(role);
  }));
  one('.filters').hidden = false;
  apply(new URL(location.href).searchParams.get('role'));
}

function examples() {
  const outcome = one('.outcome');
  one('.demo').hidden = false;
  one('.try').hidden = false;
  const budget = one('#budget');
  const crash = one('#crash');
  const score = one('#score');
  if (budget) {
    const approve = one('#approve');
    const money = n => '₹'+n.toLocaleString('en-IN');
    let approved = false;
    function review() {
      const amount = budget.valueAsNumber;
      const pct = (amount-1000)/10;
      one('#delta').value = money(amount)+' per day · '+(pct>0?'+':'')+pct+'%';
      approve.textContent = approved ? 'Reset example' : 'Approve in demo';
      approve.disabled = pct === 0;
      outcome.textContent = approved
        ? 'Approved in this example. The simulated account reports '+money(amount)+' per day. No live campaign was changed.'
        : pct === 0 ? 'The budget is unchanged. Move the slider to propose a different amount.'
        : 'Pending review. This would '+(pct>0?'add ':'remove ')+money(Math.abs(amount-1000))+' per day for Ripple Room.';
    }
    budget.addEventListener('input', () => { approved = false; review(); });
    approve.addEventListener('click', () => {
      if (approved) budget.value = 1200;
      approved = !approved;
      review();
    });
    review();
  }
  if (crash) {
    const retry = one('#retry');
    let resumed = false;
    function draw() {
      const stop = crash.valueAsNumber;
      const checkpoint = stop - (stop % 2);
      one('#page').value = stop;
      many('.pages span').forEach((page,i) => {
        page.className = i < checkpoint ? 'saved' : resumed ? 'replayed' : i < stop ? 'partial' : '';
      });
      retry.textContent = resumed ? 'Replay interruption' : 'Resume sync';
      const saved = checkpoint ? 'Saved through page '+checkpoint+'. ' : 'No checkpoint saved yet. ';
      const repeated = stop === checkpoint ? 'No pages needed replaying.' : 'Page '+stop+' was replayed because it had no checkpoint.';
      outcome.textContent = resumed ? 'All 8 pages complete. '+repeated : saved+'The retry will start at page '+(checkpoint+1)+'.';
    }
    crash.addEventListener('input', () => {resumed = false; draw();});
    retry.addEventListener('click', () => {resumed = !resumed; draw();});
    draw();
  }
  if (score) {
    const citation = one('#citation');
    function check() {
      const value = score.valueAsNumber/100;
      one('#cosine').value = value.toFixed(2);
      citation.disabled = value < .45;
      outcome.textContent = value < .45 ? 'Declined before generation. The best match falls below the 0.45 threshold.'
        : citation.value === '3' ? 'Declined after generation. E3 does not appear in the passages the model received.'
        : 'Both example checks pass. E'+citation.value+' was retrieved. Whether the passage supports the claim still needs evaluation.';
    }
    score.addEventListener('input',check);
    citation.addEventListener('change',check);
    check();
  }
}

navigation();
const selectedRole = new URL(location.href).searchParams.get('role');
if (['sde','fde','ai'].includes(selectedRole) && one('.reader')) {
  many('a[href="./#work"]').forEach(a => a.href = './?role='+selectedRole+'#work');
}
if (one('.gallery')) {
  archive();
  workFilter();
  if ('IntersectionObserver' in window && !still.matches) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('shown');
          observer.unobserve(entry.target);
        }
      });
    });
    many('[data-reveal],.catalog,.stats').forEach(section => observer.observe(section));
  }
}
if (one('.demo')) examples();
