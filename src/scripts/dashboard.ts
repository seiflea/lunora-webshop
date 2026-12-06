type Meta = { id: string; name: string; from: number; to: number };

declare global {
  interface Window { __phases: Meta[]; __cycleLength: number }
}

export function initDashboard() {
  const phases = window.__phases;
  const len = window.__cycleLength;
  const $ = <T extends Element>(s: string) => document.querySelector<T>(s);

  // --- Name aus (gemocktem) Login
  const name = localStorage.getItem('pt-user');
  if (name) document.querySelectorAll('[data-username]').forEach((el) => (el.textContent = name));

  // --- Zyklustag / Phase
  const live = $('#phase-live')!;
  const marker = $<SVGGElement>('#ring-marker')!;
  const ring = $<SVGSVGElement>('#ring')!;
  const jumps = [...document.querySelectorAll<HTMLButtonElement>('[data-jump]')];
  let currentPhase = '';
  let currentDay = 3;

  const setDay = (day: number, announce = true, persist = true) => {
    day = Math.max(1, Math.min(len, Math.round(day)));
    currentDay = day;
    const p = phases.find((x) => day >= x.from && day <= x.to) ?? phases[0];
    marker.setAttribute('aria-valuenow', String(day));
    marker.setAttribute('aria-valuetext', `Tag ${day}, ${p.name}`);
    jumps.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.jumpPhase === p.id)));
    $('[data-phase-name]')!.textContent = p.name;
    $('[data-phase-days]')!.textContent = `Tag ${day} von ${len}`;
    marker.style.transform = `rotate(${((day - 0.5) / len) * 360}deg)`;
    document.querySelectorAll<SVGElement>('[data-arc]').forEach((a) =>
      (a.style.opacity = a.dataset.arc === p.id ? '1' : '0.3'));
    if (p.id !== currentPhase) {
      document.querySelectorAll<HTMLElement>('[data-phase-panel]').forEach((el) =>
        (el.hidden = el.dataset.phasePanel !== p.id));
      currentPhase = p.id;
      // kurz verzögert, damit NVDA die Ansage nicht mit „Umschalter gedrückt“ des Buttons verschluckt
      if (announce) {
        live.textContent = '';
        setTimeout(() => (live.textContent = `Aktuelle Phase: ${p.name}`), 400);
      }
      document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((c) => carousels.get(c)?.());
    }
    if (persist) localStorage.setItem('pt-day', String(day));
  };

  // Phase per Button wählen (Alternative zum Ziehen, WCAG 2.5.7)
  jumps.forEach((b) => b.addEventListener('click', () => setDay(Number(b.dataset.jump))));

  // Marker am Ring ziehen oder auf den Ring klicken
  const dayFromPointer = (e: PointerEvent) => {
    const r = ring.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2);
    const dy = e.clientY - (r.top + r.height / 2);
    let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90; // 0° = oben
    if (deg < 0) deg += 360;
    return Math.floor((deg / 360) * len) + 1;
  };
  const onRing = (e: PointerEvent) => {
    const r = ring.getBoundingClientRect();
    const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) / (r.width / 280);
    return d > 85 && d < 145; // Ring-Radius 120 im viewBox-Maß
  };
  // WCAG 2.5.2 (Abbrechen einer Zeigereingabe):
  //  - pointerdown löst noch nichts aus
  //  - beim Ziehen gibt es nur eine Vorschau (wird nicht gespeichert)
  //  - übernommen wird erst beim Loslassen auf dem Ring
  //  - Loslassen außerhalb des Rings, Abbruch der Berührung oder Escape stellt den alten Tag wieder her
  let drag: { id: number; startDay: number; x: number; y: number; moved: boolean } | null = null;
  ring.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    if (!onRing(e) && !(e.target as Element).closest('#ring-marker')) return;
    drag = { id: e.pointerId, startDay: currentDay, x: e.clientX, y: e.clientY, moved: false };
    try { ring.setPointerCapture(e.pointerId); } catch { /* z. B. synthetische Events */ }
  });
  ring.addEventListener('pointermove', (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 4) return;
    drag.moved = true;
    marker.classList.add('dragging');
    setDay(dayFromPointer(e), false, false); // nur Vorschau
  });
  const endDrag = (commit: boolean, e?: PointerEvent) => {
    if (!drag) return;
    const d = drag;
    drag = null;
    marker.classList.remove('dragging');
    if (ring.hasPointerCapture(d.id)) ring.releasePointerCapture(d.id);
    if (commit && e && onRing(e)) setDay(dayFromPointer(e)); // erst jetzt übernehmen
    else setDay(d.startDay, false);                          // abgebrochen → zurück
  };
  ring.addEventListener('pointerup', (e) => endDrag(true, e));
  ring.addEventListener('pointercancel', () => endDrag(false));
  ring.addEventListener('lostpointercapture', () => endDrag(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && drag) endDrag(false); });

  // Tastatur: Pfeile ±1 Tag, Bild auf/ab = nächste Phase, Pos1/Ende
  marker.addEventListener('keydown', (e) => {
    const idx = phases.findIndex((x) => currentDay >= x.from && currentDay <= x.to);
    const map: Record<string, number> = {
      ArrowRight: currentDay + 1, ArrowUp: currentDay + 1, ArrowLeft: currentDay - 1, ArrowDown: currentDay - 1,
      PageUp: phases[(idx + 1) % phases.length].from, PageDown: phases[(idx - 1 + phases.length) % phases.length].from,
      Home: 1, End: len,
    };
    if (e.key in map) { e.preventDefault(); setDay(map[e.key]); }
  });

  // --- Animation pausieren (WCAG 2.2.2) + reduced motion
  const toggle = $<HTMLButtonElement>('#motion-toggle')!;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let paused = reduce || localStorage.getItem('pt-motion') === 'off';
  const applyMotion = () => {
    document.body.classList.toggle('motion-paused', paused);
    toggle.setAttribute('aria-pressed', String(paused));
    toggle.innerHTML = paused ? '<span aria-hidden="true">▶</span> Animation starten' : '<span aria-hidden="true">⏸</span> Animation pausieren';
    if (paused) document.querySelectorAll<HTMLElement>('.bubble').forEach((b) => (b.style.transform = ''));
  };
  toggle.addEventListener('click', () => {
    paused = !paused;
    localStorage.setItem('pt-motion', paused ? 'off' : 'on');
    applyMotion();
  });
  applyMotion();

  // --- Parallax: Kugeln folgen sanft der Maus
  let raf = 0;
  window.addEventListener('pointermove', (e) => {
    if (paused || e.pointerType !== 'mouse') return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const nx = e.clientX / innerWidth - 0.5;
      const ny = e.clientY / innerHeight - 0.5;
      document.querySelectorAll<HTMLElement>('.bubble').forEach((b) => {
        const d = Number(b.dataset.depth || 10);
        b.style.transform = `translate(${-nx * d}px, ${-ny * d}px)`;
      });
    });
  });

  // --- Karussell: zentrierte aktive Karte, Punkte, Pfeile, Maus-Drag
  // Maus: eigener Drag mit Pointer-Capture (kein 'Hängenbleiben', wenn die Maus
  // außerhalb des Fensters losgelassen wird) + weiche, eigene Einrast-Animation.
  // Touch/Trackpad: natives Scrollen mit CSS-Scroll-Snap.
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
  const carousels = new Map<HTMLElement, () => void>();

  document.querySelectorAll<HTMLElement>('[data-carousel]').forEach((root) => {
    const track = root.querySelector<HTMLElement>('[data-track]')!;
    const slides = [...track.querySelectorAll<HTMLElement>('[data-slide]')];
    const dots = [...root.querySelectorAll<HTMLButtonElement>('[data-dot]')];
    const prev = root.querySelector<HTMLButtonElement>('[data-prev]')!;
    const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
    const clamp = (i: number) => Math.max(0, Math.min(slides.length - 1, i));
    let active = 0;     // Karte, die gerade am nächsten zur Mitte ist
    let target = -1;    // Ziel einer laufenden Animation
    let anim = 0;

    const leftFor = (i: number) => {
      const s = slides[clamp(i)];
      const max = track.scrollWidth - track.clientWidth;
      return Math.round(Math.max(0, Math.min(max, s.offsetLeft - (track.clientWidth - s.clientWidth) / 2)));
    };
    const snapOn = () => (track.style.scrollSnapType = '');
    const snapOff = () => (track.style.scrollSnapType = 'none');

    const animateTo = (i: number) => {
      i = clamp(i);
      cancelAnimationFrame(anim);
      const from = track.scrollLeft;
      const to = leftFor(i);
      const dist = to - from;
      target = i;
      if (reduceMotion || Math.abs(dist) < 1) {
        snapOff(); track.scrollLeft = to; snapOn(); target = -1; return;
      }
      const dur = Math.min(700, 320 + Math.abs(dist) * 0.3);
      const t0 = performance.now();
      snapOff();
      const step = (now: number) => {
        const t = Math.min(1, (now - t0) / dur);
        track.scrollLeft = from + dist * easeOut(t);
        if (t < 1) anim = requestAnimationFrame(step);
        else { anim = 0; target = -1; snapOn(); }
      };
      anim = requestAnimationFrame(step);
    };
    const stopAnim = () => { cancelAnimationFrame(anim); anim = 0; target = -1; };

    // Skalierung der Nachbarkarten + Status (max. einmal pro Frame)
    let queued = false;
    const update = () => {
      queued = false;
      const center = track.scrollLeft + track.clientWidth / 2;
      let best = 0, bestD = Infinity;
      slides.forEach((s, i) => {
        const d = Math.abs(s.offsetLeft + s.clientWidth / 2 - center);
        const t = Math.min(1, d / (s.clientWidth + 20));
        s.style.transform = `scale(${(1 - 0.1 * t).toFixed(4)})`;
        if (d < bestD) { bestD = d; best = i; }
      });
      active = best;
      const shown = target >= 0 ? target : active;
      dots.forEach((d, i) => d.setAttribute('aria-current', String(i === shown)));
      prev.disabled = shown === 0;
      next.disabled = shown === slides.length - 1;
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    carousels.set(root, update);

    const base = () => (target >= 0 ? target : active);
    prev.addEventListener('click', () => animateTo(base() - 1));
    next.addEventListener('click', () => animateTo(base() + 1));
    dots.forEach((d, i) => d.addEventListener('click', () => animateTo(i)));
    track.addEventListener('scroll', queue, { passive: true });
    track.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); animateTo(base() + 1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); animateTo(base() - 1); }
    });
    // Touch/Trackpad unterbricht eine laufende Animation
    track.addEventListener('wheel', () => { if (anim) { stopAnim(); snapOn(); } }, { passive: true });
    track.addEventListener('touchstart', () => { if (anim) { stopAnim(); snapOn(); } }, { passive: true });
    window.addEventListener('resize', () => { snapOff(); track.scrollLeft = leftFor(active); snapOn(); update(); });
    update();

    // --- Maus-Drag
    type Drag = { id: number; x: number; left: number; start: number; moved: boolean; samples: { x: number; t: number }[] };
    let drag: Drag | null = null;
    let suppressClick = false;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0 || (e.target as HTMLElement).closest('button')) return;
      stopAnim();
      drag = { id: e.pointerId, x: e.clientX, left: track.scrollLeft, start: active, moved: false, samples: [{ x: e.clientX, t: e.timeStamp }] };
      track.setPointerCapture(e.pointerId);
      snapOff();
    });
    track.addEventListener('pointermove', (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      if (e.buttons === 0) return endDrag();          // Sicherheitsnetz
      const dx = e.clientX - drag.x;
      if (!drag.moved && Math.abs(dx) > 5) { drag.moved = true; track.classList.add('is-dragging'); }
      if (!drag.moved) return;
      const max = track.scrollWidth - track.clientWidth;
      track.scrollLeft = Math.max(0, Math.min(max, drag.left - dx));
      drag.samples.push({ x: e.clientX, t: e.timeStamp });
      while (drag.samples.length > 2 && e.timeStamp - drag.samples[0].t > 100) drag.samples.shift();
    });
    const endDrag = () => {
      if (!drag) return;
      const d = drag;
      drag = null;
      if (track.hasPointerCapture(d.id)) track.releasePointerCapture(d.id);
      track.classList.remove('is-dragging');
      if (!d.moved) { snapOn(); return; }
      suppressClick = true;
      setTimeout(() => (suppressClick = false), 0);
      update();
      // Geschwindigkeit der letzten ~100 ms: schnelles Wischen springt eine Karte weiter
      const a = d.samples[0], b = d.samples[d.samples.length - 1];
      const v = b.t > a.t ? (b.x - a.x) / (b.t - a.t) : 0; // px/ms
      const dir = v < -0.35 ? 1 : v > 0.35 ? -1 : 0;
      let i = active;
      if (dir !== 0 && active === d.start) i = d.start + dir;
      animateTo(i);
    };
    track.addEventListener('pointerup', endDrag);
    track.addEventListener('pointercancel', endDrag);
    track.addEventListener('lostpointercapture', endDrag);
    track.addEventListener('dragstart', (e) => e.preventDefault());
    track.addEventListener('click', (e) => { if (suppressClick) { e.preventDefault(); e.stopPropagation(); } }, true);
  });

  setDay(Number(localStorage.getItem('pt-day') ?? 3), false);

  // --- Merken & Wochenplan (gemockt)
  document.querySelectorAll<HTMLButtonElement>('[data-fav]').forEach((b) =>
    b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));
  document.querySelectorAll<HTMLButtonElement>('[data-plan]').forEach((b) =>
    b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('[data-plan-label]')!.textContent = on ? 'Im Wochenplan ✓' : 'Zum Wochenplan';
      b.querySelector('[data-plan-icon]')!.innerHTML = on ? '<path d="M5 12l5 5 9-10"/>' : '<path d="M12 5v14M5 12h14"/>';
    }));
}
