// To receive enquiries through a form service (Formspree or similar), paste its
// address between the quotes. While this is empty, the form opens the visitor's
// own email app with the enquiry already written, so nothing is ever lost.
const FORM_ADDRESS = '';
const EMAIL = 'mike@combatsportstours.com';

{
  // Mobile menu
  const burger = document.querySelector('.burger');
  const nav = document.querySelector('.nav');
  const setMenu = open => {
    nav.classList.toggle('on', open);
    burger.setAttribute('aria-expanded', open);
    burger.textContent = open ? 'Close' : 'Menu';
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('on')));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.classList.contains('on')) { setMenu(false); burger.focus(); }
  });
  document.addEventListener('click', e => { if (!e.target.closest('.bar')) setMenu(false); });
}

{
  // The phone bar at the bottom steps aside while the same buttons are on screen
  const bar = document.querySelector('.callbar');
  const same = document.querySelector('.hero .acts, .urgent .bignum, .mic .acts');
  if (same) {
    new IntersectionObserver(([seen]) => bar.classList.toggle('away', seen.isIntersecting), { rootMargin: '0px 0px -84px', threshold: .6 }).observe(same);
  }
}

{
  // The ropes: brush one with a finger or the mouse and it springs back
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const ropes = [...document.querySelectorAll('.rope')].map(el => {
    const svg = document.createElementNS(NS, 'svg');
    // shadow side, body, light edge
    const lines = [['#a87a0c', 12, 0], ['#ffd23f', 9, -1.5], ['#fff0b3', 2, -4]].map(([stroke, width, dy]) => {
      const p = document.createElementNS(NS, 'path');
      for (const [k, v] of Object.entries({ fill: 'none', stroke, 'stroke-width': width, transform: `translate(0 ${dy})` })) p.setAttribute(k, v);
      svg.append(p);
      return p;
    });
    el.append(svg);
    el.classList.add('live');
    const rope = { el, x: 0, bend: 0, speed: 0, moving: false };
    rope.draw = () => {
      const w = el.clientWidth, x = Math.min(Math.max(rope.x || w / 2, w * .06), w * .94), y = 60 + rope.bend;
      const d = `M-5 60C${x * .55} 60 ${x * .8} ${y} ${x} ${y}S${x + (w - x) * .45} 60 ${w + 5} 60`;
      for (const p of lines) p.setAttribute('d', d);
    };
    rope.step = () => {
      rope.speed = (rope.speed - rope.bend * .16) * .9;
      rope.bend += rope.speed;
      if (Math.abs(rope.bend) + Math.abs(rope.speed) < .15) { rope.bend = rope.speed = 0; rope.moving = false; }
      rope.draw();
      if (rope.moving) requestAnimationFrame(rope.step);
    };
    rope.pluck = (x, force) => {
      rope.x = x;
      rope.speed = Math.max(-11, Math.min(11, force));
      if (!rope.moving) { rope.moving = true; requestAnimationFrame(rope.step); }
    };
    new ResizeObserver(rope.draw).observe(el);
    return rope;
  });
  if (!still) {
    let last = null;
    const touch = e => {
      for (const rope of ropes) {
        const box = rope.el.getBoundingClientRect(), mid = box.top + 6;
        if (last !== null && (last - mid) * (e.clientY - mid) <= 0 && last !== e.clientY) rope.pluck(e.clientX, (e.clientY - last) * .8 || 5);
      }
      last = e.clientY;
    };
    addEventListener('pointermove', touch, { passive: true });
    addEventListener('pointerdown', e => {
      last = e.clientY;
      for (const rope of ropes) if (Math.abs(rope.el.getBoundingClientRect().top + 6 - e.clientY) < 22) rope.pluck(e.clientX, 10);
    }, { passive: true });
    document.addEventListener('pointerleave', () => { last = null; });
  }
}

