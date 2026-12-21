(() => {
  "use strict";
  function initVenueRouteAnimation() {
    const canvas = document.getElementById("invitation") || document.querySelector(".magazine-canvas");
    const stack = document.getElementById("venueLocationsStack");
    const layer = document.getElementById("venueRouteLayer");
    const svg = document.getElementById("venueRouteSvg");
    const trackPath = document.getElementById("venueRouteTrack");
    const car = document.getElementById("venueRouteCar");
    const carSvg = document.getElementById("venueRouteCarSvg");
    const coupleSvg = document.getElementById("coupleConnectorSvg");
    const coupleTrack = document.getElementById("coupleConnectorTrack");
    const timingRouteStops = document.getElementById("timingRouteStops");
    const walker = document.getElementById("weddingCoupleWalker");
    if (!canvas || !stack || !layer || !svg || !trackPath || !car || !carSvg) return;

    // Части единой 2.5D-модели ретро-автомобиля (проекция с сохранением ширины 1:1)
    const c3d = {
      shadow: document.getElementById("car3dShadow"),
      rearRibbons: document.getElementById("car3dRearRibbons"),
      tireL: document.getElementById("car3dTireL"),
      tireR: document.getElementById("car3dTireR"),
      rearGroup: document.getElementById("car3dRearGroup"),
      rearBmpW: document.getElementById("car3dRearBumperW"),
      rearBmpB: document.getElementById("car3dRearBumperB"),
      rearFenL: document.getElementById("car3dRearFenderL"),
      rearFenR: document.getElementById("car3dRearFenderR"),
      frontFenL: document.getElementById("car3dFrontFenderL"),
      frontFenR: document.getElementById("car3dFrontFenderR"),
      mirrorL: document.getElementById("car3dMirrorL"),
      mirrorR: document.getElementById("car3dMirrorR"),
      body: document.getElementById("car3dBody"),
      tailLights: document.getElementById("car3dTailLights"),
      tailL: document.getElementById("car3dTailL"),
      tailR: document.getElementById("car3dTailR"),
      cabin: document.getElementById("car3dCabinShell"),
      rearGlass: document.getElementById("car3dRearGlass"),
      windshield: document.getElementById("car3dWindshield"),
      wsDetails: document.getElementById("car3dWsDetails"),
      wsGlare: document.getElementById("car3dWsGlare"),
      rvMirror: document.getElementById("car3dRearviewMirror"),
      hoodCrease: document.getElementById("car3dHoodCrease"),
      ribSolid: document.getElementById("car3dRibbonSolid"),
      ribDash: document.getElementById("car3dRibbonDash"),
      bouquet: document.getElementById("car3dBouquet"),
      grille: document.getElementById("car3dGrille"),
      grilleSlats: document.getElementById("car3dGrilleSlats"),
      lampOL: document.getElementById("car3dLampOuterL"),
      lampIL: document.getElementById("car3dLampInnerL"),
      lampOR: document.getElementById("car3dLampOuterR"),
      lampIR: document.getElementById("car3dLampInnerR"),
      frontBmp: document.getElementById("car3dFrontBumper"),
      bmpExtras: document.getElementById("car3dBumperExtras"),
      guardL: document.getElementById("car3dGuardL"),
      guardR: document.getElementById("car3dGuardR"),
      plate: document.getElementById("car3dPlate"),
      plateHeart: document.getElementById("car3dPlateHeart")
    };
    let lastCarMorph = -1;

    function projectCar3D(morph) {
      const eps = isDesktopMode ? 0.0015 : 0.008;
      if (Math.abs(morph - lastCarMorph) < eps && morph > 0.001 && morph < 0.999) return;
      if (Math.abs(morph - lastCarMorph) < 0.0005) return;
      lastCarMorph = morph;

      // Ортографический наклон камеры от 0° (чистый вид сверху) до 76° (вид спереди перед капотом).
      // Горизонтальная ось X инвариантна: ширина кузова и капота (±16.5) и крыльев (±20.6) всегда строго 1:1!
      const theta = (76 * morph * Math.PI) / 180;
      const cosT = Math.cos(theta);
      const sinT = Math.sin(theta);
      const py = (y, z) => y * cosT - (z - 15) * sinT;
      const f = (n) => n.toFixed(2);

      const yRoofBack = py(-16.0, 32.5);
      const yRoofFront = py(3.5, 32.5);
      const yWsBase = py(13.0, 20.5);
      const yRearBase = py(-23.0, 20.5);
      const yNoseTop = py(38.0, 17.5);
      const yFrontBot = py(38.8, 8.6);
      const yCabinTop = Math.min(yRearBase, yRoofBack);
      const rawRearBody = py(-37.5, 18.5);
      // Не обрезаем багажник на виде сверху (morph <= 0.72), а на виде спереди он естественно уходит за купол салона
      const yRearBody = morph > 0.72 ? Math.max(rawRearBody, yCabinTop + 2.2) : rawRearBody;

      // 1. Тень под передними колёсами
      if (c3d.shadow) {
        c3d.shadow.setAttribute("cy", f(py(30.5, -0.5)));
        c3d.shadow.setAttribute("rx", "22");
        c3d.shadow.setAttribute("ry", f(2.2 + 1.8 * sinT));
        c3d.shadow.setAttribute("fill-opacity", f(0.28 * morph));
      }

      // 2. Свадебные ленты позади заднего бампера (уходят за крышу по мере наклона камеры)
      if (c3d.rearRibbons) {
        const ribVis = 1 - smoothstep(0.45, 0.72, morph);
        if (ribVis <= 0.01) {
          c3d.rearRibbons.setAttribute("display", "none");
        } else {
          c3d.rearRibbons.removeAttribute("display");
          c3d.rearRibbons.setAttribute("opacity", f(ribVis));
          const yAnc = py(-39.0, 12.0);
          c3d.rearRibbons.setAttribute("transform", `translate(0 ${f(yAnc + 40 * cosT)}) scale(1 ${f(Math.max(0.2, cosT))})`);
        }
      }

      // 3. Передние шины под крыльями (естественно выходят снизу при виде спереди)
      const yTireTop = py(19, 10);
      const yTireBot = py(30.5, 0);
      axleY = (yTireTop + yTireBot) / 2;
      const tireH = Math.max(1.5, yTireBot - yTireTop);
      if (c3d.tireL && c3d.tireR) {
        c3d.tireL.setAttribute("y", f(yTireTop));
        c3d.tireL.setAttribute("height", f(tireH));
        c3d.tireR.setAttribute("y", f(yTireTop));
        c3d.tireR.setAttribute("height", f(tireH));
      }

      // 4. Задний бампер, задние крылья и габариты (остаются цельными с кузовом и уходят за салон после 50..76%)
      const rearVis = 1 - smoothstep(0.50, 0.76, morph);
      if (c3d.rearGroup && c3d.tailLights) {
        if (rearVis <= 0.01) {
          c3d.rearGroup.setAttribute("display", "none");
          c3d.tailLights.setAttribute("display", "none");
        } else {
          c3d.rearGroup.removeAttribute("display");
          c3d.tailLights.removeAttribute("display");
          c3d.rearGroup.setAttribute("opacity", f(rearVis));
          c3d.tailLights.setAttribute("opacity", f(rearVis));
          const yRB0 = py(-39.0, 12.0);
          const yRB1 = py(-41.2, 12.0);
          const rbD = `M-12 ${f(yRB0)} C-6 ${f(yRB1)}, 6 ${f(yRB1)}, 12 ${f(yRB0)}`;
          c3d.rearBmpW.setAttribute("d", rbD);
          c3d.rearBmpB.setAttribute("d", rbD);
          const rfy0 = py(-33.5, 15.0);
          const rfy1 = py(-30.5, 15.0);
          const rfy2 = py(-18.5, 15.0);
          const rfy3 = py(-16.2, 15.0);
          c3d.rearFenL.setAttribute("d", `M-16.2 ${f(rfy0)} L-20.2 ${f(rfy1)} C-20.8 ${f(py(-26.5, 15))}, -20.8 ${f(py(-21.5, 15))}, -20.2 ${f(rfy2)} L-16.2 ${f(rfy3)} Z`);
          c3d.rearFenR.setAttribute("d", `M16.2 ${f(rfy0)} L20.2 ${f(rfy1)} C20.8 ${f(py(-26.5, 15))}, 20.8 ${f(py(-21.5, 15))}, 20.2 ${f(rfy2)} L16.2 ${f(rfy3)} Z`);
          const yTail = py(-38.2, 18.0);
          c3d.tailL.setAttribute("y", f(yTail));
          c3d.tailR.setAttribute("y", f(yTail));
        }
      }

      // 5. Передние рельефные крылья (строго ±20.6 по ширине в любом ракурсе)
      const ffy0 = py(12.5, 19.5);
      const ffyMid = py(25.5, 18.0);
      const ffyBot = py(37.8, 9.5);
      if (c3d.frontFenL && c3d.frontFenR) {
        c3d.frontFenL.setAttribute(
          "d",
          `M-16.0 ${f(ffy0)} C-19.8 ${f(ffy0)}, -20.6 ${f(py(18.5, 19))}, -20.6 ${f(ffyMid)} C-20.6 ${f(py(33.5, 15))}, -20.2 ${f(ffyBot + 1.4)}, -16.0 ${f(ffyBot + 1.4)} Z`
        );
        c3d.frontFenR.setAttribute(
          "d",
          `M16.0 ${f(ffy0)} C19.8 ${f(ffy0)}, 20.6 ${f(py(18.5, 19))}, 20.6 ${f(ffyMid)} C20.6 ${f(py(33.5, 15))}, 20.2 ${f(ffyBot + 1.4)}, 16.0 ${f(ffyBot + 1.4)} Z`
        );
      }

      // 6. Боковые зеркала (постоянный размах ±22.4)
      const yMir = py(10.5, 22.8);
      if (c3d.mirrorL && c3d.mirrorR) {
        c3d.mirrorL.setAttribute("cy", f(yMir));
        c3d.mirrorL.setAttribute("ry", f(1.5 + 0.5 * sinT));
        c3d.mirrorR.setAttribute("cy", f(yMir));
        c3d.mirrorR.setAttribute("ry", f(1.5 + 0.5 * sinT));
      }

      // 7. Основной кузов и длинный капот ретро-седана (неизменная ширина ±16.5 от багажника до капота!)
      const yFrontNose = Math.max(yNoseTop + 1.5, yFrontBot + 1.2);
      if (c3d.body) {
        c3d.body.setAttribute(
          "d",
          `M-16.5 ${f(yRearBody + 4.5 * cosT)} C-16.5 ${f(yRearBody)}, -13.0 ${f(yRearBody)}, -8.0 ${f(yRearBody)} H8.0 C13.0 ${f(yRearBody)}, 16.5 ${f(yRearBody)}, 16.5 ${f(yRearBody + 4.5 * cosT)} V${f(yFrontNose - 5.2)} C16.5 ${f(yFrontNose - 0.5)}, 10.5 ${f(yFrontNose + 1.0)}, 0 ${f(yFrontNose + 1.2)} C-10.5 ${f(yFrontNose + 1.0)}, -16.5 ${f(yFrontNose - 0.5)}, -16.5 ${f(yFrontNose - 5.2)} Z`
        );
      }

      // 8. Купол салона: внутри бортов (±11.4) на виде сверху, поднимается со стойками (±14.2) на виде спереди
      const cabTopW = 11.4 + 1.0 * sinT;
      const cabBotW = 11.6 + 2.6 * sinT;
      const roofCrown = 2.2 * sinT;
      if (c3d.cabin) {
        c3d.cabin.setAttribute(
          "d",
          `M${f(-cabTopW)} ${f(yCabinTop + 2.0)} C${f(-cabTopW + 1.5)} ${f(yCabinTop - roofCrown)}, ${f(cabTopW - 1.5)} ${f(yCabinTop - roofCrown)}, ${f(cabTopW)} ${f(yCabinTop + 2.0)} L${f(cabBotW)} ${f(yWsBase)} C${f(cabBotW * 0.6)} ${f(yWsBase + 0.9 * cosT)}, ${f(-cabBotW * 0.6)} ${f(yWsBase + 0.9 * cosT)}, ${f(-cabBotW)} ${f(yWsBase)} Z`
        );
      }

      if (c3d.rearGlass) {
        if (yRearBase < yRoofBack - 1.2) {
          c3d.rearGlass.removeAttribute("display");
          c3d.rearGlass.setAttribute(
            "d",
            `M-10.8 ${f(yRearBase + 1.2)} C-6.5 ${f(yRearBase + 0.3)}, 6.5 ${f(yRearBase + 0.3)}, 10.8 ${f(yRearBase + 1.2)} L10.4 ${f(yRoofBack - 0.6)} H-10.4 Z`
          );
        } else {
          c3d.rearGlass.setAttribute("display", "none");
        }
      }

      if (c3d.windshield) {
        const wsTop = yRoofFront + 0.8;
        const wsBot = yWsBase - 0.8;
        passengers.setAttribute("transform", `translate(0 ${f((wsTop + wsBot) / 2)}) scale(1 ${f(Math.min(1, (wsBot - wsTop) / 11))})`);
        const wsTopW = 10.5 + 0.7 * sinT;
        const wsBotW = 11.0 + 1.9 * sinT;
        c3d.windshield.setAttribute(
          "d",
          `M${f(-wsTopW)} ${f(wsTop)} C-6 ${f(wsTop - 0.9 * sinT)}, 6 ${f(wsTop - 0.9 * sinT)}, ${f(wsTopW)} ${f(wsTop)} L${f(wsBotW)} ${f(wsBot)} C7 ${f(wsBot + 0.8 * cosT)}, -7 ${f(wsBot + 0.8 * cosT)}, ${f(-wsBotW)} ${f(wsBot)} Z`
        );
        if (c3d.wsDetails && c3d.wsGlare && c3d.rvMirror) {
          const detOp = smoothstep(0.28, 0.78, morph);
          c3d.wsDetails.setAttribute("opacity", f(detOp));
          c3d.wsGlare.setAttribute(
            "d",
            `M-8.8 ${f(wsBot - 1.6)} L-5.6 ${f(wsTop + 1.8)} M-5.2 ${f(wsBot - 1.6)} L-3.0 ${f(wsTop + 3.8)}`
          );
          c3d.rvMirror.setAttribute("y", f(wsTop + 1.5));
        }
      }

      // 9. Длинный капот, V-ленты и букетик роз (строго та же ширина ±16.5!)
      if (c3d.hoodCrease) {
        c3d.hoodCrease.setAttribute(
          "d",
          `M-14.2 ${f(yWsBase + 0.5)} C-8 ${f(yWsBase - 1.2 * sinT)}, 8 ${f(yWsBase - 1.2 * sinT)}, 14.2 ${f(yWsBase + 0.5)}`
        );
      }
      const yRibTip = yNoseTop - 0.4;
      if (c3d.ribSolid && c3d.ribDash) {
        c3d.ribSolid.setAttribute("d", `M-14.0 ${f(yWsBase + 0.7)} L0 ${f(yRibTip)} L14.0 ${f(yWsBase + 0.7)}`);
        c3d.ribDash.setAttribute("d", `M-11.0 ${f(yWsBase + 0.8)} L0 ${f(yRibTip - 1.8)} L11.0 ${f(yWsBase + 0.8)}`);
      }
      if (c3d.bouquet) {
        const yBq = py(27.5, 19.6);
        const bqScaleY = 0.78 + 0.22 * cosT;
        c3d.bouquet.setAttribute("transform", `translate(0 ${f(yBq)}) scale(1 ${f(bqScaleY)})`);
      }

      // 10. Передок: решётка радиатора, круглые фары (±14.4) и плавно раскрывающийся передний бампер
      const yGrTop = py(38.6, 16.4);
      const yGrBot = py(39.0, 9.2);
      const grH = Math.max(0.6, yGrBot - yGrTop);
      if (c3d.grille && c3d.grilleSlats) {
        c3d.grille.setAttribute("y", f(yGrTop));
        c3d.grille.setAttribute("height", f(grH));
        c3d.grille.setAttribute("rx", f(Math.min(2.2, grH * 0.42)));
        if (grH > 2.4) {
          c3d.grilleSlats.removeAttribute("display");
          const sTop = yGrTop + 0.9;
          const sBot = yGrBot - 0.9;
          c3d.grilleSlats.setAttribute(
            "d",
            `M-3.4 ${f(sTop)} V${f(sBot)} M0 ${f(sTop)} V${f(sBot)} M3.4 ${f(sTop)} V${f(sBot)}`
          );
        } else {
          c3d.grilleSlats.setAttribute("display", "none");
        }
      }

      const yLamp = py(37.4, 14.2);
      lights.setAttribute("transform", `translate(0 ${f(yLamp)})`);
      hazards.setAttribute("transform", `translate(0 ${f(yLamp)})`);
      const lampRx = 2.6 + 1.1 * sinT;
      const lampRy = 2.1 + 1.6 * sinT;
      if (c3d.lampOL && c3d.lampOR && c3d.lampIL && c3d.lampIR) {
        c3d.lampOL.setAttribute("cy", f(yLamp));
        c3d.lampOL.setAttribute("rx", f(lampRx));
        c3d.lampOL.setAttribute("ry", f(lampRy));
        c3d.lampOR.setAttribute("cy", f(yLamp));
        c3d.lampOR.setAttribute("rx", f(lampRx));
        c3d.lampOR.setAttribute("ry", f(lampRy));

        const inOp = smoothstep(0.25, 0.7, morph);
        c3d.lampIL.setAttribute("opacity", f(inOp));
        c3d.lampIR.setAttribute("opacity", f(inOp));
        c3d.lampIL.setAttribute("cy", f(yLamp));
        c3d.lampIL.setAttribute("rx", f(lampRx * 0.45));
        c3d.lampIL.setAttribute("ry", f(lampRy * 0.45));
        c3d.lampIR.setAttribute("cy", f(yLamp));
        c3d.lampIR.setAttribute("rx", f(lampRx * 0.45));
        c3d.lampIR.setAttribute("ry", f(lampRy * 0.45));
      }

      // На виде сверху бампер аккуратный узкий по носу (±11.2), при наклоне камеры плавно охватывает крылья (±21.2)
      const bmpHalfW = 11.2 + 10.0 * smoothstep(0.15, 0.75, morph);
      const yBmpTop = py(40.2, 10.2);
      const yBmpBot = py(40.2, 6.5);
      const bmpH = Math.max(1.8, yBmpBot - yBmpTop);
      if (c3d.frontBmp && c3d.bmpExtras) {
        c3d.frontBmp.setAttribute("x", f(-bmpHalfW));
        c3d.frontBmp.setAttribute("width", f(bmpHalfW * 2));
        c3d.frontBmp.setAttribute("y", f(yBmpTop));
        c3d.frontBmp.setAttribute("height", f(bmpH));
        c3d.frontBmp.setAttribute("rx", f(bmpH * 0.48));

        const extOp = smoothstep(0.45, 0.88, morph);
        c3d.bmpExtras.setAttribute("opacity", f(extOp));
        c3d.guardL.setAttribute("y", f(yBmpTop - 1.0));
        c3d.guardL.setAttribute("height", f(bmpH + 2.0));
        c3d.guardR.setAttribute("y", f(yBmpTop - 1.0));
        c3d.guardR.setAttribute("height", f(bmpH + 2.0));
        const pyPlate = yBmpTop + 0.3;
        c3d.plate.setAttribute("y", f(pyPlate));
        const hc = pyPlate + 2.3;
        c3d.plateHeart.setAttribute(
          "d",
          `M0 ${f(hc + 1.3)} C0 ${f(hc + 1.3)}, -1.9 ${f(hc + 0.1)}, -1.9 ${f(hc - 0.8)} C-1.9 ${f(hc - 1.4)}, -1.4 ${f(hc - 1.8)}, -0.9 ${f(hc - 1.8)} C-0.4 ${f(hc - 1.8)}, -0.1 ${f(hc - 1.4)}, 0 ${f(hc - 1.0)} C0.1 ${f(hc - 1.4)}, 0.4 ${f(hc - 1.8)}, 0.9 ${f(hc - 1.8)} C1.4 ${f(hc - 1.8)}, 1.9 ${f(hc - 1.4)}, 1.9 ${f(hc - 0.8)} C1.9 ${f(hc + 0.1)}, 0 ${f(hc + 1.3)}, 0 ${f(hc + 1.3)} Z`
        );
      }
    }

    const muravyovImg = stack.querySelector(".venue-location-secondary .venue-illustration");
    const bratsevoImg = stack.querySelector(".venue-location-main .venue-illustration");
    const firstBlock = stack.querySelector(".venue-location-secondary");
    const secondBlock = stack.querySelector(".venue-location-main");
    if (!muravyovImg || !bratsevoImg || !firstBlock || !secondBlock) return;

    const tlTrack = document.querySelector(".ob-timeline-line");
    const mobileTimeline = tlTrack?.closest(".ll-timeline");
    const timingItems = Array.from(document.querySelectorAll(".sm-timing__item"));
    const hasTimeline = Boolean(mobileTimeline && walker);
    if (hasTimeline) tlTrack.classList.add("has-couple-walker");

    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const replayButtons = [];
    const timingScenes = hasTimeline ? window.initTimingScenes?.(walker, timingItems, (index) => {
      replayButtons[index].disabled = false;
      timingRouteStops.children[index]?.setAttribute("visibility", "hidden");
    }, queue) : null;
    if (timingScenes) {
      timingItems.forEach((item, index) => {
        const button = document.createElement("button");
        const title = item.querySelector(".timing-text-box .clip-body");
        button.type = "button";
        button.className = "timing-replay";
        button.disabled = true;
        button.innerHTML = `
          <svg aria-hidden="true" viewBox="0 0 32 32" width="32" height="32">
            <path d="M24.5 11a9.5 9.5 0 1 0 .8 7M24.5 5.5V11H19"
              fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
            <path fill="currentColor" d="M16 20.5C14.8 19.3 11.6 17.4 11.6 15a2.4 2.4 0 0 1 4.4-1.3 2.4 2.4 0 0 1 4.4 1.3c0 2.4-3.2 4.3-4.4 5.5Z"/>
          </svg>`;
        button.setAttribute("aria-label", `Повторить сцену: ${title?.innerText || index + 1}`);
        button.addEventListener("click", () => {
          const rect = item.getBoundingClientRect();
          window.scrollTo({ top: window.scrollY + rect.top + (rect.height - window.innerHeight) / 2,
            behavior: "smooth" });
          timingScenes.requestReplay(index);
          queue();
        });
        walker.parentElement.append(button);
        replayButtons.push(button);
      });
    }
    const clamp01 = (v) => Math.max(0, Math.min(1, v));
    const smoothstep = (a, b, x) => {
      const t = clamp01((x - a) / (b - a));
      return t * t * (3 - 2 * t);
    };

    let pathLength = 0;
    let exitStartFrac = 0.8;
    let carSamples = [];
    let connLength = 0;
    let unifiedSamples = [];
    const mobileRouteLayout = window.matchMedia("(max-width: 780px)");
    let isDesktopMode = !mobileRouteLayout.matches;
    const viewportProbe = document.createElement("div");
    viewportProbe.className = "route-viewport-probe";
    canvas.append(viewportProbe);
    let mobileViewportHeight = viewportProbe.offsetHeight;
    let carStartLocal = [0, 0];
    let carEndLocal = [0, 0];
    let lastViewportW = window.innerWidth;
    let lastStackH = 0;
    let lastMobileTimelineH = 0;

    const tireTrail = { group: document.getElementById("venueTireTrail"), marks: [], shown: 0, spacing: 6.5 };
    let firstSceneDistance = 0;
    let coupleStartScale = 1;
    const footTrail = { group: document.getElementById("coupleFootTrail"), marks: [], shown: 0, spacing: 12 };

    // Повторная разметка после загрузки шрифтов часто сохраняет ту же кривую.
    const pathCache = new WeakMap();
    function samplePath(path, length, steps) {
      const d = path.getAttribute("d");
      const cached = pathCache.get(path);
      if (cached?.d === d && cached.steps === steps) return cached.points;
      const points = Array.from({ length: steps + 1 }, (_, i) => {
        const { x, y } = path.getPointAtLength(length * i / steps);
        return { x, y, angle: 0 };
      });
      pathCache.set(path, { d, steps, points });
      return points;
    }

    function buildTrail(trail, length, pointAt, origin, shape, mirrorOffset = 0) {
      const paper = paperSurfaces.map(surface => surface.getBoundingClientRect())
        .filter(rect => rect.width && rect.height);
      const fragment = document.createDocumentFragment();
      trail.marks = [];
      trail.shown = 0;
      for (let distance = trail.spacing; distance < length; distance += trail.spacing) {
        const point = pointAt(distance);
        const before = pointAt(distance - 2);
        const after = pointAt(distance + 2);
        const radians = Math.atan2(after.y - before.y, after.x - before.x);
        const angle = radians * 180 / Math.PI;
        // Цвет выбирается в центре каждого отпечатка, без маски размером со страницу.
        function tint(node, offset) {
          const x = point.x + origin.left - offset * Math.sin(radians);
          const y = point.y + origin.top + offset * Math.cos(radians);
          if (paper.some(r => x >= r.left && x <= r.right && y >= r.top && y <= r.bottom)) {
            node.setAttribute("class", "on-paper");
          }
        }
        const print = document.createElementNS(trail.group.namespaceURI, "path");
        print.setAttribute("d", shape(trail.marks.length));
        let mark = print;
        if (mirrorOffset) {
          mark = document.createElementNS(trail.group.namespaceURI, "g");
          const mirrored = print.cloneNode();
          print.setAttribute("transform", `translate(0 ${-mirrorOffset}) scale(1 0.7)`);
          mirrored.setAttribute("transform", `translate(0 ${mirrorOffset}) scale(1 -0.7)`);
          tint(mirrored, mirrorOffset);
          mark.append(print, mirrored);
        }
        tint(print, -mirrorOffset);
        mark.setAttribute("transform", `translate(${point.x} ${point.y}) rotate(${angle})`);
        if (trail !== footTrail) {
          mark.setAttribute("visibility", "hidden");
          fragment.appendChild(mark);
        }
        trail.marks.push(mark);
      }
      trail.group.replaceChildren(fragment);
    }

    function revealTrail(trail, distance) {
      const count = Math.min(trail.marks.length, Math.max(0, Math.floor(distance / trail.spacing)));
      // В SVG есть только уже пройденная часть пешеходного пути.
      if (trail === footTrail) {
        if (count > trail.shown) trail.group.append(...trail.marks.slice(trail.shown,count));
        while (trail.shown > count) trail.marks[--trail.shown].remove();
        trail.shown = count;
        return;
      }
      while (trail.shown < count) trail.marks[trail.shown++].removeAttribute("visibility");
      while (trail.shown > count) trail.marks[--trail.shown].setAttribute("visibility", "hidden");
    }

    function footprint(y) {
      return `M -0.5 ${y - 1.6} q 3 -0.4 3.7 1.4 q 0 1.7 -3.7 1.8 z
        M -3.5 ${y - 1.15} h 1.9 v 2.3 h -1.9 z`;
    }

    function heelPrint(y) {
      return `M -0.9 ${y - 1.1} Q 1.7 ${y - 2.4} 3.8 ${y}
        Q 1.8 ${y + 2.1} -0.9 ${y + 0.9} Z
        M -3.4 ${y - 0.65} a 0.65 0.65 0 1 0 0 1.3 a 0.65 0.65 0 1 0 0 -1.3 Z`;
    }

    function tirePrint(index) {
      const edge = [0.2, -0.12, 0.37, 0, -0.24, 0.13][index % 6];
      const inner = [0, 0.38, -0.24, 0.15][index % 4];
      return `M -3.24 ${-4.04 - edge} l 0.55 -0.3 1.22 0.25 0.35 0.92 1.26 0.62 -1.42 0.54 -0.85 -0.67 z
        M -0.44 ${-4.2 + edge} l 2.04 0.22 0.45 0.76 1.01 0.85 -1.82 0.33 -0.81 -0.54 z
        M ${-3.06 + inner} -1.9 l 3.52 -0.18 1.52 0.62 -1.36 0.92 -2.21 0.11 -0.61 -0.58 z
        M 1.92 -1.74 l 0.78 -0.15 0.42 0.64 -0.61 0.64 -0.65 -0.16 z
        M -3.04 0.47 l 1.76 -0.14 0.85 0.56 -0.58 0.77 -1.22 0.15 -0.46 -0.51 z
        M ${-0.1 + inner} 0.52 l 2.4 -0.24 0.92 0.61 -0.7 0.66 -2.06 0.16 -0.57 -0.53 z
        M -3.21 2.38 l 2.02 -0.22 0.99 0.46 -0.8 0.57 -0.43 0.9 -0.71 0.37 -0.82 ${-0.29 + edge} z
        M -0.21 2.54 l 2.65 -0.31 0.85 0.37 -1.3 0.66 -0.28 0.84 -1.01 0.33 -0.85 ${-0.24 - edge} 0.25 -0.87 z`;
    }

    const paperSurfaces = Array.from(canvas.querySelectorAll(
      "#venue .venue-address-card, #venue .clip-body, #venue .btn-paper-scrap, #timing .clip-body, #timing .num-cutout-box"
    )).filter(surface => !surface.closest(".venue-address-card") || surface.matches(".venue-address-card"));

    // Координаты в пространстве документа. При входе в сцену проверяем положение карточек.
    let geo = {
      canvasTop: 0,
      stackTop: 0,
      mCenter: 0,
      bCenter: 0,
      tlTop: 0,
      tlBottom: 0,
      tlHeight: 0,
      itemTops: []
    };

    // 7 эталонных волн тайминга (в координатах 44.57 x 548.09), сшиваемых в единый <path> с обходом заголовка
    const TL_WAVES = [
      [41.19, 42, 3.87, 48, 3.87, 85.32],
      [3.87, 124, 40.86, 128, 40.86, 166.93],
      [40.86, 204, 4.6, 200, 4.6, 238],
      [4.6, 276, 40.3, 276, 40.3, 314],
      [40.3, 352, 4.39, 354, 4.39, 392],
      [4.39, 430, 41.46, 430, 41.46, 468],
      [41.46, 506, 6, 510, 3.5, 543.87]
    ];

    function sampleCarAt(p) {
      const n = carSamples.length;
      if (!n) return { x: 0, y: 0, angle: 90 };
      const idx = clamp01(p) * (n - 1);
      const i0 = Math.floor(idx);
      const i1 = Math.min(n - 1, i0 + 1);
      const t = idx - i0;
      const a = carSamples[i0];
      const b = carSamples[i1];
      const dAng = ((b.angle - a.angle + 540) % 360) - 180;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        angle: a.angle + dAng * t
      };
    }

    function sampleCoupleAt(s) {
      const n = unifiedSamples.length;
      if (!n || !connLength) return { x: 0, y: 0 };
      const idx = clamp01(s / connLength) * (n - 1);
      const i0 = Math.floor(idx);
      const i1 = Math.min(n - 1, i0 + 1);
      const t = idx - i0;
      const a = unifiedSamples[i0];
      const b = unifiedSamples[i1];
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t
      };
    }

    function arcLengthAtY(targetY) {
      const n = unifiedSamples.length;
      if (!n) return 0;
      if (targetY <= unifiedSamples[0].mappedY) return 0;
      if (targetY >= unifiedSamples[n - 1].mappedY) return unifiedSamples[n - 1].s;
      let lo = 0;
      let hi = n - 1;
      while (hi - lo > 1) {
        const mid = (lo + hi) >> 1;
        if (unifiedSamples[mid].mappedY < targetY) lo = mid;
        else hi = mid;
      }
      const a = unifiedSamples[lo];
      const b = unifiedSamples[hi];
      const t = b.mappedY > a.mappedY ? (targetY - a.mappedY) / (b.mappedY - a.mappedY) : 0;
      return a.s + (b.s - a.s) * t;
    }

    let frame = null;
    let carCurrent = null;
    let carVelocity = 0;
    const walkSpeedFactor = 0.5;
    let connCurrent = null;
    let previousTime = 0;
    let isWalkingClass = false;
    const exitDuration = 1850;
    const walkStart = exitDuration + 400;
    let exitTime = 0;
    const exitDoors = document.getElementById("carExitDoors");
    let walkerUnit = 1;
    let walkStrength = 0;
    let walkDistance = 0;
    let previousScroll = null;
    let runningUntil = 0;
    let sway = 0;
    let boardStarted = null;
    let boarded = false;
    let carFrontGroundOffset = 0;
    let carSvgScale = 1;

    // Кривая с нулевой боковой скоростью и кривизной на обоих концах.
    function descendingCurve(fromX, fromY, toX, toY) {
      if (fromX === toX) return `L ${toX} ${toY}`;
      const dx = toX - fromX;
      const dy = toY - fromY;
      const subdivisions = 8;
      const yStep = dy / (3 * subdivisions);
      const xAt = (t) => fromX + dx * t ** 3 * (10 + t * (6 * t - 15));
      const xStep = (t) => dx * 30 * t ** 2 * (1 - t) ** 2 / (3 * subdivisions);
      const segments = [];
      for (let i = 0; i < subdivisions; i += 1) {
        const t0 = i / subdivisions;
        const t1 = (i + 1) / subdivisions;
        const y0 = fromY + dy * t0;
        const y1 = fromY + dy * t1;
        segments.push(`C ${xAt(t0) + xStep(t0)} ${y0 + yStep}, ${xAt(t1) - xStep(t1)} ${y1 - yStep}, ${xAt(t1)} ${y1}`);
      }
      return segments.join(" ");
    }

    function descendingWave(x, fromY, toY, sway) {
      const midY = (fromY + toY) / 2;
      return [
        descendingCurve(x, fromY, x + sway, midY),
        descendingCurve(x + sway, midY, x, toY)
      ].join(" ");
    }

    function buildPath() {
      const sy = window.scrollY || window.pageYOffset || 0;
      const cRect = canvas.getBoundingClientRect();
      const sRect = stack.getBoundingClientRect();
      const mRect = muravyovImg.getBoundingClientRect();
      const bRect = bratsevoImg.getBoundingClientRect();
      const fRect = firstBlock.getBoundingClientRect();
      const secRect = secondBlock.getBoundingClientRect();
      if (!sRect.width || !sRect.height) return;

      lastViewportW = window.innerWidth;
      lastStackH = sRect.height;
      previousCarProgress = null;

      geo.canvasTop = cRect.top + sy;
      geo.stackTop = sRect.top + sy;
      geo.stackLeft = sRect.left - cRect.left;
      geo.mCenter = mRect.top + sy + mRect.height * 0.5;
      geo.bCenter = bRect.top + sy + bRect.height * 0.5;
      geo.itemTops = timingItems.map((item) => item.getBoundingClientRect().top + sy);
      const sceneStops = timingScenes?.measure(cRect) ?? [];

      const W = sRect.width;
      const H = sRect.height;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      svg.setAttribute("width", String(W));
      svg.setAttribute("height", String(H));

      const midY = ((fRect.bottom + secRect.top) / 2) - sRect.top;
      isDesktopMode = !mobileRouteLayout.matches;
      const carViewBox = carSvg.viewBox.baseVal;
      const carStyle = getComputedStyle(car);
      carSvgScale = Math.min(parseFloat(carStyle.width) / carViewBox.width,
        parseFloat(carStyle.height) / carViewBox.height);
      const frontAngle = 76 * Math.PI / 180;
      const tireBottom = 30.5 * Math.cos(frontAngle) + 15 * Math.sin(frontAngle);
      carFrontGroundOffset = (tireBottom - carViewBox.y - carViewBox.height / 2) * carSvgScale;
      layer.hidden = false;
      let d = "";

      if (isDesktopMode) {
        // Элегантная каллиграфическая лента с кривизной <= кривизны круга на всём протяжении:
        // обе петли — точные наклонные дуги окружности (-8°, K = 0.552285), соединённые мягкой S-волной без горизонталей
        const K = 0.55228475;
        const rot = (dx, dy, deg) => {
          const r = (deg * Math.PI) / 180;
          const c = Math.cos(r);
          const s = Math.sin(r);
          return [dx * c - dy * s, dx * s + dy * c];
        };
        const add = (p, v) => [p[0] + v[0], p[1] + v[1]];
        const segStr = (c1, c2, p) =>
          `C ${c1[0].toFixed(1)} ${c1[1].toFixed(1)}, ${c2[0].toFixed(1)} ${c2[1].toFixed(1)}, ${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

        const mLeft = mRect.left - sRect.left;
        const mTop = mRect.top - sRect.top;
        const bRight = bRect.right - sRect.left;
        const bTop = bRect.top - sRect.top;

        const startPt = [mLeft - 56, mTop + mRect.height - carFrontGroundOffset];
        const endPt = [bRight + 68, bTop + bRect.height - carFrontGroundOffset];
        carStartLocal = startPt;
        carEndLocal = endPt;

        // Левая наклонная круговая петля (CW, радиус до 90px, наклон -8°)
        const carClearance = Math.ceil(Math.hypot(car.offsetWidth, car.offsetHeight) / 2);
        const sideRoom = Math.min(mRect.left, document.documentElement.clientWidth - bRect.right);
        const loopScale = Math.min(1, Math.max(.36, (sideRoom - carClearance - 6) / 186));
        const lR = 90 * loopScale;
        const lAng = -8;
        const lCenter = [mLeft - 96 * loopScale, midY + 76];
        const lQ0 = add(lCenter, rot(lR, 0, lAng));
        const lQ1 = add(lCenter, rot(0, lR, lAng));
        const lQ2 = add(lCenter, rot(-lR, 0, lAng));
        const lQ3 = add(lCenter, rot(0, -lR, lAng));
        const lInDir = rot(0, 1, lAng);
        const lOutDir = rot(1, 0, lAng);

        // Правая наклонная круговая петля (CCW, радиус до 84px, наклон -8°)
        const rR = 84 * loopScale;
        const rAng = -8;
        const rCenter = [bRight + 88 * loopScale, midY - 68];
        const rQ0 = add(rCenter, rot(0, rR, rAng));
        const rQ1 = add(rCenter, rot(rR, 0, rAng));
        const rQ2 = add(rCenter, rot(0, -rR, rAng));
        const rQ3 = add(rCenter, rot(-rR, 0, rAng));
        const rInDir = rot(1, 0, rAng);
        const rOutDir = rot(0, 1, rAng);

        const spanC = Math.hypot(rQ0[0] - lQ3[0], rQ0[1] - lQ3[1]);
        const spanE = Math.hypot(endPt[0] - rQ3[0], endPt[1] - rQ3[1]);

        d = [
          `M ${startPt[0].toFixed(1)} ${startPt[1].toFixed(1)}`,
          // Плавный вход (радиус изгиба > lR)
          segStr(
            [startPt[0] - 42, startPt[1] + 88],
            [lQ0[0] - lInDir[0] * 105, lQ0[1] - lInDir[1] * 105],
            lQ0
          ),
          // 3 четверти точной окружности левой петли (постоянный радиус lR)
          segStr(add(lQ0, rot(0, K * lR, lAng)), add(lQ1, rot(K * lR, 0, lAng)), lQ1),
          segStr(add(lQ1, rot(-K * lR, 0, lAng)), add(lQ2, rot(0, K * lR, lAng)), lQ2),
          segStr(add(lQ2, rot(0, -K * lR, lAng)), add(lQ3, rot(-K * lR, 0, lAng)), lQ3),
          // Широкая текучая диагональная S-волна через центр (радиус > 1000px, без горизонталей)
          segStr(
            [lQ3[0] + lOutDir[0] * (spanC * 0.38), lQ3[1] + lOutDir[1] * (spanC * 0.38)],
            [rQ0[0] - rInDir[0] * (spanC * 0.38), rQ0[1] - rInDir[1] * (spanC * 0.38)],
            rQ0
          ),
          // 3 четверти точной окружности правой петли (постоянный радиус rR)
          segStr(add(rQ0, rot(K * rR, 0, rAng)), add(rQ1, rot(0, K * rR, rAng)), rQ1),
          segStr(add(rQ1, rot(0, -K * rR, rAng)), add(rQ2, rot(K * rR, 0, rAng)), rQ2),
          segStr(add(rQ2, rot(-K * rR, 0, rAng)), add(rQ3, rot(0, -K * rR, rAng)), rQ3)
        ];
        const preExitD = d.join(" ");
        trackPath.setAttribute("d", preExitD);
        const preExitLen = trackPath.getTotalLength();

        // Плавный выход и парковка строго курсом вниз (90°, радиус изгиба > 1200px)
        const exitSeg = segStr(
          [rQ3[0] + rOutDir[0] * (spanE * 0.45), rQ3[1] + rOutDir[1] * (spanE * 0.45)],
          [endPt[0], endPt[1] - spanE * 0.45],
          endPt
        );
        d = `${preExitD} ${exitSeg}`;
        trackPath.setAttribute("d", d);
        pathLength = trackPath.getTotalLength();
        exitStartFrac = pathLength > 0 ? clamp01(preExitLen / pathLength) : 0.8;
      } else {
        const xStart = 28;
        const xEnd = W - 28;
        // Нижняя кромка рисунка с учётом прозрачного поля исходного WebP.
        const yStart = mRect.top + mRect.height * (340 / 358) - sRect.top - carFrontGroundOffset;
        const yEnd = bRect.top + bRect.height * (341 / 349) - sRect.top - carFrontGroundOffset;
        // Leave room for the long bend while the ends still run through the side lanes.
        const bendRoom = Math.min(28, 8400 / W);
        const crossTop = fRect.bottom - sRect.top - bendRoom;
        const crossBottom = secRect.top - sRect.top + bendRoom;
        carStartLocal = [xStart, yStart];
        carEndLocal = [xEnd, yEnd];

        const crossing = [
          `M ${xStart} ${yStart}`,
          descendingWave(xStart, yStart, crossTop, -10),
          descendingCurve(xStart, crossTop, xEnd, crossBottom)
        ].join(" ");
        trackPath.setAttribute("d", crossing);
        const crossingLength = trackPath.getTotalLength();
        d = `${crossing} ${descendingWave(xEnd, crossBottom, yEnd, 10)}`;
        trackPath.setAttribute("d", d);
        pathLength = trackPath.getTotalLength();
        exitStartFrac = crossingLength / pathLength;
      }


      // Предвычисляем точки и касательные машинки (0 вызовов getPointAtLength в скролле!)
      carSamples = [];
      if (pathLength > 0) {
        const steps = 220;
        const eps = Math.min(isDesktopMode ? 8 : 14, pathLength * (isDesktopMode ? .01 : .02));
        carSamples = samplePath(trackPath, pathLength, steps);
        carSamples.forEach((pt, i) => {
          const p0 = sampleCarAt(i / steps - eps / pathLength);
          const p1 = sampleCarAt(i / steps + eps / pathLength);
          pt.angle = Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI;
        });
      }

      buildTrail(tireTrail, pathLength, s => sampleCarAt(s / pathLength), sRect, tirePrint, 16.4 * carSvgScale);

      // Строим ЕДИНЫЙ непрерывный <path> от бампера машинки (в обход заголовка «ТАЙМИНГ» справа)
      // и дальше через все волны тайминга до самого финала — без стыков и смены цвета/толщины
      if (hasTimeline && coupleSvg && coupleTrack) {
        firstSceneDistance = 0;
        timingRouteStops.replaceChildren();
        const timeline = sceneStops.length ? mobileTimeline : (isDesktopMode ? tlTrack : mobileTimeline);
        const tlRect = timeline.getBoundingClientRect();
        geo.tlTop = tlRect.top + sy;
        geo.tlBottom = tlRect.bottom + sy;
        geo.tlHeight = tlRect.height;
        if (!isDesktopMode) lastMobileTimelineH = tlRect.height;
        if (tlRect.height > 0) {
          const tlX = (vx) => (tlRect.left - cRect.left) + (vx / 44.57) * tlRect.width;
          const tlY = (vy) => (tlRect.top - cRect.top) + (vy / 548.09) * tlRect.height;
          const waveSeg = (w, c1yOverride) => {
            const y1 = c1yOverride !== undefined ? c1yOverride : tlY(w[1]);
            return `C ${tlX(w[0]).toFixed(1)} ${y1.toFixed(1)}, ${tlX(w[2]).toFixed(1)} ${tlY(w[3]).toFixed(1)}, ${tlX(w[4]).toFixed(1)} ${tlY(w[5]).toFixed(1)}`;
          };

          let connD = "";
          let bypassLen = 0;
          let bypassStartY = 0;
          let bypassEndY = 0;
          let maxX = cRect.width;

          if (sceneStops.length) {
            const startX = sRect.left - cRect.left + carEndLocal[0];
            const startY = sRect.top - cRect.top + carEndLocal[1] +
              carFrontGroundOffset + (isDesktopMode ? 31 : 23);
            const header = document.querySelector(".timing-header-box");
            const heading = header.getBoundingClientRect();
            const labels = [...header.querySelectorAll(".clip-body, .cute-scribble")]
              .map(label => label.getBoundingClientRect()).filter(rect => rect.width > 0);
            const headingRight = Math.max(cRect.left, ...labels.map(rect => rect.right));
            const first = sceneStops[0];
            const venueEnd = Math.max(startY + 28, secRect.bottom - cRect.top + 12);
            const entryY = Math.min(first.y - 38, Math.max(venueEnd + 32, heading.top - cRect.top - 14));
            const laneX = isDesktopMode
              ? Math.min(cRect.width - 52, Math.max(startX, headingRight - cRect.left + 60))
              : first.x;
            const pastHeading = Math.min(first.y - 20, Math.max(entryY + 8, heading.bottom - cRect.top + 12));
            const segments = [
              `M ${startX} ${startY}`,
              descendingCurve(startX, startY, startX, venueEnd),
              descendingCurve(startX, venueEnd, laneX, entryY),
              descendingCurve(laneX, entryY, laneX, pastHeading)
            ];

            let from = { x: laneX, y: pastHeading };
            for (const stop of sceneStops) {
              segments.push(descendingCurve(from.x, from.y, stop.x, stop.y));
              from = stop;
              coupleTrack.setAttribute("d", segments.join(" "));
              stop.distance = coupleTrack.getTotalLength();
            }
            connD = segments.join(" ");
            firstSceneDistance = first.distance;
            const walkerWidth = parseFloat(getComputedStyle(walker).getPropertyValue("--walker-width"));
            // Сравниваем рисунки без прозрачных полей их SVG.
            walkerUnit = walkerWidth / 76;
            const walkerArtworkWidth = 54 * walkerUnit;
            const carArtworkWidth = 41.2 * carSvgScale;
            coupleStartScale = carArtworkWidth / walkerArtworkWidth;
            timingRouteStops.replaceChildren(...sceneStops.map(stop => {
              const marker = document.createElementNS(coupleTrack.namespaceURI, "circle");
              const markerY = stop.y + 17;
              const button = replayButtons[stop.index];
              marker.setAttribute("cx", stop.x);
              marker.setAttribute("cy", markerY);
              marker.setAttribute("r", isDesktopMode ? "7" : "5");
              marker.setAttribute("visibility", button.disabled ? "visible" : "hidden");
              button.style.left = `${stop.x}px`;
              button.style.top = `${markerY}px`;
              return marker;
            }));
            maxX = Math.max(maxX, laneX + 45);
          } else if (isDesktopMode) {
            const p0x = (sRect.left - cRect.left) + carEndLocal[0];
            const p0y = (sRect.top - cRect.top) + carEndLocal[1] + carFrontGroundOffset;
            maxX = Math.max(maxX, p0x + 120);

            // Точные правая и нижняя границы всех плашек и подписи в .timing-header-box, чтобы обойти их справа
            const hdrBox = document.querySelector(".timing-header-box");
            const hdrParts = document.querySelectorAll(".timing-header-box .scrap-clip, .timing-header-box .cute-scribble");
            let hdrRight = tlX(41.19) + 180;
            let hdrBottom = tlY(4.43) - 24;
            if (hdrParts.length) {
              hdrRight = -Infinity;
              hdrBottom = -Infinity;
              hdrParts.forEach((el) => {
                const r = el.getBoundingClientRect();
                if (r.width > 0 && r.height > 0) {
                  hdrRight = Math.max(hdrRight, r.right - cRect.left);
                  hdrBottom = Math.max(hdrBottom, r.bottom - cRect.top);
                }
              });
            } else if (hdrBox) {
              const hr = hdrBox.getBoundingClientRect();
              hdrRight = hr.right - cRect.left;
              hdrBottom = hr.bottom - cRect.top;
            }

            const item2 = document.querySelector(".sm-timing__item.item-2");
            const item2Top = item2 ? (item2.getBoundingClientRect().top - cRect.top) : Infinity;

            const midX = Math.max(hdrRight + 50, Math.min(p0x - 24, tlX(41.19) + 240));
            const midY2 = Math.max(p0y + 80, hdrBottom + 18);
            maxX = Math.max(maxX, midX + 80);

            const mergeX = tlX(3.87);
            const mergeY = Math.max(midY2 + 125, Math.min(tlY(85.32), item2Top - 28));

            const angM = (138 * Math.PI) / 180;
            const txM = Math.cos(angM);
            const tyM = Math.sin(angM);
            const lenA = Math.hypot(midX - p0x, midY2 - p0y);
            const lenB = Math.hypot(mergeX - midX, mergeY - midY2);

            const bypassSegs = [
              `M ${p0x.toFixed(1)} ${p0y.toFixed(1)}`,
              `C ${p0x.toFixed(1)} ${(p0y + lenA * 0.44).toFixed(1)}, ${(midX - txM * lenA * 0.36).toFixed(1)} ${(midY2 - tyM * lenA * 0.36).toFixed(1)}, ${midX.toFixed(1)} ${midY2.toFixed(1)}`,
              `C ${(midX + txM * lenB * 0.40).toFixed(1)} ${(midY2 + tyM * lenB * 0.40).toFixed(1)}, ${mergeX.toFixed(1)} ${(mergeY - lenB * 0.34).toFixed(1)}, ${mergeX.toFixed(1)} ${mergeY.toFixed(1)}`
            ];
            // Замеряем точную длину обходного участка, чтобы по нему пара шла равномерно без бокового «рывка»
            coupleTrack.setAttribute("d", bypassSegs.join(" "));
            bypassLen = coupleTrack.getTotalLength();
            bypassStartY = p0y;
            bypassEndY = mergeY;

            const segs = [...bypassSegs];
            // Бесшовно продолжаем остальные 6 волн тайминга в том же самом <path> (вертикальная касательная совпадает!)
            for (let i = 1; i < TL_WAVES.length; i += 1) {
              const overrideC1Y = i === 1 ? Math.max(mergeY + 26, tlY(TL_WAVES[1][1])) : undefined;
              segs.push(waveSeg(TL_WAVES[i], overrideC1Y));
            }
            connD = segs.join(" ");
          } else {
            const startX = sRect.left - cRect.left + carEndLocal[0];
            const startY = sRect.top - cRect.top + carEndLocal[1] + carFrontGroundOffset - 9;
            const venueEnd = secRect.bottom - cRect.top + 10;
            const laneX = tlRect.left - cRect.left + 22;
            const timingStart = tlRect.top - cRect.top;
            const timingEnd = tlRect.bottom - cRect.top - 16;
            const headingTop = mobileTimeline.previousElementSibling.getBoundingClientRect().top - cRect.top;
            const crossEnd = Math.min(timingStart - 16, Math.max(venueEnd + 40, headingTop - 12));
            const segments = [
              `M ${startX} ${startY}`,
              descendingWave(startX, startY, venueEnd, 5),
              descendingCurve(startX, venueEnd, laneX, crossEnd),
              descendingWave(laneX, crossEnd, timingStart, -4)
            ];
            let y = timingStart;
            timingItems.forEach((item, index) => {
              const end = item.getBoundingClientRect().bottom - cRect.top;
              segments.push(descendingWave(laneX, y, end, index % 2 ? -5 : 5));
              y = end;
            });
            const belowItemY = y + 18;
            const finishY = Math.max(belowItemY + 26, timingEnd + 18);
            const finishX = tlRect.left - cRect.left + tlRect.width * 0.5;
            segments.push(descendingWave(laneX, y, belowItemY, 3));
            segments.push(descendingCurve(laneX, belowItemY, finishX, finishY));
            connD = segments.join(" ");
          }

          if (connD) {
          const svgH = Math.max((tlRect.bottom - cRect.top) + 100, timingItems.at(-1).getBoundingClientRect().bottom - cRect.top + 120, 400);
          coupleSvg.setAttribute("viewBox", `0 0 ${maxX.toFixed(1)} ${svgH.toFixed(1)}`);
          coupleSvg.setAttribute("width", String(Math.ceil(maxX)));
          coupleSvg.setAttribute("height", String(Math.ceil(svgH)));
          coupleSvg.hidden = false;

          coupleTrack.setAttribute("d", connD);
          connLength = coupleTrack.getTotalLength();
          // Одна таблица для шагов, следов и привязки к прокрутке.
          unifiedSamples = [];
          if (connLength > 0) {
            let monoY = bypassLen > 0 ? bypassEndY : -Infinity;
            const steps = isDesktopMode ? 520 : 320;
            const points = samplePath(coupleTrack, connLength, steps);
            for (let i = 0; i <= steps; i += 1) {
              const s = (connLength * i) / steps;
              const pt = points[i];
              let mappedY;
              if (bypassLen > 0 && s <= bypassLen) {
                mappedY = bypassStartY + (s / bypassLen) * (bypassEndY - bypassStartY);
              } else {
                if (pt.y > monoY) monoY = pt.y;
                mappedY = monoY;
              }
              unifiedSamples.push({ s, x: pt.x, y: pt.y, mappedY });
            }
            buildTrail(footTrail, connLength, sampleCoupleAt, cRect, index => {
              const offset = index % 2 ? 2.5 : -2.5;
              return heelPrint(-5 + offset) + footprint(5 - offset);
            });
          }
          }
        } else {
          coupleSvg.hidden = true;
          connLength = 0;
          unifiedSamples = [];
        }
      }
    }

    const driftBody = document.getElementById("venueCarDrift");
    let previousCarProgress = null;
    let driftAngle = 0;
    let carEffectsActive = false;
    let renderedDriftAngle;

    const passengers = document.getElementById("carPassengers");
    const lights = document.getElementById("carLights");
    const suspension = document.getElementById("carSuspension");
    const love = document.getElementById("carLove");
    const [ribbons, cans] = c3d.rearRibbons.children;
    let speed = 0;
    let rolling = 0;
    let wheelPhase = 0;
    let axleY = 0;
    let steeringAngle = 0;
    let pitchAngle = 0;
    const hazards = document.getElementById("carHazards");
    // Каждая подвеска хранит собственный угол и угловую скорость.
    const pendulums = [0, 1].map(() => ({ angle: 0, velocity: 0 }));
    let ribbonLag = 0;
    let facing = 0;
    let reverse = false;
    let approachingStart = false;
    let lastTap = -Infinity;
    let taps = 0;
    let hornAt = -Infinity;
    let audio;

    // Звук создаётся только по явному жесту. Без Web Audio остаётся визуальный отклик.
    function honk() {
      if (!window.AudioContext) return;
      try {
        audio ??= new AudioContext();
        if (audio.state === "suspended") audio.resume().catch(() => {});
        for (const delay of [0, .17]) {
          const start = audio.currentTime + delay;
          const gain = audio.createGain();
          gain.gain.setValueAtTime(0, start);
          gain.gain.linearRampToValueAtTime(.045, start + .012);
          gain.gain.exponentialRampToValueAtTime(.0001, start + .16);
          gain.connect(audio.destination);
          for (const frequency of [392, 494]) {
            const tone = audio.createOscillator();
            tone.type = "triangle";
            tone.frequency.value = frequency;
            tone.connect(gain);
            tone.start(start);
            tone.stop(start + .17);
          }
        }
      } catch { /* Встроенный браузер может запретить аудиовывод. */ }
    }

    car.addEventListener("click", () => {
      if (prefersReduced.matches) return;
      const now = performance.now();
      taps = now - lastTap < 650 ? taps + 1 : 1;
      lastTap = now;
      if (taps === 3) {
        taps = 0;
        hornAt = now;
        honk();
      }
      carEffectsActive = true;
      queue();
    });

    function animateCar(distance, elapsed, turn, morph, p, now) {
      const delta = 1 - Math.exp(-elapsed / 110);
      const velocity = Math.max(-1, Math.min(1, distance / Math.max(1, elapsed * .38)));
      const pitch = velocity - speed;
      speed += pitch * delta;
      rolling += (Math.max(-3, Math.min(3, turn * speed * .14)) - rolling) * delta;
      wheelPhase += distance / 9;
      const motion = Math.abs(speed);
      const steer = Math.max(-26, Math.min(26, turn * .46)) * (1 - morph) * Math.min(1, motion * 4);
      steeringAngle += (steer - steeringAngle) * (1 - Math.exp(-elapsed / 85));
      pitchAngle += (pitch * 3.4 - pitchAngle) * (1 - Math.exp(-elapsed / 90));
      ribbonLag += (rolling * 2.6 - ribbonLag) * (1 - Math.exp(-elapsed / 180));
      for (const [i, tire] of [c3d.tireL, c3d.tireR].entries()) {
        const x = i ? 16.4 : -16.4;
        tire.setAttribute("transform", `rotate(${steeringAngle.toFixed(2)} ${x} ${axleY.toFixed(2)})`);
      }
      let swinging = false;
      if (morph < .72) {
        for (let i = 0; i < 3; i++) {
          const x = (i - 1) * 9;
          const flutter = 4 * motion * Math.sin(wheelPhase + i);
          const y = -52 - motion * 6;
          ribbons.children[i].setAttribute("d",
            `M${x} -39 C${x + rolling} -43 ${x + flutter} -49 ${x - flutter + ribbonLag} ${y}`);
        }
        for (let i = 0; i < 2; i++) {
          const bounce = Math.abs(Math.sin(wheelPhase * 1.3 + 2 * i)) * motion;
          const x = i ? 5 : -5;
          const pendulum = pendulums[i];
          const target = rolling * 4 + (i ? -1 : 1) * (bounce * 7 + pitch * 5);
          // Короткий шаг интегрирования сохраняет устойчивость на редких кадрах.
          for (let ms = elapsed; ms > 0; ms -= 12) {
            const dt = Math.min(ms,12)/1000;
            pendulum.velocity += ((target - pendulum.angle) * (i ? 98 : 130) - 8 * pendulum.velocity) * dt;
            pendulum.angle += pendulum.velocity * dt;
          }
          swinging ||= Math.abs(pendulum.angle) + Math.abs(pendulum.velocity) > .12;
          const yaw = (i ? 9 : -9) + pendulum.angle;
          const length = 19 - 4 * bounce + 3 * i;
          const can = cans.children[i];
          can.setAttribute("transform", `translate(${x} -39) rotate(${yaw}) translate(0 ${-length})`);
          can.firstElementChild.setAttribute("d", `M0 0V${length}`);
        }
      }
      const t = clamp01((now - hornAt) / 1100);
      const hop = 3.5 * Math.sin(t * Math.PI * 5) * Math.exp(-6*t);
      const y = pitchAngle + motion * Math.sin(wheelPhase * .6) * .55 - hop;
      suspension.setAttribute("transform", `translate(0 ${y.toFixed(2)}) rotate(${rolling.toFixed(2)}) scale(1 ${(1 + pitchAngle * .013).toFixed(3)})`);
      if (t < 1 || love.getAttribute("opacity") !== "0") {
        love.setAttribute("opacity", String(1 - smoothstep(.58, 1, t)));
        love.setAttribute("transform", `translate(0 ${-28 - 30 * t - (1 - morph) * 22}) scale(${.5 + t})`);
      }
      const tapped = now - lastTap < 220;
      const lit = tapped || t < .6 || (p === 0 && approachingStart) || (p > 0 && p < 1);
      lights.setAttribute("opacity", lit ? "1" : "0");
      return tapped || t < 1 || swinging || motion > .008 || Math.abs(rolling) > .02 ||
        Math.abs(steeringAngle) > .08 || Math.abs(pitchAngle) > .02 || Math.abs(ribbonLag) > .08;
    }

    function placeCar(progress, elapsed = 16, now = performance.now()) {
      if (!pathLength || !carSamples.length) return;
      const p = clamp01(progress);
      if (p === previousCarProgress && !carEffectsActive) return false;
      const pt = sampleCarAt(p);

      // Наклон в вид спереди начинается строго ПОСЛЕ выхода из правой петли / поворота (exitStartFrac)
      const departure = smoothstep(0, Math.min(.18, 114 / pathLength), p);
      const parkingStart = Math.max(exitStartFrac, 1 - 125 / pathLength);
      const parkMorph = smoothstep(parkingStart, 1, p);
      const morph = Math.max(1 - departure, parkMorph);
      const relDeg = ((pt.angle - 90 + 540) % 360) - 180;
      const steering = departure * (1 - parkMorph);
      projectCar3D(morph);
      const look = Math.min(.04, 24 / pathLength);
      const before = sampleCarAt(p - look);
      const after = sampleCarAt(p + look);
      const turn = ((after.angle - before.angle + 540) % 360) - 180;
      const distance = previousCarProgress === null ? 0 : (p - previousCarProgress) * pathLength;

      const moving = !prefersReduced.matches && animateCar(distance, elapsed, turn, morph, p, now);
      previousCarProgress = p;
      const effects = !prefersReduced.matches && now - hornAt >= 1100 && p > 0 && p < 1;
      const slide = effects ? smoothstep(8, 48, Math.abs(turn)) * steering * speed * Math.abs(speed) : 0;
      const easing = 1 - Math.exp(-elapsed / 92);
      driftAngle = effects ? driftAngle + (Math.sign(turn) * slide * 9 - driftAngle) * easing : 0;
      const rotDeg = relDeg * steering;

      const angle = driftAngle.toFixed(2);
      if (angle !== renderedDriftAngle) {
        driftBody.setAttribute("transform", `rotate(${angle} 0 24)`);
        renderedDriftAngle = angle;
      }

      car.style.transform = `translate3d(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${rotDeg.toFixed(2)}deg)`;
      if (car.hidden) car.hidden = false;
      const rearOffset = (30 - 19 * morph) * carSvgScale;
      const traveled = Math.max(0, p * pathLength - rearOffset);
      revealTrail(tireTrail, traveled);
      carEffectsActive = moving || Math.abs(driftAngle) > .1;
      return carEffectsActive;
    }

    function paintExitDoors(phase) {
      if (phase === lastExitPhase) return;
      lastExitPhase = phase;
      for (const [i, passenger] of Array.from(passengers.children).entries()) {
        const leave = smoothstep(.09 + i*.22, .24 + i*.22, phase);
        passenger.style.opacity = 1 - leave;
        passenger.setAttribute("transform", `translate(${(i ? 1 : -1)*leave*7} ${leave*2})`);
      }
      const flash = (a) => smoothstep(a, a+.018, phase) * (1 - smoothstep(a+.095, a+.12, phase));
      hazards.setAttribute("opacity", prefersReduced.matches || carCurrent !== 1 ? 0 : flash(.01) + flash(.23));
      const left = smoothstep(.03, .20, phase) * (1 - smoothstep(.60, .80, phase));
      const right = smoothstep(.26, .45, phase) * (1 - smoothstep(.70, .92, phase));
      if (left === lastLeftDoor && right === lastRightDoor) return;
      lastLeftDoor = left;
      lastRightDoor = right;
      exitDoors.setAttribute("visibility", left || right ? "visible" : "hidden");
      [left, right].forEach((open, index) => {
        exitDoors.children[index].setAttribute("transform",
          `translate(${index ? 16 : -16} 0) scale(${Math.sin(open * 1.32)} 1) skewY(${(index ? -1 : 1) * 7 * open})`);
      });
    }

    function placeCouple(wx, wy, opacity, walking, scale = 1) {
      if (!walker) return;
      if (opacity <= 0.005) {
        if (!walker.hidden) walker.hidden = true;
        if (isWalkingClass) {
          isWalkingClass = false;
          walker.classList.remove("is-walking");
        }
        return;
      }
      if (walker.hidden) walker.hidden = false;
      walker.style.opacity = String(opacity.toFixed(3));
      walker.style.transform = `translate3d(${wx.toFixed(1)}px, ${wy.toFixed(1)}px, 0) translate(-50%, -90%) scale(${scale.toFixed(3)})`;
      const shouldWalk = Boolean(walking && !prefersReduced.matches);
      if (shouldWalk !== isWalkingClass) {
        isWalkingClass = shouldWalk;
        walker.classList.toggle("is-walking", shouldWalk);
      }
    }

    function updateTimingHighlights(coupleViewportY, sy, vh) {
      if (!timingItems.length || !geo.itemTops.length) return;
      const triggerY = coupleViewportY !== null ? coupleViewportY + 18 : vh * 0.54;
      for (let index = 0; index < timingItems.length; index += 1) {
        const itemTop = geo.itemTops[index] - sy;
        timingItems[index].classList.toggle("item-active", itemTop + 20 <= triggerY);
      }
    }

    let lastExitPhase;
    let lastLeftDoor;
    let lastRightDoor;

    function draw(now) {
      frame = null;
      const sy = window.scrollY || window.pageYOffset || 0;
      const vh = (!isDesktopMode && mobileViewportHeight) || window.innerHeight || 800;

      if (!pathLength) buildPath();
      if (!pathLength) return;

      // Запас позволяет подготовить позы до появления маршрута в кадре.
      const margin = vh / 2;
      const routeBottom = Math.max(geo.stackTop + lastStackH, geo.tlBottom + 120);
      if (sy + vh + margin < geo.stackTop || sy - margin > routeBottom) {
        timingScenes?.stopIdle();
        previousTime = 0;
        previousScroll = null;
        return;
      }

      if (prefersReduced.matches) {
        placeCar(1);
        paintExitDoors(1);
        if (hasTimeline && connLength > 0) {
          const position = isDesktopMode ? connLength * 0.5 : arcLengthAtY(geo.tlTop - geo.canvasTop);
          const pt = sampleCoupleAt(position);
          placeCouple(pt.x, pt.y, 1, false);
          revealTrail(footTrail, position - 5);
          updateTimingHighlights(null, sy, vh);
        }
        return;
      }

      const elapsed = previousTime ? Math.min(64, now - previousTime) : 16;
      previousTime = now;
      const scrollDelta = previousScroll === null ? 0 : sy - previousScroll;
      previousScroll = sy;
      if (Math.abs(scrollDelta) > Math.max(9, elapsed * .62)) runningUntil = now + 1050;

      // 1) МАШИНКА (0 вызовов getBoundingClientRect — всё из кэша geo - scrollY):
      //    - Стартует после того, как картинка Усадьбы Муравьёвых поднимется выше середины экрана (< 48% vh).
      //    - Едет с мягкой задержкой и спокойной скоростью, паркуясь передом к зрителю.
      const mCenterY = geo.mCenter - sy;
      const bCenterY = geo.bCenter - sy;
      const nearStart = mCenterY < vh * (isDesktopMode ? .48 : .42) + 42;
      if (nearStart !== approachingStart) {
        approachingStart = nearStart;
        carEffectsActive = true;
      }
      let rawCar = 0;
      if (isDesktopMode) {
        const startAnchor = vh * 0.48;
        const endAnchor = vh * 0.52;
        const scrollSpan = Math.max(240, (bCenterY - mCenterY) + (startAnchor - endAnchor));
        rawCar = clamp01((startAnchor - mCenterY) / scrollSpan);
      } else {
        const startAnchor = vh * 0.42;
        const endAnchor = vh * 0.56;
        const scrollSpan = Math.max(180, bCenterY - mCenterY + startAnchor - endAnchor);
        rawCar = clamp01((startAnchor - mCenterY) / scrollSpan);
      }
      const easedCar = smoothstep(0, 1, rawCar);
      const directResponse = isDesktopMode ? 0.42 : 0.22;
      let carTarget = directResponse * rawCar + (1 - directResponse) * easedCar;

      // Посадка один раз при появлении первой усадьбы. Переход по якорю
      // сразу к таймингу не должен ждать сцену за пределами экрана.
      if (timingScenes && !boarded) {
        if (mCenterY < 0 || rawCar > .72) boarded = true;
        else if (mCenterY < vh * .78) boardStarted ??= now;
        if (boardStarted !== null && now - boardStarted >= 1650) boarded = true;
      }
      const boarding = !boarded && boardStarted !== null;
      if (boarding) carTarget = 0;
      // Небольшое движение страницы не должно закрывать двери и прятать пару.
      if (carCurrent === 1 && rawCar > .98) carTarget = 1;
      const returning = exitTime > 0 && carTarget < 1 && bCenterY < vh && rawCar > .35;
      if (returning) carTarget = 1;
      const isInitial = carCurrent === null;
      const carAlreadyOffscreen = carTarget === 1 && bCenterY < -vh * 0.4;
      if (isInitial || carAlreadyOffscreen) {
        carCurrent = carTarget;
        carVelocity = 0;
      } else {
        // Критически затухающий отклик. Скорость сохраняется между событиями
        // прокрутки, а перед поворотом ограничивается кривизной дороги.
        const gap = (carTarget - carCurrent) * pathLength;
        const dt = elapsed / 1000;
        const omega = isDesktopMode ? 12 : 16;
        const look = Math.sign(gap) * 54 / pathLength;
        const heading = sampleCarAt(carCurrent).angle;
        const ahead = sampleCarAt(carCurrent + look).angle;
        const bend = Math.abs(((ahead - heading + 540) % 360) - 180);
        const limit = (isDesktopMode ? 680 : 440) / (1 + bend / 175);
        const decay = Math.exp(-omega * dt);
        const impulse = omega * gap - carVelocity;
        const step = gap - (gap + impulse * dt) * decay;
        carVelocity = Math.max(-limit, Math.min(limit, (carVelocity + impulse * omega * dt) * decay));
        const travel = Math.max(-limit * dt, Math.min(limit * dt, step));
        if (Math.abs(gap) < .35 || (gap - travel) * gap <= 0) {
          carCurrent = carTarget;
          carVelocity = 0;
        } else {
          carCurrent = clamp01(carCurrent + travel / pathLength);
        }
      }

      const carAreaNearby = isDesktopMode ||
        (geo.stackTop <= sy + vh * 1.5 && geo.stackTop + lastStackH >= sy - vh * .5);
      const driftActive = carAreaNearby && placeCar(carCurrent, elapsed, now);
      if (!carAreaNearby) previousCarProgress = null;

      let needsMoreFrames = driftActive || carTarget !== carCurrent;

      if (boarding) {
        revealTrail(footTrail, 0);
        const phase = clamp01((now - boardStarted) / 1650);
        const walk = smoothstep(0, .38, phase);
        const offset = (isDesktopMode ? 86 : 62) * (1 - walk);
        const entry = smoothstep(.25,1,phase);
        paintExitDoors(1 - entry);
        timingScenes.board(entry, Math.sin(phase * 10 * Math.PI) * (1-walk));
        placeCouple(geo.stackLeft + carStartLocal[0] + offset,
          geo.stackTop - geo.canvasTop + carStartLocal[1] + carFrontGroundOffset +
            (isDesktopMode ? 31 : 23) - 17 * (1 - walk),
          1 - smoothstep(.84, .98, phase), false, coupleStartScale);
        queue();
        return;
      }

      // 2) ЖЕНИХ И НЕВЕСТА (единый сценарий и на ПК, и на мобильном — выходят из машинки и идут по таймингу!)
      if (hasTimeline && geo.tlHeight > 0 && connLength > 0) {
        const cTop = geo.canvasTop - sy;
        const walkAnchorY = vh * 0.54;
        const anchorCanvasY = walkAnchorY - cTop;
        const rawTargetS = arcLengthAtY(anchorCanvasY);
        // При прокрутке назад проигрываем посадку с текущей позы до старта машины.
        if (carCurrent !== 1) exitTime = 0;
        else if (returning) exitTime = connCurrent > .4 ? walkStart : Math.max(0, exitTime - elapsed * 1.65);
        else if (carAlreadyOffscreen) exitTime = walkStart;
        else exitTime = Math.min(walkStart, exitTime + elapsed);
        const exitPhase = clamp01(exitTime / exitDuration);
        const visible = smoothstep(110, 235, exitTime);
        const carReadyGate = smoothstep(exitDuration, walkStart, exitTime);
        paintExitDoors(exitPhase);
        if (returning || (carCurrent === 1 && exitTime < walkStart)) needsMoreFrames = true;
        const stop = timingScenes?.focus(anchorCanvasY, returning ? 0 : carReadyGate, -cTop);
        const reachedS = timingScenes?.reachedDistance(anchorCanvasY) ?? 0;
        const targetS = returning ? 0 : stop ? stop.distance : (timingScenes?.heldDistance() ?? Math.max(rawTargetS, reachedS)) * carReadyGate;

        const previousPosition = connCurrent;
        if (connCurrent === null || isInitial) {
          connCurrent = targetS;
        } else if (isDesktopMode) {
          const sGap = targetS - connCurrent;
          const desiredS = sGap * (1 - Math.exp(-elapsed / 185));
          const maxStepS = walkSpeedFactor * (elapsed / 1000) * (360 + Math.abs(sGap) * 1.45);
          connCurrent += Math.max(-maxStepS, Math.min(maxStepS, desiredS));
        } else {
          const gap = targetS - connCurrent;
          const desiredStep = gap * (1 - Math.exp(-elapsed / 85));
          const walkerY = sampleCoupleAt(connCurrent).y + cTop;
          const outsideViewport = walkerY < -90 || walkerY > vh + 90;
          const maxStep = walkSpeedFactor * elapsed * (outsideViewport ? 0.48 + Math.abs(gap) / 290 : 0.48);
          connCurrent += Math.max(-maxStep, Math.min(maxStep, desiredStep));
        }

        if (Math.abs(targetS - connCurrent) > 0.4) {
          needsMoreFrames = true;
        } else {
          connCurrent = targetS;
        }

        if (stop && connCurrent === targetS && !timingScenes.isPlaying() &&
            timingScenes.geometryChanged(canvas.getBoundingClientRect())) {
          rebuild(false);
          return;
        }

        revealTrail(footTrail, carReadyGate > 0 ? connCurrent - 5 : 0);

        const arrived = stop && connCurrent === targetS;
        const pt = arrived ? stop : sampleCoupleAt(connCurrent);
        const wx = pt.x;
        const wy = pt.y - (firstSceneDistance ? 0 : (1 - visible) * (isDesktopMode ? 10 : 3));
        if (timingScenes) {
          const distance = previousPosition === null ? 0 : connCurrent - previousPosition;
          const strength = smoothstep(.003, .028, Math.abs(distance) / Math.max(1, elapsed));
          walkStrength += (strength - walkStrength) * (1 - Math.exp(-elapsed / 85));
          if (Math.abs(strength - walkStrength) > 0.01) needsMoreFrames = true;

          const remaining = targetS - connCurrent;
          if (Math.abs(remaining) > 10) reverse = remaining < 0;
          else if (Math.abs(remaining) < 2) reverse = false;
          const direction = reverse ? 1 : 0;
          facing += Math.sign(direction-facing) * Math.min(Math.abs(direction-facing), elapsed / 280);
          if (facing !== direction) needsMoreFrames = true;
          const running = !reverse && (now < runningUntil || Math.abs(distance) > elapsed*.155) &&
            Math.abs(remaining) > 10;
          const targetScale = isDesktopMode ? 1.5 : 1.3;
          const growth = smoothstep(0, firstSceneDistance, connCurrent);
          const scale = coupleStartScale + (targetScale - coupleStartScale) * growth;
          // При резком скролле ограничиваем частоту шагов всей фигуры.
          const spacing = Math.min(footTrail.spacing, walkerUnit * 11);
          const limit = elapsed * spacing * (running ? 4.5 : 2.65) / 1000;
          walkDistance += Math.max(-limit, Math.min(limit, distance));
          const phase = walkDistance * Math.PI / spacing;
          const stride = Math.sin(phase) * walkStrength;
          const pass = Math.cos(phase) * walkStrength;
          // На мобильном мелкие изменения позы не требуют пересчёта SVG.
          const paintedStride = isDesktopMode ? stride : Math.round(stride * 32) / 32;
          if (exitPhase > 0 && exitPhase < 1) {
            timingScenes.dismount(exitPhase);
          } else {
            const inView = visible === 1 && wy + cTop > 45 && wy + cTop < vh + 10;
            const settled = connCurrent === targetS && walkStrength < .02;
            const deltaX = previousPosition === null ? 0 : wx - sampleCoupleAt(previousPosition).x;
            const lateral = Math.max(-1, Math.min(1, deltaX / Math.max(1, elapsed * .16)));
            // Ткань догоняет корпус после поворота и затухает после остановки.
            const gust = 11 * lateral + 4 * stride;
            sway += (gust - sway) * (1 - Math.exp(-elapsed / 135));
            if (Math.abs(sway) < .15 && settled) sway = 0;
            const motion = {
              running, facing: smoothstep(0,1,facing), distance: connCurrent, phase,
              scale: walkerUnit * scale, spacing, strength: walkStrength,
              pointAt: sampleCoupleAt, pass: Math.round(pass * 32) / 32,
              sway: Math.round(sway * 10) / 10
            };
            needsMoreFrames = timingScenes.draw(now, stop, arrived && facing === 0, paintedStride, inView, settled, motion)
              || needsMoreFrames || (settled && sway !== 0);
          }
          placeCouple(wx, wy, arrived ? 1 : visible, false, scale);
        } else {
          placeCouple(wx, wy, visible, Math.abs(targetS - connCurrent) > 0.4);
        }
        const coupleViewportY = visible > 0.4 && connCurrent > 8 ? (cTop + wy) : null;
        updateTimingHighlights(coupleViewportY, sy, vh);
      }

      if (needsMoreFrames) {
        frame = window.requestAnimationFrame(draw);
      }
    }

    function queue() {
      if (frame === null) frame = window.requestAnimationFrame(draw);
    }

    function rebuild(resetProgress) {
      buildPath();
      if (resetProgress) {
        carCurrent = null;
        previousCarProgress = null;
        connCurrent = null;
        timingScenes?.reset();
        previousTime = 0;
        exitTime = 0;
        walkStrength = 0;
        walkDistance = facing = 0;
        reverse = false;
        sway = runningUntil = 0;
        previousScroll = null;
      }
      queue();
    }

    window.addEventListener("scroll", queue, { passive: true });
    function updateMotionPreference() {
      lastExitPhase = undefined;
      car.disabled = prefersReduced.matches;
      if (walker) walker.disabled = prefersReduced.matches;
      if (prefersReduced.matches) {
        timingScenes?.reset();
        boardStarted = null;
        exitTime = 0;
        hornAt = lastTap = -Infinity;
        carVelocity = speed = rolling = taps = 0;
        steeringAngle = pitchAngle = ribbonLag = facing = 0;
        reverse = false;
        for (const tire of [c3d.tireL,c3d.tireR]) tire.removeAttribute("transform");
        for (const state of pendulums) state.angle = state.velocity = 0;
        hazards.setAttribute("opacity", "0");
        suspension.removeAttribute("transform");
        lights.setAttribute("opacity", "0");
        love.setAttribute("opacity", "0");
      }
      previousCarProgress = null;
      queue();
    }
    updateMotionPreference();
    prefersReduced.addEventListener?.("change", updateMotionPreference);
    mobileRouteLayout.addEventListener?.("change", () => rebuild(true));
    window.addEventListener("resize", () => {
      const height = viewportProbe.offsetHeight;
      if (height !== mobileViewportHeight) {
        mobileViewportHeight = height;
        queue();
      }
      if (Math.abs(window.innerWidth - lastViewportW) > 2) {
        rebuild(true);
      }
    }, { passive: true });
    window.addEventListener("load", () => rebuild(false), { passive: true });
    if (typeof ResizeObserver === "function") {
      const ro = new ResizeObserver(() => {
        const curH = stack.getBoundingClientRect().height;
        const mobileTimelineChanged = !isDesktopMode && mobileTimeline &&
          Math.abs(mobileTimeline.getBoundingClientRect().height - lastMobileTimelineH) > 1;
        if (mobileTimelineChanged || Math.abs(curH - lastStackH) > 10 ||
            Math.abs(window.innerWidth - lastViewportW) > 2 ||
            timingScenes?.geometryChanged(canvas.getBoundingClientRect())) {
          rebuild(false);
        }
      });
      ro.observe(stack);
      if (tlTrack) ro.observe(tlTrack);
      if (mobileTimeline) ro.observe(mobileTimeline);
      if (timingScenes) {
        ro.observe(canvas);
        timingItems.forEach(item => ro.observe(item));
      }
    }
    buildPath();
    queue();
  }

  function prepareRoute() {
    const stack = document.getElementById("venueLocationsStack");
    if (!stack) return;
    const timing = document.getElementById("timing");
    if (!("IntersectionObserver" in window) || ["#venue", "#timing"].includes(location.hash)) {
      initVenueRouteAnimation();
      return;
    }

    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      initVenueRouteAnimation();
    }, { rootMargin: "700px 0px" });
    observer.observe(stack);
    if (timing) observer.observe(timing);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", prepareRoute, { once: true });
  } else {
    prepareRoute();
  }
})();
