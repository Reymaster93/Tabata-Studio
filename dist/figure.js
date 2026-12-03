'use strict';

function createMovementFigure(container, cue) {
  container.prepend(document.getElementById('movement-scene').content.cloneNode(true));
  const svg = container.querySelector('svg');
  const paths = [...svg.querySelectorAll('.mannequin path')];
  const headNode = svg.querySelector('.mannequin .head');
  const prop = svg.querySelector('.movement-prop');
  const button = container.querySelector('.motion-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let motionEnabled = !reducedMotion.matches;
  let demonstration;
  let frame;
  let started;
  let elapsed = 0;
  let kind;
  let currentName;

  function draw(from, to, mix) {
    const lerp = (a, b) => a + (b - a) * mix;
    const point = (a, b) => a.map((value, i) => lerp(value, b[i]));
    const points = key => from[key].map((position, i) => point(position, to[key][i]));
    const shoulders = point(from.shoulders, to.shoulders);
    const hips = point(from.hips, to.hips);
    const head = point(from.head, to.head);
    const spread = lerp(from.spread, to.spread);
    const arm = points('arm');
    const otherArm = points('otherArm');
    const leg = points('leg');
    const otherLeg = points('otherLeg');
    const offset = ([x, y], size) => [x + size, y];
    const axisX = hips[0] - shoulders[0];
    const axisY = hips[1] - shoulders[1];
    const length = Math.hypot(axisX, axisY);
    const normal = (position, distance) => [
      position[0] + axisY / length * distance, position[1] - axisX / length * distance
    ];
    const chestWidth = 9 + spread * .52;
    const waistWidth = 7 + spread * .29;
    const chest = shoulders.map((value, i) => lerp(value, hips[i], .19));

    const segments = [
      [[hips[0] - 25, 151], [hips[0] + 25, 151]],
      [offset(shoulders, -spread), ...otherArm],
      [offset(hips, -spread * .55), ...otherLeg.slice(0, 2)],
      otherLeg.slice(1),
      [offset(hips, spread * .55), ...leg.slice(0, 2)],
      leg.slice(1),
      [head, shoulders],
      [normal(shoulders, -chestWidth), normal(shoulders, chestWidth),
        normal(hips, waistWidth), normal(hips, -waistWidth)],
      [normal(chest, -chestWidth / 2), normal(chest, chestWidth / 2)],
      [offset(shoulders, spread), ...arm]
    ];
    paths.forEach((element, index) => {
      const positions = segments[index].map(([x, y]) => `${x.toFixed(2)},${y.toFixed(2)}`);
      element.setAttribute('d', `M${positions.join('L')}${element.classList.contains('top') ? 'Z' : ''}`);
    });
    headNode.setAttribute('cx', head[0]);
    headNode.setAttribute('cy', head[1]);
  }

  function animate(now) {
    started ??= now - elapsed;
    elapsed = now - started;
    const { frames, seconds } = demonstration;
    const position = (elapsed / (seconds * 1000) % 1) * frames.length;
    const index = Math.floor(position);
    const fraction = position - index;
    const ease = (1 - Math.cos(fraction * Math.PI)) / 2;
    draw(frames[index], frames[(index + 1) % frames.length], ease);
    frame = requestAnimationFrame(animate);
  }

  function updatePlayback(showStill = false) {
    const animated = demonstration?.frames.length > 1;
    button.hidden = !animated;
    button.setAttribute('aria-label', motionEnabled ? 'Metti in pausa la dimostrazione' : 'Riproduci la dimostrazione');
    button.dataset.playing = String(motionEnabled);
    cancelAnimationFrame(frame);
    started = undefined;
    if (animated && motionEnabled) frame = requestAnimationFrame(animate);
    else if (demonstration && showStill) {
      // Show the defining posture when motion is disabled.
      const still = demonstration.frames[1] ?? demonstration.frames[0];
      draw(still, still, 0);
    }
  }

  button.addEventListener('click', () => {
    motionEnabled = !motionEnabled;
    updatePlayback();
  });
  reducedMotion.addEventListener('change', event => {
    motionEnabled = !event.matches;
    updatePlayback(event.matches);
  });

  function show(nextName, nextKind) {
    if (currentName === nextName && kind === nextKind) return;
    currentName = nextName;
    kind = nextKind;
    demonstration = movements[nextName];
    elapsed = 0;
    prop.dataset.type = demonstration?.prop ?? '';
    svg.dataset.kind = kind;
    svg.setAttribute('aria-label', demonstration ? `Dimostrazione: ${nextName}` : nextName);
    cue.textContent = demonstration?.cue ?? '';
    if (demonstration) {
      const initial = demonstration.frames[0];
      draw(initial, initial, 0);
    }
    updatePlayback(!motionEnabled);
  }

  return { show };
}
