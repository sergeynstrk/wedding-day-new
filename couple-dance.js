// Подвижная бумажная вырезка. Координаты деталей в kids-sticker.webp (1024 × 1152).
(() => {
  'use strict';
  const frame = document.querySelector('.couple-photo-inner');
  const image = frame?.querySelector('img');
  if (!image || !window.IntersectionObserver) return;
  const motion = matchMedia('screen and (prefers-reduced-motion: no-preference)');
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden', 'true');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const width = 1024, height = 1152, headroom = 88, gutter = 112;
  const stageWidth = width + 2 * gutter;
  canvas.style.height = (height + headroom) / height * 100 + '%';
  let scale;

  // Вырезаем детали один раз. Небольшой запас ткани под пиджаком и юбкой
  // закрывает стыки, когда ноги поворачиваются относительно корпуса.
  function piece(x, y, width, height, outline, overlap = 0) {
    const layer = document.createElement('canvas');
    layer.width = width;
    layer.height = height + overlap;
    const pen = layer.getContext('2d');
    pen.translate(-x, overlap - y);
    pen.clip(new Path2D(outline));
    if (overlap) pen.drawImage(image, x, y, width, 3, x, y - overlap, width, overlap);
    pen.drawImage(image, x, y, width, height, x, y, width, height);
    return () => ctx.drawImage(layer, x, y - overlap);
  }

  function buildDance() {
    const boy = piece(140, 0, 293, 655, `M140 0H432V278L409 335L395 414L399 466
      L416 541L428 644L307 645L290 651L190 641L184 623L187 529L199 447
      Q204 344 178 290L174 263L140 253Z`);
    const girl = piece(525, 0, 400, 860, `M525 0H925V312L788 332V350L785 486
      L792 540L816 652L810 694L816 733L824 745L847 732L858 719L925 757V853H791L772 834L707 839
      L698 845L683 841L651 840L614 832L582 845H525V710L550 674L588 570
      L625 521L636 482Q606 485 567 469L540 418Z`);
    // Под свободной рукой видна ткань с противоположной стороны платья.
    const skirt = piece(532, 342, 122, 420, `M642 357L648 533L609 749L534 760
      L581 635L614 549L628 526L633 484L612 430L639 358Z`);
    // Общая обводка за обеими частями руки не пересекает сгиб локтя.
    function limb(x, y, w, h, contour) {
      const edge = new Path2D(contour);
      const draw = piece(x, y, w, h, edge);
      return () => {
        draw();
        outline(edge);
      };
    }
    const coatArm = limb(125, 261, 108, 223, `M163 280Q166 271 178 268L206 276Q224 298 222 328
      Q210 350 203 376L200 448Q197 479 159 479Q132 479 132 448Q133 428 140 412
      Q142 373 151 336Q153 312 163 280Z`);
    const coatCuff = limb(120, 427, 82, 283, `M128 467Q136 433 163 433Q194 433 197 454
      L189 504L184 578L182 622Q195 644 193 684Q192 692 186 688L181 685L176 660
      L173 662L174 679L180 690Q199 699 188 705Q158 703 151 690Q139 664 141 651
      L141 635L131 620L125 528Z`);
    const puff = limb(777, 333, 100, 262, `M788 359Q807 339 830 348Q849 354 856 390
      Q871 430 840 455Q861 462 834 479Q847 547 846 571Q845 595 823 593
      Q810 592 806 583L789 516L787 484L780 435Z`);
    const forearm = limb(798, 544, 72, 204, `M803 572Q810 552 825 552Q844 552 846 577
      L847 654Q867 716 835 736Q817 749 821 726Q810 716 814 675L819 650Z`);
    const sleeve = piece(381, 249, 143, 370, `M383 275L408 251L475 305L524 549
      L518 589L491 604L461 612L429 531L399 435L391 391Z`);
    const arm = piece(503, 440, 135, 182, `M511 587L577 458L590 442L628 457
      L627 508L558 616L530 617L518 605Z`);
    const hands = piece(448, 578, 100, 118, `M466 604L501 595L518 583L535 596
      L540 638L547 693H449L451 637Z`);

    // Обувь вырезана отдельно, чтобы опорная стопа оставалась неподвижной.
    const trouserLeg = piece(162, 646, 134, 414, 'M198 622H291L289 800L281 922L277 1060H162V718L198 710Z', 24);
    const trouserSeam = new Path2D('M183 639V715');
    const trousers = spread([
      { hip: [235, 645], ankle: 226,
        leg() {
          ctx.drawImage(image, 201, 646, 19, 75, 183, 636, 24, 80);
          trouserLeg();
          outline(trouserSeam);
        },
        shoe: piece(161, 1060, 123, 87, 'M189 1048H260L284 1100V1147H161V1086Z', 12) },
      { hip: [349, 645], ankle: 350,
        leg: piece(286, 646, 130, 414, 'M289 622H416V1060H306L292 810Z', 24),
        shoe: piece(298, 1060, 117, 87, 'M320 1048H388L415 1090V1147H298V1090Z', 12) }
    ], 34);
    const tights = spread([
      { hip: [652, 835], ankle: 640,
        leg: piece(587, 842, 107, 211, 'M610 818H694V1053H587Z', 24),
        shoe: piece(578, 1031, 104, 115, 'M578 1031L609 1032L612 1041H665L670 1031H682V1146H578Z') },
      { hip: [742, 835], ankle: 750,
        leg: piece(701, 842, 97, 211, 'M701 818H798V1053H701Z', 24),
        shoe: piece(704, 1031, 100, 115, 'M704 1031H723L726 1040H775L777 1031H804V1146H704Z') }
    ], 30);

    const jacket = new Path2D('M190 641L184 623L187 529L199 447Q204 344 178 290M172 267L186 261M391 360L393 410');
    const hem = new Path2D('M685 839L709 838M589 469L624 477L635 475L634 483M788 350L785 486L782 536');
    const seam = new Path2D('M469 599L472 614L487 616M518 608L531 601M508 587L519 577');
    function outline(path) {
      ctx.globalCompositeOperation = 'destination-over';
      ctx.strokeStyle = 'white';
      ctx.lineWidth = 11;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.stroke(path);
      ctx.globalCompositeOperation = 'source-over';
    }

    function pivot(x, y, angle) {
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.translate(-x, -y);
    }

    // Разводим ноги от бёдер, сохраняя высоту щиколоток и точку опоры.
    function spread(legs, amount) {
      return legs.map((leg, i) => {
        const [x, y] = leg.hip;
        const dx = leg.ankle - x, dy = 1048 - y;
        const angle = Math.atan2(i ? -amount : amount, dy);
        const anchor = x + dx * Math.cos(angle) - dy * Math.sin(angle);
        const drop = dy * (1 - Math.cos(angle)) - dx * Math.sin(angle);
        return { ...leg, angle, anchor, drop };
      });
    }

    // Свободная рука уравновешивает наклон, кисть догоняет плечо с задержкой.
    function balance(side, count, start) {
      const phase = Math.PI * count;
      const reach = side * Math.cos(phase - .16);
      const swing = .34 + .21 * reach + .14 * Math.sin(phase) ** 2;
      const follow = .10 + .12 * side * Math.cos(phase - .58);
      ctx.save();
      if (side === 1) {
        pivot(182, 294, swing * start);
        coatArm();
        pivot(160, 463, follow * start);
        coatCuff();
      } else {
        pivot(808, 393, -1.22 * swing * start);
        puff();
        pivot(824, 575, -1.28 * follow * start);
        forearm();
      }
      ctx.restore();
    }

    const beat = 900;
    const peaks = [64, 48, 60, 52];
    const smooth = x => x * x * (3 - 2 * x);
    const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    shadow.addColorStop(0, 'rgba(37, 3, 13, .5)');
    shadow.addColorStop(1, 'rgba(37, 3, 13, 0)');

    // Опорная нога меняется в воздухе. Между прыжками корпус немного
    // опускается, а подошва остаётся на месте до следующего толчка.
    function hop(time, legs, torso, joint, amplitude, kick) {
      const count = time / beat;
      const step = Math.floor(count);
      const t = count - step;
      const start = smooth(Math.min(1, count / .3));
      const weight = Math.cos(Math.PI * count) * start;
      const flight = Math.max(0, Math.min(1, (t - .25) * 2));
      const arc = 4 * flight * (1 - flight);
      const jump = peaks[step % peaks.length] * amplitude * arc;
      const bend = 26 * start * Math.max(0, Math.cos(2 * Math.PI * t));
      const tilt = .05 * weight;
      const support = weight > 0 ? legs[1] : legs[0];
      const center = (legs[0].ankle + legs[1].ankle) / 2;

      ctx.save();
      ctx.translate(center + weight * 24, 1134);
      ctx.scale(194 - 26 * arc, 16);
      ctx.globalAlpha = 1 - .63 * arc;
      ctx.fillStyle = shadow;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();

      ctx.save();
      ctx.translate(0, -jump);
      pivot(support.anchor, 1048, tilt);
      // В полёте одна нога уже подтягивается, пока другая готовится к посадке.
      legs.forEach((part, index) => {
        const side = index === 0 ? 1 : -1;
        const lift = smooth(Math.max(0, Math.min(1, side * weight * 1.3 + .36 * arc)));
        ctx.save();
        ctx.translate(0, part.drop - 68 * lift);
        pivot(...part.hip, part.angle + side * kick * lift);
        ctx.save();
        pivot(part.ankle, 1048, -part.angle - (part === support ? tilt * (1 - arc) : 0));
        part.shoe();
        ctx.restore();
        part.leg();
        ctx.restore();
      });
      ctx.translate(0, bend);
      const position = ctx.getTransform().transformPoint(joint);
      torso(count, start);
      ctx.restore();
      return { x: position.x / scale - gutter, y: position.y / scale - headroom };
    }

    // Ладони находятся в точке пересечения двух окружностей с радиусами
    // от плеча до кисти. Так обе руки сохраняют длину при наклоне.
    const left = { x: 402, y: 302 }, right = { x: 604, y: 462 };
    const grip = { x: 507, y: 606 };
    const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
    const bearing = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
    const r1 = distance(left, grip), r2 = distance(right, grip);
    function join(a, b) {
      const d = distance(a, b);
      const along = (r1 * r1 - r2 * r2 + d * d) / (2 * d);
      const across = Math.sqrt(Math.max(0, r1 * r1 - along * along));
      const ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
      const meet = { x: a.x + along * ux - across * uy, y: a.y + along * uy + across * ux };
      const first = bearing(a, meet) - bearing(left, grip);
      const second = bearing(b, meet) - bearing(right, grip);
      for (const [draw, angle] of [[sleeve, first], [arm, second], [hands, (first + second) / 2]]) {
        ctx.save();
        ctx.translate(meet.x, meet.y);
        ctx.rotate(angle);
        ctx.translate(-grip.x, -grip.y);
        draw();
        if (draw === hands) outline(seam);
        ctx.restore();
      }
    }

    return time => {
      ctx.setTransform(scale, 0, 0, scale, gutter * scale, headroom * scale);
      ctx.clearRect(-gutter, -headroom, stageWidth, height + headroom);
      const a = hop(time, trousers, (count, start) => {
        boy();
        outline(jacket);
        balance(1, count, start);
      }, left, 1, .095);
      const b = hop(Math.max(0, time - 33), tights, (count, start) => {
        ctx.save();
        ctx.translate(1410, 0);
        ctx.scale(-1, 1);
        skirt();
        ctx.restore();
        girl();
        outline(hem);
        balance(-1, count, start);
      }, right, 1.08, .145);
      join(a, b);
    };
  }

  let paint, visible = false, request = 0, start = 0;
  function resize() {
    const next = Math.min(1, image.clientHeight * Math.max(2, devicePixelRatio) / height);
    if (scale === next) return;
    scale = next;
    canvas.width = Math.round(stageWidth * scale);
    canvas.height = Math.round((height + headroom) * scale);
  }
  function tick(now) {
    if (!start) start = now;
    paint(now - start);
    request = requestAnimationFrame(tick);
  }
  function update() {
    const classes = document.documentElement.classList;
    const run = visible && motion.matches && !document.hidden &&
      (!classes.contains('envelope-active') || classes.contains('envelope-revealing'));
    if (run && !request) {
      paint = buildDance();
      resize();
      start = 0;
      paint(0);
      frame.append(canvas);
      frame.classList.add('is-dancing');
      request = requestAnimationFrame(tick);
    } else if (!run && request) {
      cancelAnimationFrame(request);
      request = 0;
      frame.classList.remove('is-dancing');
      canvas.remove();
      paint = null;
    }
  }
  image.decode().then(() => {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }).observe(frame);
    new MutationObserver(update).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    window.addEventListener('resize', () => { if (request) resize(); });
    motion.addEventListener('change', update);
    document.addEventListener('visibilitychange', update);
  }).catch(() => { /* Сохраняем обычное изображение, если анимация недоступна. */ });
})();
