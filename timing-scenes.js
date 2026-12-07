(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const ink = '#141011';
  const cream = '#ffffff';
  const gold = '#f4cc87';
  const rose = '#ba6476';
  const blue = '#a7c7d2';

  // Каждая поза задаёт смещение пары и координаты четырёх кистей в их локальных системах.
  const stand = [0, 0, 0, 0, 14, 50, 36, 43, 39, 43, 60, 49];
  const kneel = [-3, 14, 2, 0, 14, 48, 36, 36, 46, 31, 57, 30];
  const liftRing = [-3, 14, 2, 0, 15, 46, 39, 29, 45, 29, 55, 30];
  const acceptRing = [-3, 14, 2, 0, 15, 46, 39, 29, 39, 42, 57, 33];
  const cupDown = [-4, 0, 5, 0, 14, 48, 33, 46, 42, 46, 62, 50];
  const cupUp = [-4, 0, 5, 0, 14, 47, 34, 31, 41, 31, 60, 47];
  const clink = [-3, -1, 4, -1, 15, 46, 38, 30, 37, 30, 59, 46];
  const sipLeft = [-4, 0, 5, 0, 14, 47, 27, 33, 41, 33, 60, 47];
  const sipRight = [-4, 0, 5, 0, 14, 47, 34, 33, 48, 34, 60, 47];
  const seated = [-2, 9, 2, 9, 13, 44, 29, 42, 45, 42, 62, 43];
  const biteLeft = [-2, 9, 2, 9, 13, 44, 25, 26, 45, 42, 62, 43];
  const biteRight = [-2, 9, 2, 9, 13, 44, 29, 42, 50, 26, 62, 43];
  const cakeReady = [-4, 0, 5, 0, 14, 48, 39, 32, 37, 36, 61, 49];
  const cakeCut = [-4, 2, 5, 1, 14, 48, 41, 37, 36, 46, 61, 48];
  const takeSparklers = [-3, 0, 4, 0, 15, 46, 33, 46, 39, 45, 63, 49];
  const lightSparklers = [-3, 0, 4, 0, 34, 34, 36, 39, 39, 44, 62, 47];
  const joinSparklers = [-3, 0, 4, 0, 15, 44, 36, 39, 38, 39, 62, 45];
  const raiseSparklers = [-3, -1, 4, -1, 14, 47, 37, 16, 38, 17, 61, 47];
  const arcSparklers = [-3, 0, 4, 0, 14, 49, 36, 22, 39, 23, 61, 48];
  const high = [-3, -1, 4, -1, 9, 17, 36, 44, 39, 44, 66, 15];
  const wave = [-3, 0, 4, 0, 4, 22, 36, 44, 39, 44, 72, 22];

  const scenes = [
    [[0, stand], [.14, kneel], [.35, liftRing], [.52, liftRing], [.69, acceptRing], [.82, kneel], [1, stand]],
    [[0, stand], [.16, cupDown], [.36, cupUp], [.48, clink], [.57, cupUp], [.68, sipLeft], [.81, sipRight], [.94, cupDown], [1, stand]],
    [[0, stand], [.18, seated], [.33, biteLeft], [.48, seated], [.62, biteRight], [.76, seated], [1, stand]],
    [[0, stand], [.21, cakeReady], [.47, cakeCut], [.58, cakeCut], [.78, cakeReady], [1, stand]],
    [[0, stand], [.12, takeSparklers], [.26, lightSparklers], [.32, lightSparklers],
      [.44, joinSparklers], [.51, joinSparklers], [.66, raiseSparklers], [.80, arcSparklers],
      [.89, takeSparklers], [1, stand]],
    [[0, stand], [.18, high], [.30, wave], [.42, high], [.54, wave], [.66, high], [.78, wave], [.88, high], [1, stand]]
  ];

  const clamp = x => Math.max(0, Math.min(1, x));
  const ease = x => x * x * (3 - 2 * x);
  const mix = (a, b, t) => a + (b - a) * t;

  function svgNode(tag, parent, attrs = {}) {
    const element = document.createElementNS(NS, tag);
    Object.entries(attrs).forEach(([name, value]) => element.setAttribute(name, value));
    parent.append(element);
    return element;
  }

  function artwork(parent, markup) {
    const group = svgNode('g', parent);
    group.innerHTML = markup;
    return group;
  }

  function move(node, x, y, angle = 0, scale = 1) {
    node.setAttribute('transform', `translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
  }

  function poseAt(frames, time) {
    const next = frames.findIndex(([end]) => time <= end);
    if (next <= 0) return next === 0 ? frames[0][1] : stand;
    const [start, from] = frames[next - 1];
    const [end, to] = frames[next];
    const amount = ease((time - start) / (end - start));
    return from.map((value, index) => mix(value, to[index], amount));
  }

  function createRig(walker) {
    const svg = walker.querySelector('svg');
    const groom = svg.querySelector('.couple-groom');
    const bride = svg.querySelector('.couple-bride');
    const floor = svgNode('g', svg, { hidden: '' });
    svg.insertBefore(floor, groom);
    const trouserEdges = Array.from({ length: 2 }, () => svgNode('path', floor, {
      fill: 'none', stroke: cream, 'stroke-width': 5.5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }));
    const legs = [0, 1, 2, 3].map(index => svgNode('path', floor, {
      fill: 'none', stroke: index < 2 ? ink : cream,
      'stroke-width': index < 2 ? 3.2 : 3, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    }));
    const shoes = [0, 1].map(() => svgNode('ellipse', floor, {
      cy: 74, rx: 3.4, ry: 1.7, fill: ink, stroke: cream, 'stroke-width': 1.15
    }));
    const brideShoes = [0, 1].map(() => svgNode('ellipse', floor, {
      cy: 74, rx: 3, ry: 1.8, fill: cream, stroke: ink, 'stroke-width': 1.5
    }));
    const chairs = artwork(floor, `<path d="M9 49v26m0-14h18v14m25-26v26m0-14h16v14" stroke="${blue}" stroke-width="2.5" stroke-linecap="round"/>`);
    const layer = svgNode('g', svg, { hidden: '' });
    const line = (parent, d, color, width) => svgNode('path', parent, {
      d, fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linecap': 'round', 'stroke-linejoin': 'round'
    });
    const arms = [0, 1, 2, 3].map(index => {
      const outer = line(layer, '', index < 2 ? cream : ink, index < 2 ? 5.6 : 4.4);
      const inner = line(layer, '', index < 2 ? ink : cream, index < 2 ? 3.2 : 2.35);
      const hand = svgNode('circle', layer, { r: 2.2, fill: cream, stroke: ink, 'stroke-width': 1.2 });
      return { outer, inner, hand };
    });

    const props = svgNode('g', layer);
    const ring = artwork(props, `<path d="M-4 0h8v4h-8zM-4 0l1-3h6l1 3" fill="${rose}" stroke="${ink}" stroke-width="1"/><circle cy="-2" r="2.2" fill="none" stroke="${gold}" stroke-width="1.3"/><path d="m-1-4 1-1 1 1" stroke="${cream}" stroke-width="1.2"/>`);
    const glass = `<path d="M-3-11h6l-.7 5a2.3 3 0 0 1-4.6 0z" fill="${blue}" fill-opacity=".56" stroke="${cream}" stroke-width="1.1"/><path d="M-2-7h4l-.5 2h-3z" fill="${gold}"/><path d="M0-4v5m-2 0h4" fill="none" stroke="${cream}" stroke-width="1.2" stroke-linecap="round"/>`;
    const glasses = [artwork(props, glass), artwork(props, glass)];
    const table = artwork(props, `<path d="M15 56v18m46-18v18" stroke="${blue}" stroke-width="2.5"/><path d="M9 52h58l-4 13q-6 4-13 0-7 4-13 0-7 4-13 0-7 3-13 0z" fill="#e5d5c4" stroke="${ink}" stroke-width="1.3"/><ellipse cx="38" cy="52" rx="29" ry="4" fill="${cream}" stroke="${ink}" stroke-width="1.2"/>`);
    const plates = artwork(props, `<g fill="${blue}" stroke="${ink}" stroke-width=".7"><ellipse cx="25" cy="51" rx="8" ry="2.5"/><ellipse cx="51" cy="51" rx="8" ry="2.5"/></g><path d="m21 51 2-3 4 1 3 2m17 0 2-3 4 1 3 2" fill="${rose}"/>`);
    const forks = [0, 1].map(() => artwork(props, `<path d="M0 2v-9m-1.5 0v2q1.5 2 3 0v-2" fill="none" stroke="${cream}" stroke-width="1.2" stroke-linecap="round"/>`));
    const cake = artwork(props, `<ellipse cx="38" cy="52" rx="11" ry="2" fill="${blue}"/><path d="M28 51V44h20v7q-10 3-20 0zm4-7v-6h12v6q-6 2-12 0z" fill="${cream}" stroke="${ink}" stroke-width="1"/><path d="M29 47q9 3 18 0m-14-6q5 2 10 0" fill="none" stroke="${rose}" stroke-width="1.1"/><path d="m38 46 4-2 4 3-4 3z" fill="${rose}" class="cake-slice"/><circle cx="38" cy="37" r="1.5" fill="${rose}"/>`);
    const knife = artwork(props, `<path d="M0-2v8l3 6H0L-1 5V-2z" fill="${blue}" stroke="${ink}" stroke-width=".7"/><path d="M0-2v4" stroke="${gold}" stroke-width="2" stroke-linecap="round"/>`);
    const sparkler = `
      <path d="M0 1V-11" stroke="${cream}" stroke-width="1.65" stroke-linecap="round"/>
      <g><path d="M0-8v4m0 8v4m-8-8h4m8 0h4m-10-5 2 2m6 6 2 2m0-10-2 2m-6 6-2 2"
        fill="none" stroke="${gold}" stroke-width="1.4" stroke-linecap="round"/>
        <circle r="2.15" fill="${cream}"/>
      </g>
      <g fill="${gold}"><circle cx="-8" cy="-5" r="1.1"/><circle cx="7" cy="-6" r="1"/>
        <circle cx="6" cy="7" r="1.05"/><circle cx="-7" cy="5" r=".9"/></g>`;
    const sticks = [artwork(props, sparkler), artwork(props, sparkler)];
    const match = artwork(props, `<path d="M0 0l2-6" stroke="${gold}" stroke-width="1.25" stroke-linecap="round"/><path d="M2-5q-3-3 0-6 3 4 0 6Z" fill="${gold}"/>`);
    const burst = artwork(props, `<path d="M0-7v3m0 8v3M-7 0h3m8 0h3m-9-5 2 2m6 6 2 2m0-10-2 2m-6 6-2 2" stroke="${gold}" fill="none" stroke-linecap="round" stroke-width="1.35"/>`);
    const hearts = artwork(props, `<path d="M0 4C-11-3-3-7 0-3 3-7 11-3 0 4Z" fill="${rose}" stroke="${cream}" stroke-width=".9"/><path d="M-15 2C-21-2-16-5-15-2-12-5-9-1-15 2ZM14-2C8-6 12-9 14-6 17-9 20-5 14-2Z" fill="${gold}"/>`);
    const show = (node, visible) => { node.style.display = visible ? '' : 'none'; };
    let lastWalkingStride = null;

    function clear() {
      lastWalkingStride = null;
      walker.classList.remove('is-performing');
      delete walker.dataset.timingScene;
      [groom, bride].forEach(node => node.removeAttribute('transform'));
      show(layer, false);
      show(floor, false);
    }

    function paint(pose, index, time, stride) {
      const walking = index < 0 && pose === stand;
      if (walking && Math.abs(stride) < .002) stride = 0;
      if (walking && stride === lastWalkingStride) return;
      lastWalkingStride = walking ? stride : null;
      walker.classList.add('is-performing');
      if (index >= 0 && time < 1) walker.dataset.timingScene = index + 1;
      else delete walker.dataset.timingScene;
      show(layer, true);
      show(floor, true);
      const [gx, groomY, bx, brideY] = pose;
      const lift = Math.abs(stride) * 1.4;
      const gy = groomY - lift;
      const by = brideY - lift;
      move(groom, gx, gy);
      move(bride, bx, by);
      const step = stride * 3.2;
      const knee = index === 0 ? groomY / 14 : 0;
      const groomDrop = Math.min(0, groomY);
      const brideDrop = Math.min(0, brideY);
      const feet = [
        [17 + gx - 6 * knee + step, 74 + groomDrop - Math.max(0, step)],
        [28 + gx + 8 * knee - step, 74 + groomDrop + Math.min(0, step)],
        [48 + bx - step, 74 + brideDrop + Math.min(0, step)],
        [56 + bx + step, 74 + brideDrop - Math.max(0, step)]
      ];
      const paths = [
        `M${18+gx} ${53+gy} Q${21+gx} ${65+groomDrop+Math.max(0,gy)*.68} ${feet[0].join(' ')}`,
        `M${26+gx} ${53+gy} L${27+gx+8*knee} ${64+groomDrop+knee} L${feet[1].join(' ')}`,
        `M${48+bx} ${64+brideDrop+Math.max(0,by)*.45} L${feet[2].join(' ')}`,
        `M${55+bx} ${64+brideDrop+Math.max(0,by)*.45} L${feet[3].join(' ')}`
      ];
      const footwear = [...shoes, ...brideShoes];
      paths.forEach((path, i) => {
        trouserEdges[i]?.setAttribute('d', path);
        legs[i].setAttribute('d', path);
        footwear[i].setAttribute('cx', feet[i][0]);
        footwear[i].setAttribute('cy', feet[i][1]);
      });
      const shoulders = [[16+gx, 35+gy], [29+gx, 35+gy], [45+bx, 36+by], [58+bx, 36+by]];
      const hands = arms.map(({ outer, inner, hand }, i) => {
        const [sx, sy] = shoulders[i];
        const x = pose[4 + i * 2] + (i < 2 ? gx : bx);
        const y = pose[5 + i * 2] + (i < 2 ? gy : by);
        const elbow = sx + (i % 2 === 0 ? -3 : 3);
        const d = `M${sx} ${sy} Q${elbow} ${mix(sy,y,.65)+4} ${x} ${y}`;
        outer.setAttribute('d', d);
        inner.setAttribute('d', d);
        hand.setAttribute('cx', x);
        hand.setAttribute('cy', y);
        return [x, y];
      });
      show(props, index >= 0);
      show(chairs, index === 2 && time > .10 && time < .92);
      if (index < 0) return;

      const [left, groomHand] = hands;
      const between = (start, end) => time > start && time < end;
      show(ring, index === 0 && between(.10, .89));
      move(ring, groomHand[0]+1, groomHand[1]-3);
      show(hearts, (index === 0 && between(.37, .79)) || (index === 5 && between(.18, .93)));
      move(hearts, 38, 8 - 10 * time, Math.sin(time * 12) * 7, .85 + .15 * Math.sin(time * 18));
      glasses.forEach((node, i) => {
        show(node, index === 1 && between(.11, .94));
        const [x, y] = hands[i + 1];
        move(node, x, y, (i ? -1 : 1) * (between(.39, .58) ? 23 : 8));
      });
      show(burst, index === 1 && between(.45, .56));
      move(burst, 38, 15, time * 80, .65);
      show(table, (index === 2 || index === 3) && between(.09, .92));
      table.style.opacity = clamp(Math.min(time / .18, (1 - time) / .14));
      show(plates, index === 2 && between(.13, .88));
      forks.forEach((node, i) => {
        show(node, index === 2 && between(.16, .81));
        move(node, ...hands[i + 1], i ? -25 : 27);
      });
      show(cake, index === 3 && between(.10, .91));
      move(cake.querySelector('.cake-slice'), 6 * ease(clamp((time - .49) * 8)), 0);
      show(knife, index === 3 && between(.15, .88));
      move(knife, ...groomHand, -10);
      const sparklerScene = index === 4;
      show(match, sparklerScene && between(.16, .33));
      move(match, ...left);
      const join = ease(clamp((time - .32) / .12));
      const spread = ease(clamp((time - .51) / .15));
      const twirl = Math.sin(clamp((time - .65) / .22) * Math.PI) * 8;
      sticks.forEach((node, i) => {
        show(node, sparklerScene && between(.08, .96));
        if (!sparklerScene) return;

        const direction = i === 0 ? 1 : -1;
        const angle = direction * (24 * join * (1 - spread) - (25 + twirl) * spread);
        move(node, ...hands[i + 1], angle);
        node.style.opacity = clamp(Math.min((time - .08) / .07, (.96 - time) / .07));

        const ignition = i === 0 ? .29 : .45;
        const glow = clamp((time - ignition) / .045) * clamp((.91 - time) / .15);
        const tick = (time - ignition) * 33 + i * 2;
        const [rays, flecks] = node.querySelectorAll('g');
        rays.style.opacity = glow;
        flecks.style.opacity = glow * (.65 + .2 * Math.sin(tick));
        move(rays, 0, -11, Math.sin(tick * .4) * 12, .94 + .1 * Math.sin(tick));
        move(flecks, 0, -11, tick * 9, 1.1 + .16 * Math.sin(tick * .8));
      });
    }

    const people = [
      [groom, ...legs.slice(0, 2), ...trouserEdges, ...shoes, ...arms.slice(0, 2).flatMap(Object.values)],
      [bride, ...legs.slice(2), ...brideShoes, ...arms.slice(2).flatMap(Object.values)]
    ];
    let dismounting = false;

    function finishDismount() {
      if (!dismounting) return;
      dismounting = false;
      people.flat().forEach(node => node.removeAttribute('opacity'));
    }

    function dismount(phase) {
      dismounting = true;
      const walkIn = ease(clamp((phase - .18) / .64));
      const join = ease(clamp((phase - .59) / .41));
      const offset = 1 - walkIn;
      const pose = [
        -20 * offset, -11 * offset,
        17 * offset, -9 * offset,
        14, 50, mix(39, 36, join), mix(37, 43, join),
        mix(34, 39, join), mix(39, 43, join), 60, 49
      ];
      paint(pose, -1, 0, Math.sin(phase * Math.PI * 6) * Math.sin(Math.PI * phase) * .7);
      people.forEach((nodes, index) => {
        const appearance = index ? ease(clamp((phase - .36) / .21)) : ease(clamp((phase - .12) / .19));
        nodes.forEach(node => node.setAttribute('opacity', appearance));
      });
    }

    clear();
    return { clear, paint, dismount, finishDismount };
  }

  window.initTimingScenes = (walker, items, onSceneEnd) => {
    if (items.length !== scenes.length) return null;
    const icons = items.map(item => item.querySelector('.timing-icon-cutout'));
    if (icons.some(icon => !icon)) return null;
    const rig = createRig(walker);
    const durations = [3250, 3050, 3200, 2850, 3100, 2550];
    let slots = [];
    let nextIndex = 0;
    let started = null;
    let playing = null;
    let replay = null;
    let replayHold = null;
    let currentAnchor = 0;
    document.getElementById('timing').classList.add('timing-scenes-ready');

    function reset() {
      rig.finishDismount();
      nextIndex = 0;
      started = playing = replay = replayHold = null;
      rig.clear();
    }

    function readSlots(canvas) {
      const routeOffset = 12;
      return icons.map((icon, index) => {
        const rect = icon.getBoundingClientRect();
        // Точка маршрута под парой выровнена по соседней карточке.
        return {
          index,
          x: rect.left - canvas.left + rect.width / 2,
          y: rect.top - canvas.top + rect.height / 2 + routeOffset
        };
      });
    }

    function measure(canvas) {
      slots = readSlots(canvas);
      return slots;
    }

    function geometryChanged(canvas) {
      return readSlots(canvas).some(({ x, y }, index) =>
        Math.hypot(x - slots[index].x, y - slots[index].y) > .5);
    }

    function focus(anchor, ready) {
      currentAnchor = anchor;
      if (replayHold && Math.abs(anchor - replayHold.anchor) > 12) replayHold = null;
      if (started !== null) return slots[playing.index];
      if (ready > .98 && replay !== null) return slots[replay];
      if (replayHold) return null;
      if (anchor < slots[0]?.y - 110) nextIndex = 0;

      const stop = slots[nextIndex];
      return ready > .98 && stop && anchor >= stop.y - 24 ? stop : null;
    }

    function reachedDistance(anchor) {
      const previous = slots[nextIndex - 1];
      return previous && anchor >= previous.y - 24 ? previous.distance : 0;
    }

    function draw(now, stop, arrived, stride) {
      rig.finishDismount();
      if (!stop || !arrived) {
        rig.paint(stand, -1, 0, stride);
        return false;
      }

      if (started === null) {
        started = now;
        playing = { index: stop.index, replay: replay === stop.index };
        if (playing.replay) replay = null;
      }
      const time = clamp((now - started) / durations[stop.index]);
      rig.paint(poseAt(scenes[stop.index], time), stop.index, time, 0);
      if (time === 1) {
        if (playing.replay) replayHold = { index: stop.index, anchor: currentAnchor };
        else nextIndex += 1;
        onSceneEnd(stop.index);
        started = playing = null;
      }
      // Следующий кадр проверяет, можно ли идти к следующей остановке.
      return true;
    }

    return {
      measure, geometryChanged, focus, reachedDistance, draw, reset,
      dismount: rig.dismount,
      isPlaying: () => started !== null,
      requestReplay(index) { replay = index; replayHold = null; },
      heldDistance: () => replayHold ? slots[replayHold.index]?.distance : undefined
    };
  };
})();