{
  // Hot seat: tough questions with a clock and a steadier way to answer
  const seat = document.getElementById('hot-seat');
  if (seat) {
    const sets = {
      sport: [
        ['Your player has been charged. Why did you pick them on Saturday?', 'Say what you knew on Saturday, and what you can’t discuss while it’s before the court. Give the one decision you’ve made since. Then stop.'],
        ['The crowds are getting smaller. Have the fans given up on you?', 'Don’t repeat “given up”. Admit the number, say what fans have told you, and name one thing you’re changing this season.'],
        ['Did you know about this before today?', 'Answer yes or no first. Everything after a dodge sounds like an excuse. Then say what you did when you found out.']
      ],
      charity: [
        ['How much of every dollar actually reaches the people you help?', 'Know the number and say it first. Then explain what the rest pays for, in one sentence, without apologising for it.'],
        ['Why should Parliament change the law for you?', 'Take “you” out of it. Name a person the current law failed, give one figure, and say exactly which words you want changed.'],
        ['A volunteer says you ignored their complaint. Did you?', 'Don’t argue with the volunteer on air. Say you take it seriously, what happens to a complaint now, and when they’ll hear from you.']
      ],
      business: [
        ['The project is late and over budget. Who is responsible?', 'If it’s you, say “I am”. It ends that line of questions. Then give the new date and what has changed to make it real.'],
        ['You’ve cut jobs. Did you take a pay cut too?', 'Give the straight answer, even if it’s no. Then talk about the people leaving and what you’re doing for them, not about you.'],
        ['Can you promise this won’t happen again?', 'Don’t promise what you can’t control. Say what you have already fixed, what you’re still checking, and when you’ll report back.']
      ]
    };
    const at = id => document.getElementById(id);
    const clock = seat.querySelector('.clock'), picks = [...seat.querySelectorAll('.picks button')];
    let set = 'sport', n = 0, timer;
    const reset = () => {
      clearTimeout(timer);
      clock.classList.remove('run');
      at('answer').hidden = true;
      at('start').textContent = 'Start 20 seconds';
      at('question').textContent = sets[set][n][0];
    };
    const reveal = () => {
      clearTimeout(timer);
      clock.classList.remove('run');
      at('start').textContent = 'Try it again';
      const title = document.createElement('b');
      title.textContent = 'A steadier way to answer';
      at('answer').replaceChildren(title, sets[set][n][1]);
      at('answer').hidden = false;
    };
    for (const b of picks) b.addEventListener('click', () => {
      set = b.dataset.set; n = 0;
      for (const o of picks) o.setAttribute('aria-pressed', o === b);
      reset();
    });
    at('next').addEventListener('click', () => { n = (n + 1) % sets[set].length; reset(); });
    at('show').addEventListener('click', reveal);
    at('start').addEventListener('click', () => {
      reset();
      void clock.offsetWidth; // restart the bar from full
      clock.classList.add('run');
      at('start').textContent = 'Answer out loud…';
      timer = setTimeout(reveal, 20000);
    });
  }
}

{
  // Crisis page: turn "hour four" into a real time, counting from now
  const marks = document.querySelectorAll('[data-hours]');
  if (marks.length) {
    const tell = () => {
      const now = new Date();
      for (const m of marks) {
        const due = new Date(now.getTime() + m.dataset.hours * 36e5);
        const days = new Date(due).setHours(0, 0, 0, 0) !== new Date(now).setHours(0, 0, 0, 0);
        const time = due.toLocaleTimeString('en-NZ', { hour: 'numeric', minute: '2-digit', hour12: true }).replace(/\s/g, '\u00a0');
        m.textContent = (m.tagName === 'TIME' ? 'From now, that’s ' : '') + time + (days ? ' tomorrow' : '');
      }
    };
    tell();
    setInterval(tell, 30000);
  }
}

{
  // Holding statement builder. Everything stays in the page
  const form = document.getElementById('holding');
  if (form) {
    const out = document.getElementById('statement'), copy = document.getElementById('copy-statement');
    const get = id => document.getElementById('h-' + id).value.trim().replace(/[.\s]+$/, '');
    const care = {
      hurt: 'Our first concern is for the people who have been hurt, and their families.',
      upset: 'We know people are upset and worried, and we are taking this seriously.',
      unknown: 'We are still finding out who has been affected, and we are taking this seriously.'
    };
    const make = () => {
      const parts = [
        `${get('org') || 'Our organisation'} is aware of ${get('what') || 'an incident'}.`,
        care[document.getElementById('h-care').value],
        `Right now we are ${get('do') || 'establishing the facts'}. We don’t have all the answers yet, and we won’t guess.`,
        `We will give an update ${get('when') || 'as soon as we can'}.`,
        get('who')
      ].filter(Boolean);
      out.replaceChildren(...parts.map(t => { const p = document.createElement('p'); p.textContent = t; return p; }));
    };
    form.addEventListener('input', make);
    form.addEventListener('submit', e => e.preventDefault());
    make();
    copy.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText([...out.children].map(p => p.textContent).join('\n\n'));
        copy.textContent = 'Copied';
      } catch {
        getSelection().selectAllChildren(out);
        copy.textContent = 'Selected';
      }
      setTimeout(() => { copy.textContent = 'Copy statement'; }, 2200);
    });
  }
}

