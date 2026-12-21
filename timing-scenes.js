(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const ink = '#141011';
  const cream = '#ffffff';
  const gold = '#f4cc87';
  const rose = '#ba6476';
  const blue = '#a7c7d2';

  // Смещения корпуса и цели кистей относительно каждого персонажа.
  const stand = [0,0, 0,0, 14,50, 36,43, 39,43, 60,49];
  const drop = [1,0, -1,0, 15,49, 34,33, 42,39, 60,48];
  const retrieve = [5,16, 1,2, 17,48, 35,53, 43,32, 57,34];
  const kneel = [-1,13, 1,0, 15,47, 37,35, 45,33, 57,34];
  const offer = [-1,13, 0,0, 18,47, 38,27, 43,33, 57,35];
  const accept = [-1,13, 0,1, 18,47, 38,27, 39,38, 57,35];
  const cupDown = [-2,0, 2,0, 14,49, 32,45, 43,46, 60,49];
  const cupUp = [-2,0, 2,0, 15,47, 32,34, 43,35, 60,47];
  const clink = [-1,0, 1,0, 15,46, 34,32, 41,32, 59,47];
  const sip = [-2,0, 2,0, 15,49, 29,34, 46,35, 60,48];
  const seated = [-2,8, 2,8, 14,47, 30,39, 46,39, 61,47];
  const biteLeft = [-2,9, 2,8, 14,47, 26,29, 46,39, 61,47];
  const biteRight = [-2,8, 2,9, 14,47, 30,39, 49,30, 61,47];
  const cakeReady = [-2,0, 2,0, 14,48, 39,30, 38,32, 61,49];
  const cakeCut = [-2,2, 2,1, 14,48, 39,36, 38,38, 61,48];
  const feedBride = [3,0, -3,1, 14,49, 38,31, 46,46, 61,49];
  const feedGroom = [3,1, -3,0, 14,49, 30,46, 37,30, 61,49];
  const take = [-2,0, 2,0, 15,46, 33,46, 42,45, 61,49];
  const light = [-2,1, 2,0, 31,36, 33,39, 43,44, 62,47];
  const join = [-2,0, 2,0, 15,46, 35,39, 40,39, 62,45];
  const raise = [-2,0, 2,0, 14,47, 36,19, 39,20, 61,47];
  const arc = [-2,0, 2,0, 14,49, 32,22, 43,23, 61,48];
  const embrace = [5,1, -5,0, 29,45, 39,36, 36,37, 46,46];
  const kiss = [5,0, -5,0, 27,45, 40,37, 36,39, 47,45];
  const close = [3,0, -3,0, 16,49, 33,42, 42,42, 59,48];
  const windup = [0,0, 1,3, 14,50, 34,45, 44,49, 62,43];
  const tossPose = [0,0, -1,-2, 14,50, 34,45, 39,19, 63,43];
  const high = [0,0, 0,0, 9,20, 36,43, 39,43, 65,20];
  const kissHand = [0,0, 0,0, 22,26, 36,43, 39,43, 52,27];
  const send = [0,0, 0,0, 4,32, 36,43, 39,43, 71,33];
  const watch = [1,1, -1,0, 26,41, 22,40, 41,42, 59,48];
  const adjust = [0,0, 0,0, 21,34, 25,34, 41,45, 61,20];
  const catchVeil = [3,0, 0,0, 13,46, 33,18, 43,21, 60,20];
  const returnVeil = [5,-1, -4,2, 17,41, 39,20, 44,23, 60,19];
  const dab = [4,0, -4,0, 13,48, 31,42, 34,25, 59,43];
  const laugh = [3,1, -3,1, 18,34, 30,40, 47,30, 59,33];
  const selfie = [4,0, -4,0, 3,24, 35,38, 40,37, 67,22];
  const gestures = {
    registration: [[0, stand], [.23,[0,1, 0,0, 16,48, 24,43, 41,44, 60,49]], [.55,drop], [.73,[1,0, -1,0, 31,33, 34,33, 42,39, 60,48]], [1, drop]],
    ring: [[0, drop], [.16, drop], [.45, [2,2, 1,1, 12,47, 36,38, 44,31, 57,33]], [.69, retrieve], [.76, retrieve], [1, kneel]],
    wind: [[0, stand], [.2, adjust], [.42, catchVeil], [.51, catchVeil], [.76, returnVeil], [1, stand]],
    cream: [[0, stand], [.17, cakeCut], [.36, dab], [.43, dab], [.62, laugh], [.8, laugh], [1, stand]],
    selfie: [[0, stand], [.28, selfie], [.62, selfie], [.81, close], [1, stand]],
    kiss: [[0, stand], [.21, close], [.38, kiss], [.66, kiss], [.83, close], [1, stand]],
    hug: [[0, stand], [.32, embrace], [.72, embrace], [1, stand]],
    toss: [[0, stand], [.22, windup], [.38, tossPose], [.53, high], [.71, high], [1, stand]],
    blow: [[0, stand], [.25, kissHand], [.37, kissHand], [.56, send], [.72, send], [1, stand]],
    watch: [[0, stand], [.3, watch], [.65, watch], [1, stand]],
    adjust: [[0, stand], [.35, adjust], [.6, adjust], [1, stand]],
    glance: [[0, stand], [.4, close], [.65, close], [1, stand]]
  };

  const ramp = (time, start, end) => ease(clamp((time - start) / (end - start)));
  const windowed = (time, a, b, c, d) => ramp(time, a, b) * (1 - ramp(time, c, d));

  // Четыре такта 3/4. Каждый такт поворачивает пару на четверть оборота.
  // Прежде чем начать шаг, пара собирается в закрытую позицию.
  function waltzPosition(count) {
    const bar = count / 3;
    const phase = Math.PI * bar;
    const angle = Math.PI/2 * (bar - .115*Math.sin(phase));
    const side = Math.cos(angle);
    const depth = Math.sin(angle);
    const x = 37.25 + 3.5*Math.sin(phase);
    const y = 2.4*Math.sin(angle*2);
    return { side, depth, x, y };
  }

  function waltz(t) {
    const hold = windowed(t,0,.10,.90,1);
    const count = 12*clamp((t-.1)/.8);
    const {side,depth,x,y} = waltzPosition(count);
    const beat = count % 3;
    const rise = 3.4 * windowed(beat,.35,2.15,2.2,3);
    const sway = Math.sin(count*Math.PI/3);
    const level = y + 1.4 - rise;
    const gx = x - 11.3*side;
    const bx = x + 11.3*side;
    const gy = level - 6*depth;
    const by = level + 6*depth;
    // У соединённых ладоней одна цель на весь оборот.
    const gripX = x - 17*depth;
    const gripY = 31 + level + 3*side;
    const target = [
      gx-22.5, gy, bx-52, by,
      22.5 + 16*side + 8*depth, 43 + 6*depth,
      gripX-gx+22.5, gripY-gy, gripX-bx+52, gripY-by,
      52 - 16*side + 8*depth, 34 - 6*depth
    ];
    const pose = stand.map((v,i) => mix(v,target[i],hold));

    // Опорная стопа остаётся на месте до смены веса. На третью долю
    // свободная нога закрывает шаг рядом с опорной.
    const step = Math.min(11,Math.floor(count));
    const progress = count-step;
    const support = waltzPosition(step);
    const next = waltzPosition(step+1);
    const previous = waltzPosition(Math.max(0,step-1));
    const feet = [17,28,48,56].map((base,i) => {
      const partner = i<2 ? -1 : 1;
      const moving = (i===0 || i===3) === (step%2===0);
      const foot = i%2 ? 1 : -1;
      // При смене направления ограничиваем вынос свободной ноги,
      // чтобы она не проходила через опорную.
      function landing(at,n) {
        const width = n%3===0 ? 3.2 : 4.6;
        return [at.x + partner*11.3*at.side + foot*width, 74 + at.y + partner*6*at.depth];
      }
      const [ax,ay] = landing(moving ? previous : support, moving ? Math.max(0,step-1) : step);
      const [zx,zy] = landing(moving ? next : support, moving ? step+1 : step);
      const u = ease(progress);
      const lift = moving ? 2.5*Math.sin(Math.PI*progress)**2 : 0;
      const center = i<2 ? gx : bx;
      const reach = (mix(ax,zx,u)-center)*foot;
      const lateral = Math.max(1.9,Math.min(8,reach));
      return [mix(base,center+foot*lateral,hold),mix(74,mix(ay,zy,u)-lift,hold)];
    });
    return {pose,feet,hold,side,depth,sway,level,ground:[y-6*depth,y+6*depth]};
  }

  // Контакты ног вычисляются в координатах дороги. Пока одна нога стоит
  // в точке опоры, вторая проходит по дуге к следующему отпечатку.
  function groundStep(motion, foot) {
    const { distance, pointAt, scale, spacing } = motion;
    const cycle = motion.phase / (2 * Math.PI) + foot * .5;
    const phase = cycle - Math.floor(cycle);
    const start = distance - phase * 2 * spacing;
    const swing = clamp((phase-.5)*2);
    const contact = start + spacing * (.5 + 2*ease(swing));
    const ground = pointAt(contact);
    const center = pointAt(distance);
    const arc = Math.sin(Math.PI*swing);
    const weight = motion.strength;
    return {
      x: (ground.x-center.x)*weight/scale,
      y: (ground.y-center.y)*weight/scale - arc*weight*3.2,
      roll: arc*weight*(foot ? 13 : -13)
    };
  }

  function wavePose(t) {
    const pose = stand.slice();
    for (const i of [0, 1]) {
      const up = windowed(t, i * .065, .23 + i * .05, .72 + i * .06, 1);
      const angle = .58 + .38 * Math.sin((t - .2) * Math.PI * (i ? 7 : 8));
      const k = i ? 10 : 4;
      pose[k] = mix(stand[k], (i ? 64 : 10) + (i ? 1 : -1) * 9 * Math.sin(angle), up);
      pose[k+1] = mix(stand[k+1], 28 - 9 * Math.cos(angle), up);
    }
    return pose;
  }

  // Длительность в миллисекундах. Кнопка повтора запускает всю остановку.
  const episodes = [
    [['registration', 1420], ['ring', 1680], ['proposal', 2190], ['kiss', 1650]],
    [['toast', 2900], ['toss', 2150]],
    [['dinner', 2600], ['dance', 6750]],
    [['cake', 4250], ['cream', 1900]],
    [['sparklers', 3100], ['wind', 2150]],
    [['finale', 2100], ['wave', 1550], ['depart', 1750]]
  ];

  const scenes = [
    [[0,kneel],[.26,offer],[.43,offer],[.61,accept],[.73,accept],[.84,kneel],[1,stand]],
    [[0,stand],[.14,cupDown],[.33,cupUp],[.47,clink],[.51,clink],[.59,cupUp],[.71,sip],[.79,sip],[.92,cupDown],[1,stand]],
    [[0,stand],[.2,seated],[.34,biteLeft],[.48,seated],[.64,biteRight],[.78,seated],[1,stand]],
    [[0,stand],[.14,cakeReady],[.29,cakeCut],[.39,cakeCut],[.55,feedBride],[.61,feedBride],[.69,cakeCut],[.81,feedGroom],[.87,feedGroom],[1,stand]],
    [[0,stand],[.12,take],[.26,light],[.32,light],[.44,join],[.51,join],[.66,raise],[.8,arc],[.91,take],[1,stand]],
    wavePose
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

  function attr(node, key, value) {
    const text = String(value);
    if (node.getAttribute(key) !== text) node.setAttribute(key, text);
  }

  function move(node, x, y, angle = 0, scale = 1) {
    attr(node, 'transform', `translate(${x} ${y}) rotate(${angle}) scale(${scale})`);
  }

  function poseAt(frames, time) {
    const next = frames.findIndex(([end]) => time <= end);
    if (next <= 0) return next === 0 ? frames[0][1] : stand;
    const [start, from] = frames[next - 1];
    const [end, to] = frames[next];
    // Эрмитова интерполяция сохраняет скорость на проходных ключах и
    // тормозит на смене направления. Ограничение касательных исключает перелёт.
    const span = end - start;
    const u = (time - start) / span;
    return from.map((v, i) => {
      const delta = to[i] - v;
      if (!delta) return v;
      const tangent = k => {
        if (!frames[k]) return 0;
        const [at, values] = frames[k];
        const slope = (values[i] - (k < next ? v : to[i])) * span / (at - (k < next ? start : end));
        return slope * delta <= 0 ? 0 : 2 * slope * delta / (slope + delta);
      };
      return v + delta * ease(u) + u * (1-u) * ((1-u)*tangent(next-2) - u*tangent(next+1));
    });
  }

  function createRig(walker) {
    const svg = walker.querySelector('svg');
    const groom = svg.querySelector('.couple-groom');
    const bride = svg.querySelector('.couple-bride');
    const groomHead = groom.querySelector('.groom-head');
    const brideHead = bride.querySelector('.bride-head');
    const bun = bride.querySelector('.bride-bun');
    const veil = bride.querySelector('.couple-veil');
    const skirt = bride.querySelector('.dress-motion');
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

    const props = svgNode('g', layer, { class: 'couple-props' });
    const ring = artwork(props, `<circle r="3.3" stroke="#784115" stroke-width="2.6"/>
      <circle r="3.3" stroke="${gold}" stroke-width="1.6"/><path d="M-2-4 0-6 2-4 0-3Z" fill="white"/>`);
    const box = artwork(props, `<path d="M-5 0H5L4 4H-4Z" fill="#842540" stroke="${ink}"/>
      <path d="M-5 0Q0-3 5 0Z" fill="${cream}"/>
      <path d="M-5 0h10v-4Q0-7-5-4Z" stroke="${ink}" fill="#ad3752"/>`);
    const lid = box.lastElementChild;
    const glass = `<path d="M-3-11h6l-.7 5a2.3 3 0 0 1-4.6 0z" fill="${blue}" fill-opacity=".56" stroke="${cream}" stroke-width="1.1"/><path class="champagne" d="M-2-7h4l-.5 2h-3z" fill="${gold}"/><path d="M0-4v5m-2 0h4" fill="none" stroke="${cream}" stroke-width="1.2" stroke-linecap="round"/>`;
    const glasses = [artwork(props, glass), artwork(props, glass)];
    const champagne = glasses.map(g => g.querySelector('.champagne'));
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
    const slice = cake.querySelector('.cake-slice');
    const sparks = sticks.map(node => node.querySelectorAll('g'));
    // Неактивный реквизит не должен оставаться у начала координат SVG.
    // Метки сохраняют порядок слоёв при возврате к предыдущей сцене.
    const slots = new Map();
    function show(node, visible) {
      const slot = slots.get(node);
      if (slot) {
        if (visible && !node.parentNode) slot.after(node);
        if (!visible && node.parentNode) node.remove();
        return;
      }
      const display = visible ? '' : 'none';
      if (node.style.display !== display) node.style.display = display;
    }
    const extras = svgNode('g', svg, { class: 'couple-effects' });
    const notes = artwork(extras, `<path d="M-25 6V-5l8-2V4M17 0v-10l6 3" stroke="${gold}" stroke-width="2"/>
      <g fill="${gold}"><ellipse cx="-28" cy="6" rx="3.5" ry="2.4"/><ellipse cx="-20" cy="4" rx="3.5" ry="2.4"/><ellipse cx="14" rx="3.5" ry="2.4"/></g>`);
    const bouquet = artwork(extras, `<path d="M0 5l-4-12M1 5l4-13" stroke="#719982" stroke-width="2.5"/>
      <path d="M0 0l-7 4 3-6 4 2 5-3 1 6Z" fill="${gold}"/>
      <g fill="#d66a80" stroke="#fff4df" stroke-width="1.2"><circle cx="-4" cy="-8" r="4"/><circle cx="4" cy="-8" r="4"/><circle cy="-11" r="4.5"/><circle cy="-6" r="3" fill="#ffbc9e"/></g>`);
    const watchFace = artwork(extras, `<circle r="3.4" fill="${cream}" stroke="${gold}" stroke-width="1.3"/><path d="M0-2V0l1.5 1" stroke="${ink}" stroke-width="1.1"/>`);
    const kissHeart = artwork(extras, `<path d="M0 3C-8-2-2-5 0-2 2-5 8-2 0 3Z" fill="#c4445e" stroke="${cream}" stroke-width=".8"/>`);
    const affection = hearts.cloneNode(true);
    extras.append(affection);
    const fireworks = [gold, '#ff9da7', cream].map(color => artwork(extras,
      `<path d="M0-10v-5M0 10v5M10 0h5M-10 0h-5M7 7l4 4M-7-7l-4-4M7-7l4-4M-7 7l-4 4" stroke="${color}" stroke-linecap="round" stroke-width="1.8"/>
       <path d="M4-8l1-1M-4 8l-1 1M8 4l1 1M-8-4l-1-1" stroke="${cream}" stroke-width="2"/>`));
    const bites = [0, 1].map(() => artwork(props, `<path d="M0 0l8-4" stroke="${cream}" stroke-width="1.8"/><path d="M5-4l2-2.6 3.6 1.6-2 3Z" fill="#ffd8ab" stroke="${rose}" stroke-width="1"/>`));
    const blush = artwork(brideHead, '<path d="M45 25h2m8 0h2" stroke="#ed7474" stroke-width="2.8" stroke-linecap="round"/>');
    const faces = [groomHead, brideHead].map(head => ({
      eyes: head.querySelector('.eyes'),
      mouth: head.querySelector('.smile')
    }));

    function expression(action, time, stride, side = 1, dance) {
      const contact = action === 'kiss' && time > .34 && time < .71;
      const shy = action === 'proposal' ? windowed(time,.41,.61,.8,1) : 0;
      const track = action === 'toss' ? windowed(time,.25,.38,.82,.95) : 0;
      const flight = clamp((time-.38)/.44);
      const down = action === 'ring' ? windowed(time,.15,.4,.77,.96) :
        ['cake','dinner','watch','run'].includes(action) ? windowed(time,0,.21,.65,.9) : 0;
      const look = ['cream','kiss','glance','hug','finale','dance','proposal','registration','ring','toast'].includes(action);
      blush.style.opacity = .82*shy;
      faces.forEach(({eyes,mouth},i) => {
        const blink = action && Math.abs(time - (i ? .73 : .27)) < .022;
        const laughing = action === 'cream' && time > .53 && time < .85;
        const closed = contact || blink || laughing;
        const amazed = (action === 'cream' || action === 'ring') && time > .36 && time < .55;
        const turn = look ? windowed(time, i*.06, .22+i*.05,.76,1) : 0;
        const gaze = dance ? dance.side * 2.4 : 1;
        const shift = (i ? -1 : 1) * turn * gaze + track * side * flight * 1.65;
        const dy = down * 1.45 + (i ? shy : 0) + track * (2.6*flight - 1.55);
        attr(eyes,'transform',`translate(${shift.toFixed(1)} ${dy.toFixed(1)})`);
        attr(eyes,'d',closed ? 'M-4 0q1 1 2 0M2 0q1 1 2 0' : 'M-3 0v1M3 0v1');
        const pout = contact || (action === 'blow' && time > .22 && time < .55);
        attr(mouth,'d',amazed ? 'M-1 4a1 1 0 1 0 2 0a1 1 0 1 0-2 0' : pout ? 'M-.75 4h1.5' :
          action || stride ? 'M-2.5 3.5q2.5 3 5 0' : 'M-2 4q2 1.8 4 0');
        const kiss = action === 'kiss' ? windowed(time,.21,.36,.66,.81) : 0;
        attr(mouth,'transform',`translate(${(turn*gaze*(i ? -1 : 1)*(1+5.4*kiss)).toFixed(1)} 0)`);
      });
    }

    // Предметы рисуются в той же системе координат, что и кисти и обувь.
    const escapedRing = ring.cloneNode(true);
    extras.append(escapedRing);
    extras.insertBefore(box, escapedRing);
    const flyingVeil = veil.cloneNode();
    flyingVeil.removeAttribute('class');
    flyingVeil.setAttribute('fill-opacity', '.65');
    svg.insertBefore(flyingVeil, groom);
    const creamDot = artwork(extras, `<path d="M-3 1Q-4-1-2-2Q0-5 1-2Q4-2 3 1Q0 3-3 1" fill="white" stroke="#ce8769" stroke-width=".7"/>`);
    const surprise = artwork(extras, `<path d="M-4 1l-3-4M0 0v-6M4 1l3-4" stroke="${gold}" stroke-linecap="round" stroke-width="2"/>`);
    const phone = artwork(extras, `<rect x="-4" y="-11" width="8" height="13" rx="2" fill="#24212b" stroke="#f5dec2" stroke-width="1.2"/><circle cx="-1" cy="-8" r="1.3" fill="#acc9dd"/>`);
    const flash = burst.cloneNode(true);
    extras.append(flash);
    const print = artwork(extras, `<rect x="-16" y="-13" width="32" height="31" rx="1" fill="white" stroke="#39222a" stroke-width="1"/>
      <path d="M-13-10h26v21h-26Z" fill="#a9ccd4"/><path d="M-4 14h8" stroke="${rose}" stroke-width="1.5"/>`);
    const portrait = svgNode('g', print, { transform: 'scale(.48) translate(-37 -18)' });
    portrait.append(groomHead.cloneNode(true), brideHead.cloneNode(true));

    function vignette(action, t, hands, pose) {
      const dropped = action === 'ring';
      const opening = action === 'registration';
      const wind = action === 'wind';
      const dessert = action === 'cream';
      const selfie = action === 'selfie';
      show(escapedRing, opening || dropped);
      show(box, opening || dropped);
      if (opening || dropped) {
        const open = opening ? ramp(t,.56,.82) : 1;
        const release = dropped ? ramp(t,.16,.41) : 0;
        move(box, hands[1][0], hands[1][1]+1, -24*release, opening ? ramp(t,.16,.36) : 1-release);
        attr(lid,'transform',`rotate(${-110 * open} -5 0)`);
        if (opening) move(escapedRing, hands[1][0], hands[1][1]-2, 0, open);
      }
      show(flyingVeil, wind && t > .1 && t < .88);
      show(creamDot, dessert && t > .12 && t < .92);
      show(surprise, (dessert || dropped) && t > .38 && t < .55);
      show(phone, selfie && t > .09 && t < .82);
      show(flash, selfie && t > .44 && t < .54);
      show(print, selfie && t > .5);
      if (dropped) {
        const fall = clamp((t - .16) / .26);
        const roll = ramp(t, .4, .6);
        const pick = ramp(t, .67, .76);
        const x = t < .16 ? hands[1][0] : mix(35 + 3 * fall + 2 * roll, hands[1][0], pick);
        const y = t < .16 ? hands[1][1] - 2 : mix(31 + 39 * fall ** 2 - 4 * Math.sin(roll * Math.PI), hands[1][1] - 2, pick);
        move(escapedRing, x, y, 145 * roll, 1);
        move(surprise, 20, 6);
      }
      if (wind) {
        const flight = ramp(t, .1, .42);
        const caught = ramp(t, .4, .44);
        const returned = ramp(t, .72, .88);
        const x = mix(mix(52 - flight * 16, hands[1][0], caught), 52 + pose[2], returned);
        const y = mix(mix(16 - 15 * Math.sin(flight * Math.PI), hands[1][1], caught), 16 + pose[3], returned);
        const curl = windowed(t, .1, .27, .72, .88);
        attr(flyingVeil, 'transform', `translate(${x} ${y}) rotate(${curl * (146 + 15 * Math.sin(t * 14))}) scale(${1 - .38 * curl} ${1 - .23 * curl}) translate(-52 -16)`);
      }
      if (dessert) {
        const dab = ramp(t, .31, .38);
        move(creamDot, mix(hands[2][0], 26 + pose[0], dab), mix(hands[2][1], 24 + pose[1], dab), 0, .68 * (1 - ramp(t, .8, .92)));
        move(surprise, 27, 6);
      }
      if (selfie) {
        const [x, y] = hands[0];
        move(phone, x, y, -12, windowed(t,.09,.21,.7,.82));
        move(flash, x - 2, y - 9, t * 90, 1.7 * windowed(t, .44, .47, .49, .54));
        move(print, 38, mix(56, 43, ramp(t, .5, .72)), -8, windowed(t, .5, .69, .88, 1));
      }
    }

    function special(action, t, hands, side, pose) {
      vignette(action, t, hands, pose);
      const dance = action === 'dance';
      const finale = action === 'finale' || action === 'depart';
      const toss = action === 'toss';
      const romantic = ['hug', 'kiss', 'blow', 'finale'].includes(action);
      show(notes, dance);
      show(kissHeart, action === 'kiss');
      if (action === 'kiss') move(kissHeart, 37, 26, 0, windowed(t, .29, .4, .65, .74));
      show(affection, romantic);
      show(watchFace, (action === 'watch' || action === 'run') && t > .1 && t < .86);
      show(bouquet, toss);
      if (action === 'watch' || action === 'run') move(watchFace, ...hands[0], 0, windowed(t,.1,.2,.68,.86));
      if (dance) {
        move(notes, 38, -3 + 2 * Math.cos(t * Math.PI * 8), 5 * Math.sin(t * Math.PI * 4), .86);
        notes.style.opacity = windowed(t, 0, .14, .82, 1);
      }
      if (romantic) {
        const u = ramp(t, action === 'blow' ? .35 : .18, .94);
        const pulse = Math.sin(Math.PI * u);
        move(affection, 38, (action === 'blow' ? 27 : 10) * (1 - u) - 10 * u, 6 * Math.sin(t * 15), .65 + .45 * pulse);
        affection.style.opacity = clamp(pulse * 2);
      }
      if (toss) {
        const u = clamp((t - .38) / .44);
        const [x, y] = t < .38 ? hands[2] : [
          mix(tossPose[8] + tossPose[2], 38 + side * 46, u),
          mix(tossPose[9] + tossPose[3], 67, u) - 168 * u * (1 - u)
        ];
        move(bouquet, x, y, -20 + side * u * 430);
        bouquet.style.opacity = windowed(t, .03, .16, .92, 1);
      }
      fireworks.forEach((node, i) => {
        const u = clamp((t - i * .21) / .54);
        show(node, finale && u > 0 && u < 1);
        if (finale) {
          move(node, [13, 60, 37][i], [4, 0, -13][i] + 8 * u * u, i * 15 + u * 9, .15 + Math.sqrt(u));
          node.style.opacity = 1 - ramp(u, .42, 1);
        }
      });
    }

    let wasMoving = false;
    let lastWalkingStride = null;
    let lastAction = '';
    let lastPose = null;
    let transition;
    const stage = svgNode('g', svg);
    stage.append(...Array.from(svg.children).filter(node => node !== stage));
    for (const node of [...props.children, ...extras.children, props, extras, flyingVeil, chairs]) {
      const slot = document.createComment('scene');
      node.before(slot);
      slots.set(node, slot);
      node.remove();
    }
    const shadow = stage.querySelector('ellipse');
    const brideShadow = shadow.cloneNode();
    stage.insertBefore(brideShadow, floor);
    const brideGroup = svgNode('g', stage);
    stage.insertBefore(brideGroup, layer);
    brideGroup.append(...legs.slice(2), ...brideShoes, bride, ...arms.slice(2).flatMap(Object.values));

    // В вальсе ближний партнёр и ближняя пара рук меняются дважды.
    // Переставляем целые слои только при переходе через общую ось.
    const farArms = svgNode('g',stage);
    stage.insertBefore(farArms,floor);
    const nearArms = svgNode('g',stage);
    stage.insertBefore(nearArms,layer);
    const armSlots = arms.map(({outer}) => {
      const anchor = document.createComment('arm');
      outer.before(anchor);
      return anchor;
    });
    let danceOrder = null;
    function orderDancers(frame) {
      const order = frame ? (frame.depth < 0 ? 2 : 0) + (frame.side < 0 ? 1 : 0) : null;
      if (order === danceOrder) return;
      danceOrder = order;
      if (!frame) backHair.style.clipPath = backVeil.style.clipPath = '';
      stage.insertBefore(brideGroup, frame && frame.depth < 0 ? floor : nearArms);
      arms.forEach((arm,i) => {
        const joined = i===1 || i===2;
        if (!frame) {
          armSlots[i].after(...Object.values(arm));
          return;
        }
        const parent = joined === (frame.side >= 0) ? nearArms : farArms;
        parent.append(...Object.values(arm));
      });
    }

    // Вид со спины для прогулки и поворотов вальса.
    const backHair = artwork(groomHead, `<circle cx="22.5" cy="20.6" r="9.6" fill="#241e20"/>
      <path d="M16 19Q19 14 26 16M19 25q4 2 8-1" stroke="#494043" stroke-linecap="round"/>`);
    const jacket = artwork(groom, `<path d="M16 33Q22 27 29 33L30 54H15Z" fill="${ink}"/>
      <path d="M17 35Q23 38 28 35M22 36V51" stroke="#50444a" stroke-width=".9"/>`);
    const backVeil = artwork(brideHead, `<circle cx="52" cy="21" r="9.8" fill="#aa481d" stroke="#271c22"/>
      <path d="M45 17Q52 22 59 17Q65 31 66 49Q52 54 38 49Q41 29 45 17Z" fill="#fff8ed" fill-opacity=".86" stroke="#d9cdc2"/>
      <path d="M48 21L45 43M56 21L60 43" stroke="#fff" stroke-width="1.6"/>
      <path d="M45 17Q52 21 59 17" stroke="${gold}" stroke-width="2.4"/>`);
    // Волосы закрывают лицо со стороны затылка при повороте в профиль.
    function turnHead(node, amount, fromLeft) {
      node.style.opacity = amount > 0 ? 1 : 0;
      if (amount > 0 && amount < 1) {
        const edge = ((1-amount)*100).toFixed(1) + '%';
        node.style.clipPath = fromLeft ? `inset(0 ${edge} 0 0) fill-box` : `inset(0 0 0 ${edge}) fill-box`;
      } else if (node.style.clipPath) node.style.clipPath = '';
    }

    function turnAround(back, frame, pivot) {
      const angle = Math.PI * back;
      const profile = Math.sin(angle);
      const facingAway = ramp(-Math.cos(angle),-.32,.32);
      if (frame) {
        turnHead(backHair, ramp(-frame.depth,.26,.64), frame.side > 0);
        turnHead(backVeil, ramp(frame.depth,.26,.64), frame.side < 0);
        jacket.style.opacity = ramp(-frame.depth,.34,.6);
      } else {
        backHair.style.opacity = jacket.style.opacity = ramp(back,.36,.64);
        backVeil.style.opacity = facingAway;
      }

      if (Math.abs(profile) > .001) {
        attr(brideGroup,'transform',`translate(${pivot} 0) scale(${1-.24*profile**2} 1) translate(${-pivot} 0)`);
      } else if (brideGroup.hasAttribute('transform')) brideGroup.removeAttribute('transform');
    }

    function leave(progress) {
      const scale = 1 - ease(progress) * .36;
      attr(stage, 'transform', `translate(38 ${76 + ease(progress) * 24}) scale(${scale}) translate(-38 -76)`);
      stage.style.opacity = 1 - ramp(progress, .52, 1);
      walker.classList.toggle('has-left', progress === 1);
      if (progress === 1) walker.tabIndex = -1;
    }

    function restore() {
      stage.removeAttribute('transform');
      stage.style.opacity = '';
      walker.classList.remove('has-left');
      walker.removeAttribute('tabindex');
    }


    function clear() {
      orderDancers(null);
      lastWalkingStride = null;
      transition = null;
      lastPose = null;
      backHair.style.opacity = jacket.style.opacity = backVeil.style.opacity = 0;
      brideGroup.removeAttribute('transform');
      attr(shadow,'cx',38);
      attr(shadow,'cy',76.5);
      attr(shadow,'fill-opacity',.28);
      attr(shadow,'rx',22);
      show(brideShadow,false);
      restore();
      expression('', 0, 0);
      show(extras, false);
      show(props, false);
      show(chairs, false);
      show(veil, true);
      show(flyingVeil, false);
      lastAction = '';
      walker.classList.remove('is-performing','is-resting');
      delete walker.dataset.timingScene;
      [groom, bride, groomHead, brideHead, bun, veil, skirt].forEach(node => node.removeAttribute('transform'));
      show(layer, false);
      show(floor, false);
      for (const part of brideGroup.children) if (part !== bride) show(part, false);
    }

    function paint(pose, index, time, stride, action = '', side = 1, motion = {}) {
      const walking = !action && index < 0 && pose === stand;
      if (walking && Math.abs(stride) < .002) stride = 0;
      if (walking && stride === lastWalkingStride && !motion.sway && !motion.pass && !motion.facing && !transition && !wasMoving) return;
      wasMoving = Boolean(motion.sway || motion.pass || motion.facing);
      lastWalkingStride = walking ? stride : null;
      if (!walker.classList.contains('is-performing')) {
        walker.classList.add('is-performing');
        for (const part of brideGroup.children) show(part, true);
      }
      if (action !== lastAction) {
        if (lastAction === 'depart') restore();
        const discontinuity = lastPose && pose.some((v,i) => Math.abs(v-lastPose[i]) > 3);
        transition = discontinuity && !dismounting ? { from:lastPose, start:performance.now() } : null;
        lastAction = action;
      }
      if (transition) {
        const blend = ramp(performance.now()-transition.start,0,165);
        pose = pose.map((v,i) => mix(transition.from[i],v,blend));
        if (blend === 1) transition = null;
      }
      lastPose = pose;
      if (action === 'depart') leave(time);
      expression(action, time, stride, side, motion.waltz);
      show(extras, index === -2);
      show(layer, true);
      show(floor, true);
      if (action !== 'wind') show(flyingVeil, false);
      show(veil, action !== 'wind' || time <= .1 || time >= .88);

      const dance = motion.waltz;
      orderDancers(dance);
      const beat = action ? Math.sin(Math.PI * time) : 0;
      const lookDown = action === 'ring' ? windowed(time,.16,.38,.74,1) :
        [2,3].includes(index) ? beat * .6 : 0;
      const lean = action === 'kiss' ? windowed(time,.12,.36,.68,.92) :
        ['hug','glance','finale','selfie'].includes(action) ? beat * .6 : 0;
      const laugh = action === 'cream' ? windowed(time,.5,.58,.79,.9) * Math.sin(time*42) : 0;
      const running = action === 'run';
      const pass = motion.pass ?? 0;
      const step = stride * (running ? 4 : 2.6);
      const lift = stride * stride * (running ? 2.4 : .95);
      const [groomX, groomY, brideX, brideY] = pose;
      const gx = groomX + .85 * pass;
      const bx = brideX - .65 * pass;
      const gy = groomY - lift + laugh;
      const by = brideY - lift * .82 - .7 * laugh;
      const breeze = motion.sway || 0;
      const turn = dance ? dance.sway*4.5 : 0;
      const frameTilt = dance ? dance.hold * dance.side : 0;
      const shy = action === 'proposal' ? windowed(time,.44,.62,.81,1) : 0;
      const groomTilt = 4 * lookDown + turn - 2*frameTilt + 1.4 * pass;
      const brideTilt = turn + 2*frameTilt - 1.2*pass + shy*3;
      const radians = Math.PI / 180;
      const bodies = [[groom,gx,gy,22,51,groomTilt],[bride,bx,by,52,55,brideTilt]];
      for (const [node,x,y,cx,cy,angle] of bodies) {
        attr(node,'transform',`translate(${x} ${y}) rotate(${angle} ${cx} ${cy})`);
      }
      attr(groomHead,'transform',`rotate(${5*lean + 4*frameTilt + 6*lookDown - 2*pass + (motion.facing || 0)*4} 23 30)`);
      attr(brideHead,'transform',`rotate(${-5*lean - 7*lookDown - 5*frameTilt + 2*pass - 8*shy} 52 30)`);
      const back = action === 'depart' ? ramp(time,0,.24) : motion.facing || 0;
      turnAround(back,dance,52+bx);
      show(brideShadow,true);
      for (const [i,node] of [shadow,brideShadow].entries()) {
        const height = dance ? Math.max(0,-dance.level) : dismounting ? 0 : Math.max(0, -(i ? by : gy));
        attr(node,'cx',(i ? 52+bx : 22+gx).toFixed(1));
        attr(node,'cy',(76.5 + (dance ? dance.ground[i] : dismounting ? (i ? brideY : groomY) : 0)).toFixed(1));
        attr(node,'rx',((i ? 13 : 11) - height*.28 + Math.abs(stride)).toFixed(1));
        attr(node,'fill-opacity',(.27-height*.012).toFixed(2));
      }
      attr(bun,'transform',`translate(${-.45*pass} ${.35*lift})`);
      attr(veil,'transform',`rotate(${breeze + 3*stride - 1.2*turn + (dance ? 9*dance.hold*dance.side : 0)} 52 16)`);
      const hemScale = index === 2 ? 1 - brideY / 27 : 1;
      attr(skirt,'transform',`translate(52 42) rotate(${-.35*breeze - 3*stride - 1.3*turn}) scale(${dance ? 1+.14*dance.hold : 1} ${hemScale}) translate(-52 -42)`);

      // При прямом шаге ноги идут по очереди вперёд и назад в глубину кадра.
      // В танце ведущая нога ставится первой, вторая подбирается следом.
      const knee = index === 0 || action === 'ring' ? clamp(groomY / 14) : 0;
      const contacts = motion.pointAt && motion.strength > .01 && (!action || running)
        ? [groundStep(motion,0),groundStep(motion,1)] : null;
      const shoeSide = [0,1,1,0];
      const feet = dance ? dance.feet : [17,28,48,56].map((base,i) => {
        const man = i < 2;
        if (contacts) {
          const foot = contacts[shoeSide[i]];
          return [base+foot.x,74+foot.y];
        }
        const phase = i === 0 || i === 3 ? 1 : -1;
        const swing = Math.max(0, phase * stride);
        let offset = man ? groomX : brideX;
        let raise = swing * (running ? 5 : 3.2);
        if (lean) {
          offset *= 1 - .36 * lean;
        }
        const x = base + offset + (i===0 ? -6 : i===1 ? 6 : 0)*knee + phase*step*.32;
        const y = 74 + Math.min(0,man ? groomY : brideY) - raise + phase*pass*1.3;
        return [x,y];
      });
      const paths = feet.map(([x,y],i) => {
        const man = i < 2;
        const hipX = [18,26,48,55][i] + (man ? gx : bx);
        const hipY = man ? 53+gy : 58+(dance ? by : Math.min(0,by));
        const bend = Math.sqrt(Math.max(0, (man ? 21.5 : 16.5)**2 - (x-hipX)**2 - (y-hipY)**2)) / 2;
        const kneeX = mix(hipX,x,.48) + (i%2 ? 1 : -1)*bend*.49;
        const kneeY = mix(hipY,y,.52) + (i===0 ? 3*knee : i===1 ? -4*knee : 0);
        return `M${hipX} ${hipY} L${kneeX} ${kneeY} L${x} ${y}`;
      });
      const footwear = [...shoes, ...brideShoes];
      paths.forEach((path,i) => {
        if (i < 2) attr(trouserEdges[i],'d',path);
        attr(legs[i],'d',path);
        attr(footwear[i],'cx',feet[i][0]);
        attr(footwear[i],'cy',feet[i][1]);
        const angle = contacts ? contacts[shoeSide[i]].roll : (i===0 || i===3 ? -1 : 1) * stride * 12;
        attr(footwear[i],'transform',`rotate(${angle} ${feet[i].join(' ')})`);
      });

      // Плечо поворачивается с корпусом. Ограничиваем досягаемость кисти,
      // сгибаем локоть и передаём предметам фактическую позицию ладони.
      const hands = arms.map(({outer,inner,hand},i) => {
        const [,tx,ty,cx,cy,angle] = bodies[i < 2 ? 0 : 1];
        const a = radians * angle;
        const shoulder = [16,29,45,58][i] - cx;
        const joined = i===1 || i===2;
        const px = dance ? mix(shoulder, (i<2 ? 1 : -1)*3*dance.side + (joined ? -5 : 5)*dance.depth, dance.hold)
          : shoulder * (1-.38*Math.sin(Math.PI*back));
        const py = (i < 2 ? 35 : 36) - cy;
        const sx = tx + cx + px*Math.cos(a) - py*Math.sin(a);
        const sy = ty + cy + px*Math.sin(a) + py*Math.cos(a);
        const swing = i===0 ? -pass : i===3 ? pass : 0;
        const dx = pose[4+i*2] + tx + swing*3 - sx;
        const dy = pose[5+i*2] + ty - Math.abs(swing)*1.8 - sy;
        const length = Math.hypot(dx,dy);
        const reach = Math.min(1, (dance ? 21 : 18) / Math.max(.01,length));
        const x = sx + dx * reach;
        const y = sy + dy * reach;
        const fold = Math.sqrt(Math.max(0,81 - length*length/4));
        const ex = (sx+x)/2 + (i%2 ? 1 : -1)*fold*.49;
        const ey = (sy+y)/2 + fold*(dance && !joined ? .38 : .82);
        const d = `M${sx} ${sy} L${mix(sx,ex,.78)} ${mix(sy,ey,.78)} Q${ex} ${ey} ${mix(ex,x,.22)} ${mix(ey,y,.22)} L${x} ${y}`;
        attr(outer,'d',d);
        attr(inner,'d',d);
        attr(hand,'cx',x);
        attr(hand,'cy',y);
        return [x,y];
      });
      show(props, index >= 0);
      show(chairs, index === 2);
      if (index === 2) chairs.style.opacity = windowed(time,0,.12,.85,1);
      if (index === -2) special(action, time, hands, side, pose);
      if (index < 0) return;

      const [left, groomHand] = hands;
      const between = (start, end) => time > start && time < end;
      show(ring, index === 0 && time < .89);
      if (index === 0) {
        const transfer = ramp(time,.46,.63);
        move(ring, mix(groomHand[0],hands[2][0],transfer), mix(groomHand[1]-2,hands[2][1]-1,transfer),
          0, 1 - .55*transfer);
        ring.style.opacity = 1 - ramp(time,.78,.89);
      }
      show(hearts, (index === 0 && between(.37, .79)) || (index === 5 && between(.18, .93)));
      if (index === 0 || index === 5) {
        const rise = index === 0 ? (time - .37) / .42 : (time - .18) / .75;
        const pulse = Math.sin(Math.PI * clamp(rise));
        move(hearts, 38, 9 - 14 * rise, Math.sin(time * 12) * 7, .55 + .52 * pulse);
        hearts.style.opacity = clamp(pulse * 3);
      }
      glasses.forEach((node, i) => {
        show(node, index === 1 && between(.11, .94));
        if (index !== 1) return;
        node.style.opacity = windowed(time,.11,.17,.88,.94);
        const [x, y] = hands[i + 1];
        const angle = 7 * windowed(time,.34,.47,.51,.59) - 31 * windowed(time,.59,.71,.79,.91);
        const sign = i ? -1 : 1;
        move(node, x, y, sign * angle);
        const ripple = Math.max(0,time-.47)*32;
        const slope = sign * (.035*angle + Math.sin(ripple)*Math.exp(-ripple*.38));
        const level = -7.6 + 1.6*ramp(time,.68,.82);
        attr(champagne[i], 'd', `M-2 ${level+slope} L2 ${level-slope} L1.7 -5 Q0 -3 -1.7 -5Z`);
      });
      show(burst, index === 1 && between(.45, .56));
      if (index === 1) move(burst, 37.5, 21, time * 80, .85 * windowed(time,.45,.48,.5,.56));
      show(table, (index === 2 || index === 3) && between(.09, .92));
      if (index === 2 || index === 3) table.style.opacity = windowed(time,.09,.17,.85,.92);
      show(plates, index === 2 && between(.13, .88));
      if (index === 2) plates.style.opacity = windowed(time,.13,.18,.82,.88);
      forks.forEach((node, i) => {
        show(node, index === 2 && between(.16, .81));
        if (index === 2) {
          const bite = i ? windowed(time,.48,.64,.65,.78) : windowed(time,.2,.34,.35,.48);
          move(node, ...hands[i+1], (i ? 1 : -1) * (146-122*bite), .78*windowed(time,.16,.2,.78,.81));
        }
      });
      show(cake, index === 3 && between(.10, .91));
      if (index === 3) {
        cake.style.opacity = windowed(time,.1,.17,.87,.91);
        move(slice, 5 * ramp(time, .27, .38), 0);
        slice.style.opacity = 1 - ramp(time, .37, .43);
      }
      bites.forEach((node, i) => {
        const active = index === 3 && (i ? between(.69, .87) : between(.38, .61));
        show(node, active);
        if (!active) return;
        const [x, y] = hands[i + 1];
        attr(node, 'transform', `translate(${x} ${y}) scale(${i ? -1 : 1} 1)`);
        node.style.opacity = i ? windowed(time,.69,.73,.81,.87) : windowed(time,.38,.42,.55,.61);
      });
      show(knife, index === 3 && between(.13, .36));
      if (index === 3) {
        move(knife, mix(groomHand[0],hands[2][0],.5), groomHand[1], -9 + 15*ramp(time,.14,.29));
        knife.style.opacity = windowed(time,.13,.17,.32,.36);
      }
      const sparklerScene = index === 4;
      show(match, sparklerScene && between(.16, .33));
      if (sparklerScene) move(match, ...left, 0, windowed(time,.16,.23,.3,.33));
      const join = ease(clamp((time - .32) / .12));
      const spread = ease(clamp((time - .51) / .15));
      const twirl = Math.sin(clamp((time - .65) / .22) * Math.PI) * 8;
      sticks.forEach((node, i) => {
        show(node, sparklerScene && between(.08, .96));
        if (!sparklerScene) return;

        const direction = i === 0 ? 1 : -1;
        const angle = direction * (23 * join * (1 - spread) - (25 + twirl) * spread);
        move(node, ...hands[i + 1], angle);
        node.style.opacity = clamp(Math.min((time - .08) / .07, (.96 - time) / .07));

        const ignition = i === 0 ? .29 : .45;
        const glow = clamp((time - ignition) / .045) * clamp((.91 - time) / .15);
        const tick = (time - ignition) * 33 + i * 2;
        const [rays, flecks] = sparks[i];
        rays.style.opacity = glow;
        flecks.style.opacity = glow * (.65 + .2 * Math.sin(tick));
        move(rays, 0, -11, Math.sin(tick * .4) * 12, .94 + .1 * Math.sin(tick));
        move(flecks, 0, -11, -angle);
        for (let n=0; n<flecks.children.length; n++) {
          const particle = flecks.children[n];
          const age = (Math.max(0,tick)*.31 + n*.23) % 1;
          const theta = n*2.4 + Math.floor(Math.max(0,tick)*.31 + n*.23)*.71;
          attr(particle,'cx',(Math.cos(theta)*age*14).toFixed(1));
          attr(particle,'cy',(Math.sin(theta)*age*12 + 8*age*age).toFixed(1));
          attr(particle,'opacity',(1-age*age).toFixed(2));
        }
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
      [shadow,brideShadow,...people.flat()].forEach(node => node.removeAttribute('opacity'));
    }

    function dismount(phase, approach = 0) {
      transition = null;
      dismounting = true;
      const left = ramp(phase,.21,.78);
      const right = ramp(phase,.43,.95);
      const join = ramp(phase,.73,1);
      const pose = [
        -21*(1-left) + 12*(1-ramp(phase,.11,.29)), -19*(1-left),
        21*(1-right) - 12*(1-ramp(phase,.33,.51)), -19*(1-right),
        14,50, mix(31,36,join),mix(49,43,join),
        mix(43,39,join),mix(49,43,join),60,49
      ];
      const stride = Math.sin(phase*6*Math.PI) * windowed(phase,.14,.33,.78,.97);
      paint(pose,-1,0,stride+approach);
      people.forEach((nodes,index) => {
        const appearance = index ? ramp(phase,.35,.49) : ramp(phase,.11,.25);
        attr(index ? brideShadow : shadow,'opacity',appearance.toFixed(2));
        nodes.forEach(node => attr(node,'opacity',appearance.toFixed(2)));
      });
    }

    clear();
    return { clear, paint, dismount, finishDismount, blending: () => Boolean(transition) };
  }

  window.initTimingScenes = (walker, items, onSceneEnd, wake = () => {}) => {
    if (items.length !== scenes.length) return null;
    const icons = items.map(item => item.querySelector('.timing-icon-cutout'));
    if (icons.some(icon => !icon)) return null;
    const rig = createRig(walker);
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
      stopIdle();
      departed = false;
      reaction = null;
      delete walker.dataset.action;
      rig.clear();
    }

    function readSlots(canvas) {
      const routeOffset = 12;
      return icons.map((icon, index) => {
        const rect = icon.getBoundingClientRect();
        // Точка маршрута под парой выровнена по соседней карточке.
        return {
          index,
          side: rect.left + rect.width / 2 < window.innerWidth / 2 ? 1 : -1,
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

    function focus(anchor, ready, viewportTop) {
      currentAnchor = anchor;
      if (replayHold && Math.abs(anchor - replayHold.anchor) > 12) replayHold = null;
      // При быстром пролистывании не проигрываем очередь за верхней границей экрана.
      // Пропущенные сцены можно запустить кнопкой повтора.
      if (ready > .98 && replay === null && !playing?.replay && !replayHold) {
        while (nextIndex < slots.length && slots[nextIndex].y < viewportTop) {
          started = playing = null;
          onSceneEnd(nextIndex++);
        }
      }
      // Прокрутка обратно к предыдущей карточке освобождает пару от текущей сцены.
      if (playing && (ready === 0 || (!playing.replay && anchor < slots[playing.index].y - 110))) {
        started = playing = null;
      }
      if (started !== null) return slots[playing.index];
      if (ready > .98 && replay !== null) return slots[replay];
      if (replayHold) return null;
      while (nextIndex > 0 && anchor < slots[nextIndex - 1].y - 110) nextIndex--;

      const stop = slots[nextIndex];
      return ready > .98 && stop && anchor >= stop.y - 24 ? stop : null;
    }

    function reachedDistance(anchor) {
      const previous = slots[nextIndex - 1];
      return previous && anchor >= previous.y - 24 ? previous.distance : 0;
    }

    let runStart = null;
    const runPose = [0, 0, 0, 0, 17, 40, 37, 41, 38, 41, 63, 40];
    const checkTime = [0, 0, 0, 0, 27, 37, 36, 43, 39, 43, 60, 49];
    let idleTimer;
    let idleIndex = 0;
    let idleCount = 0;
    let reaction = null;
    let departed = false;
    const idleActions = ['glance', 'adjust', 'selfie', 'watch'];
    const greetings = ['wave', 'hug', 'blow'];

    function stopIdle() {
      walker.classList.remove("is-resting");
      idleCount = 0;
      if (idleTimer !== undefined) clearTimeout(idleTimer);
      idleTimer = undefined;
      if (reaction?.idle) reaction = null;
    }

    function startReaction(action, idle) {
      reaction = { action, idle, start: performance.now() };
      wake();
    }

    walker.addEventListener('click', () => {
      if (walker.disabled || departed || walker.hidden) return;
      stopIdle();
      if (reaction) return;
      startReaction(greetings[Math.floor(Math.random() * greetings.length)], false);
    });

    function playGesture(action, t, side = 1) {
      const frames = gestures[action === 'finale' ? 'hug' : action];
      const frame = action === 'dance' ? waltz(t) : null;
      const pose = frame ? frame.pose : action === 'wave' ? wavePose(t) : frames ? poseAt(frames,t) : stand;
      const walking = action === 'depart' ? ramp(t,0,.14) : 0;
      const phase = t * Math.PI * 6;
      rig.paint(pose, -2, t, walking * Math.sin(phase), action, side, { pass: walking * Math.cos(phase), waltz: frame });
    }

    function draw(now, stop, arrived, stride, inView = false, settled = false, motion = {}) {
      rig.finishDismount();
      if (!inView || arrived || settled || reaction || !motion.running) runStart = null;
      const stationary = !stop && inView && settled && !departed;
      if (!stationary) stopIdle();
      else walker.classList.toggle('is-resting',!reaction);
      if (departed && !stop && settled) return false;
      departed = false;
      if (reaction) {
        const t = clamp((now - reaction.start) / (reaction.action === 'selfie' ? 2450 : 1500));
        attr(walker, 'data-action', reaction.action);
        playGesture(reaction.action, t);
        if (t === 1) {
          if (started !== null) started += now - reaction.start;
          reaction = null;
        }
        return true;
      }
      if (!stop || !arrived) {
        delete walker.dataset.timingScene;
        if (motion.running && inView && !settled) {
          runStart ??= now;
          const t = clamp((now - runStart) / 570);
          const check = windowed(t, 0, .22, .52, .85);
          const pose = runPose.map((v, i) => mix(v, checkTime[i], check));
          attr(walker, 'data-action', 'run');
          rig.paint(pose, -2, t, stride, 'run', 1, motion);
          return true;
        }
        delete walker.dataset.action;
        rig.paint(stand, -1, 0, stride, '', 1, motion);
        if (stationary && idleCount < idleActions.length && idleTimer === undefined) {
          idleTimer = setTimeout(() => {
            idleTimer = undefined;
            idleCount++;
            if (!document.hidden) startReaction(idleActions[idleIndex++ % idleActions.length], true);
          }, 3600);
        }
        return rig.blending();
      }

      if (started === null) {
        started = now;
        playing = { index: stop.index, replay: replay === stop.index };
        if (playing.replay) replay = null;
      }
      const sequence = episodes[stop.index];
      let elapsed = now - started;
      let part = 0;
      while (part < sequence.length - 1 && elapsed >= sequence[part][1]) {
        elapsed -= sequence[part][1];
        part++;
      }
      const [action, duration] = sequence[part];
      const time = clamp(elapsed / duration);
      attr(walker, 'data-timing-scene', stop.index + 1);
      attr(walker, 'data-action', action);
      const mainScene = ['proposal','toast','dinner','cake','sparklers','wave'].includes(action);
      if (mainScene) {
        const scene = scenes[stop.index];
        const pose = typeof scene === 'function' ? scene(time) : poseAt(scene, time);
        rig.paint(pose, stop.index, time, 0, action);
      } else playGesture(action, time, stop.side);
      if (time === 1) {
        departed = action === 'depart';
        delete walker.dataset.timingScene;
        delete walker.dataset.action;
        if (playing.replay) replayHold = { index: stop.index, anchor: currentAnchor };
        else nextIndex += 1;
        onSceneEnd(stop.index);
        started = playing = null;
      }
      return true;
    }

    return {
      measure, geometryChanged, focus, reachedDistance, draw, reset,
      stopIdle,
      board(phase, approach) {
        stopIdle();
        reaction = null;
        departed = false;
        attr(walker, 'data-action', 'board');
        rig.dismount(1 - phase, approach);
      },
      dismount(phase) {
        stopIdle();
        reaction = null;
        departed = false;
        delete walker.dataset.action;
        delete walker.dataset.timingScene;
        rig.dismount(phase);
      },
      isPlaying: () => started !== null,
      requestReplay(index) {
        started = playing = reaction = replayHold = null;
        replay = index;
        stopIdle();
      },
      heldDistance: () => replayHold ? slots[replayHold.index]?.distance : undefined
    };
  };
})();
