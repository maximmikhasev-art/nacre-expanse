// The TV edition uses the existing campaign and replay clocks. Effects only
// read accepted events, and never advance the simulation or its random seed.
(() => {
  'use strict';

  const root = document.documentElement;
  const dialog = document.getElementById('window10');
  const inside = document.getElementById('inside');
  const sky = document.getElementById('sky');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');

  function setMotion() {
    const enabled = !document.hidden && !combatReducedMotion23();
    root.toggleAttribute('data-tv-motion', enabled);
    root.toggleAttribute('data-tv-chart', enabled && !dialog.open);
    if (!enabled || dialog.open) {
      sky.querySelectorAll('.tvArrival, .tvIngress').forEach(node => node.remove());
    }
  }

  // Align individual lights with the sunrise, station and ion drive in the
  // panoramic artwork. These elements move independently of the controls.
  function frameCover() {
    const cover = inside.querySelector('.cover25');
    if (!cover || cover.querySelector('.tvObservatory')) return;
    const frame = document.createElement('div');
    frame.className = 'tvObservatory';
    frame.setAttribute('aria-hidden', 'true');
    frame.innerHTML = '<div class="tvPanorama">' +
      '<i class="tvDawn"></i><i class="tvThruster"></i>' +
      '<i class="tvSignal"></i><i class="tvShuttle"></i></div>';
    cover.append(frame);
  }

  // Reconstruct just the last visible route segment from the chart's own
  // track. The light stops at a real port of arrival, even on a detour.
  let previousChart;
  function chartArrivals() {
    // A story can open on the arrival turn. Wait for the chart to come back
    // into view before consuming that crossing.
    if (dialog.open && previousChart?.game === G && previousChart.turn + 1 === G.turn) return;
    const tracks = sky.querySelectorAll('.svg10 > line[stroke-dasharray="6 4"]');
    // Limit the number of independently composited trails in a large fleet.
    const routes = sky.querySelectorAll('.route10');
    for (let i = 0; i < Math.min(routes.length, 8); i++) routes[i].classList.add('tvFlying');
    const incoming = new Map();
    for (const line of tracks) {
      const key = line.getAttribute('x2') + ',' + line.getAttribute('y2');
      incoming.set(key, {x: +line.getAttribute('x1'), y: +line.getAttribute('y1')});
    }
    const previous = previousChart;
    previousChart = {game: G, turn: G.turn, incoming};
    if (!previous || previous.game !== G || previous.turn + 1 !== G.turn ||
        document.hidden || combatReducedMotion23()) return;

    const visited = new Set();
    for (const event of G.log) {
      if (event.turn !== G.turn || visited.size === 3) break;
      if (event.kind !== 'arrival' && event.kind !== 'survey') continue;
      const star = G.stars[event.sys];
      if (!star || visited.has(star.id)) continue;
      const button = sky.querySelector('[data-star="' + star.id + '"] .star10');
      if (!button) continue;
      visited.add(star.id);
      const last = previous.incoming.get(star.x + ',' + star.y);
      const ring = document.createElement('i');
      ring.className = 'tvArrival';
      ring.setAttribute('aria-hidden', 'true');
      button.append(ring);
      if (!last) continue;
      const x = (last.x - star.x) * sky.clientWidth / 28;
      const y = (last.y - star.y) * sky.clientHeight / 18;
      if (Math.hypot(x, y) < 14) continue;
      const trail = document.createElement('span');
      trail.className = 'tvIngress';
      trail.setAttribute('aria-hidden', 'true');
      trail.style.setProperty('--dx', x + 'px');
      trail.style.setProperty('--dy', y + 'px');
      trail.style.setProperty('--bearing', Math.atan2(y, x) + 'rad');
      button.append(trail);
    }
  }

  // No animation loop runs over the chart. These observers run once per UI
  // rebuild, ignoring changes within individual star controls.
  new MutationObserver(setMotion).observe(dialog, {attributes: true, attributeFilter: ['open']});
  new MutationObserver(frameCover).observe(inside, {childList: true});
  new MutationObserver(chartArrivals).observe(sky, {childList: true});
  sky.addEventListener('animationend', event => {
    if (event.target.matches('.tvArrival, .tvIngress')) event.target.remove();
  });
  motion.addEventListener('change', setMotion);
  document.addEventListener('visibilitychange', setMotion);
  const updateMotion = changeCombatMotion23;
  changeCombatMotion23 = function (mode) {
    updateMotion(mode);
    setMotion();
  };
  // boot() restores saved motion settings at the end of the current script.
  queueMicrotask(setMotion);
  frameCover();
  if (sky.querySelector('.sun10')) chartArrivals();

  // Localized additive light, drawn into the renderer's existing canvas.
  // Ellipses allow a narrow horizontal flare without a full-frame blur.
  function glow(ctx, x, y, width, height, colour, opacity) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width, height);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = opacity;
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, '#fffcf3');
    light.addColorStop(.16, colour);
    light.addColorStop(1, colour + '00');
    ctx.fillStyle = light;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }

  const drawShot = spaceShot23;
  spaceShot23 = function (ctx, trace, progress, reduced) {
    drawShot(ctx, trace, progress, reduced);
    if (reduced || progress >= trace.arrival) return;
    const {start, end, arrival, enemy} = trace;
    const phase = progress / arrival;
    const colour = enemy ? '#ff9060' : '#72dbff';
    const x = start.x + (end.x - start.x) * phase;
    const y = start.y + (end.y - start.y) * phase;
    glow(ctx, start.x, start.y, start.size * .7, start.size * .29, colour, .38 * (1 - phase));
    glow(ctx, x, y, 13, 10, colour, .54);
  };

  const drawImpact = spaceImpact23;
  spaceImpact23 = function (ctx, point, event, progress, reduced, delay) {
    drawImpact(ctx, point, event, progress, reduced, delay);
    if (reduced || progress <= delay || event.captured) return;
    const phase = (progress - delay) / (1 - delay);
    const {x, y, size} = point;
    const colour = event.hull || event.armour || event.destroyed ? '#ff9850' : '#6fd8ff';
    const energy = (event.destroyed ? .88 : .5) * (1 - phase) ** 2;
    glow(ctx, x, y, size * 1.2, size * .9, colour, energy * .5);
    glow(ctx, x, y, size * (event.destroyed ? 2 : 1), 3, colour, energy);
    if (!event.destroyed && !event.shield) return;
    const radius = size * (.25 + Math.sqrt(phase) * (event.destroyed ? .86 : .24));
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = energy;
    ctx.strokeStyle = colour;
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    if (event.destroyed) {
      ctx.ellipse(0, 0, radius, radius * .62, -.3, 0, Math.PI * 2);
    } else {
      // Centre the rippling corona on the shield facing that absorbed the hit.
      const facing = event.arc * Math.PI / 2 - Math.PI / 2;
      ctx.arc(0, 0, radius, facing - .7, facing + .7);
    }
    ctx.stroke();
    ctx.restore();
  };

  // Supersample only the active ground replay, and cap its backing buffer
  // at 2000 × 688 even when Android reports a larger display density.
  const drawGround = drawGroundScene23;
  drawGroundScene23 = function (view, animate) {
    const scene = view.scene;
    const ratio = root.dataset.quality === 'uhd' ? 2 : 1;
    if (scene.width !== groundWidth23 * ratio) {
      scene.width = groundWidth23 * ratio;
      scene.height = groundHeight23 * ratio;
      scene.getContext('2d')?.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    drawGround(view, animate);
  };

  const drawLanding = groundLanding23;
  groundLanding23 = function (ctx, phase) {
    const height = (1 - phase) ** 2;
    const x = 249 - phase * 23;
    const y = 171 - 122 * height;
    const wash = Math.sin(Math.PI * phase);
    glow(ctx, x, 205, 98 - 65 * height, 14, '#8ccac9', wash * .32);
    for (const offset of [-23, 24]) {
      glow(ctx, x + offset, y + 29, 10, 26, '#79e3ff', wash * .7);
    }
    // Tangential dust rolls out from the landing site as lift falls away.
    const contact = Math.max(0, (phase - .35) / .65);
    if (contact > 0) {
      ctx.save();
      ctx.fillStyle = '#dfc7a6';
      for (let i = 0; i < 10; i++) {
        const drift = 18 + (54 + i * 4) * contact;
        const rise = (6 + (i % 4) * 3) * Math.sin(Math.PI * contact);
        ctx.globalAlpha = .095 * Math.sin(Math.PI * contact);
        ctx.beginPath();
        ctx.ellipse(x + (i % 2 ? drift : -drift), 205 - rise, 12 + drift * .28, 4 + rise * .49, 0, 0, 2 * Math.PI);
        ctx.fill();
      }
      ctx.restore();
    }
    drawLanding(ctx, phase);
  };

  const drawGroundImpact = groundEffect23;
  groundEffect23 = function (ctx, hit, from, to, phase, removed) {
    drawGroundImpact(ctx, hit, from, to, phase, removed);
    if (phase <= .23) return;
    const t = (phase - .23) / .77;
    const radius = removed ? 62 : 35;
    const intensity = (1 - t) ** 2;
    glow(ctx, to.x, to.y - 14, radius, radius * .72, '#ff9e51', .68 * intensity);
    glow(ctx, to.x, to.y, radius * 1.5, 8, '#ffca89', .41 * intensity);
    // The ejecta are attached to the recorded impact, with gravity and a
    // different launch angle per particle. No combat RNG is consumed.
    ctx.save();
    ctx.globalAlpha = 1 - t;
    ctx.lineWidth = 1.5;
    for (let i = 0; i < (removed ? 14 : 7); i++) {
      const angle = .23 + ((i * 17 + to.y) % 23) / 23 * 2.68;
      const speed = radius * (.9 + (i % 4) * .34);
      const dx = Math.cos(angle) * speed;
      const dy = -Math.sin(angle) * speed;
      const x = to.x + dx * t;
      const y = to.y - 10 + dy * t + 73 * t * t;
      if (y > to.y + 4) continue;
      ctx.strokeStyle = i % 3 ? '#ffbf72' : '#fffbce';
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x - dx * .054, y - (dy + 146 * t) * .054);
      ctx.stroke();
    }
    ctx.restore();
  };
})();