{
  // Copy buttons beside the phone number and email addresses
  for (const button of document.querySelectorAll('.copy')) {
    button.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(button.dataset.copy);
        button.textContent = 'Copied';
      } catch {
        // Copying was blocked, so select the text for the visitor instead
        getSelection().selectAllChildren(button.closest('li').querySelector('a'));
        button.textContent = 'Selected';
      }
      setTimeout(() => { button.textContent = 'Copy'; }, 2200);
    });
  }
}

{
  // Enquiry form
  const form = document.getElementById('enquiry');
  if (form) {
    const status = document.getElementById('status');
    const button = form.querySelector('button');
    const box = key => document.getElementById(key);
    const get = key => form.elements[key].value.trim();
    const checks = {
      need: v => v ? '' : 'Please choose one. “Not sure yet” is fine.',
      name: v => v ? '' : 'Please enter your name.',
      email: v => !v ? 'Please enter your email address.'
        : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '' : 'That email address looks incomplete. Please check it.'
    };
    const check = key => {
      const message = checks[key](get(key));
      box(key + '-error').textContent = message;
      box(key).setAttribute('aria-invalid', message ? 'true' : 'false');
      return !message;
    };
    for (const key in checks) {
      box(key).addEventListener('focusout', () => { if (get(key)) check(key); });
      box(key).addEventListener('input', () => { if (box(key).getAttribute('aria-invalid') === 'true') check(key); });
    }

    // Keep what was typed if the visitor looks at another page and comes back.
    // It stays on their own device and is cleared when the tab closes.
    const typed = ['need', 'name', 'email', 'phone', 'message'];
    const KEY = 'enquiry-draft';
    try {
      const draft = JSON.parse(sessionStorage.getItem(KEY) || '{}');
      for (const key of typed) if (draft[key]) form.elements[key].value = draft[key];
    } catch {}
    const save = () => {
      try { sessionStorage.setItem(KEY, JSON.stringify(Object.fromEntries(typed.map(key => [key, get(key)])))); } catch {}
    };
    form.addEventListener('input', save);

    // Someone in trouble should ring, not wait for a reply
    const rush = () => { box('rush').hidden = !box('need-crisis').checked; };
    form.addEventListener('change', rush);

    // A link such as contact.html#need-crisis arrives with that option chosen
    const preselect = () => {
      const option = /^#need-\w+$/.test(location.hash) && document.querySelector(location.hash);
      if (option) { option.checked = true; save(); }
      rush();
    };
    preselect();
    addEventListener('hashchange', preselect);

    const say = (text, bad) => {
      status.className = bad ? 'bad' : '';
      status.textContent = text;
      status.focus();
    };

    form.addEventListener('submit', async e => {
      e.preventDefault();
      const wrong = Object.keys(checks).filter(key => !check(key));
      if (wrong.length) {
        (wrong[0] === 'need' ? form.querySelector('[name=need]') : box(wrong[0])).focus();
        box(wrong[0]).scrollIntoView({ block: 'center' });
        return;
      }
      if (form.elements.website.value) return; // filled only by spam bots

      if (!FORM_ADDRESS) {
        const body = [
          'Name: ' + get('name'),
          'Email: ' + get('email'),
          get('phone') ? 'Phone: ' + get('phone') : null,
          'Help needed: ' + get('need'),
          '', get('message')
        ].filter(line => line !== null).join('\r\n');
        location.href = 'mailto:' + EMAIL + '?subject=' + encodeURIComponent('Website enquiry: ' + get('need')) + '&body=' + encodeURIComponent(body);
        say('Your email app should now be open with your enquiry written out. Press send there to finish. If nothing opened, email ' + EMAIL + ' or call +64 21 608 904.');
        return;
      }

      button.disabled = true;
      button.textContent = 'Sending…';
      try {
        const data = new FormData(form);
        data.delete('website');
        const reply = await fetch(FORM_ADDRESS, { method: 'POST', body: data, headers: { Accept: 'application/json' } });
        if (!reply.ok) throw new Error(reply.status);
        try { sessionStorage.removeItem(KEY); } catch {}
        form.reset();
        form.hidden = true;
        say('Thanks for your message. Mike will be in touch within 24 hours.');
      } catch {
        say('Your enquiry didn’t send. Please try again, or call +64 21 608 904 or email ' + EMAIL + '.', true);
      }
      button.disabled = false;
      button.textContent = 'Send to Mike';
    });
  }
}
