import { createRoot } from "react-dom/client";
import { SeaCreature } from "./sea-life";
import { wantsLessMotion } from "./tapped";

/*
 * What Reset looks like, in each theme. The record is already empty when this
 * runs: it copies what is still on screen into a layer that ignores taps, plays
 * the copies away and removes the layer. So nothing here can hold up the staff.
 */

type Place = { left: number; top: number; width: number; height: number };
type Copy = { from: HTMLElement; at: Place };
type Point = [number, number];

const SVG = "http://www.w3.org/2000/svg";
const between = (low: number, high: number) => low + Math.random() * (high - low);

/** A plain copy: the browser's own rectangle loses its numbers when it is spread. */
function placeOf(node: Element): Place {
  const { left, top, width, height } = node.getBoundingClientRect();
  return { left, top, width, height };
}

function place(node: HTMLElement | SVGElement, { left, top, width, height }: Place) {
  Object.assign(node.style, {
    position: "absolute",
    margin: "0",
    left: `${left}px`,
    top: `${top}px`,
    width: `${width}px`,
    height: `${height}px`,
  });
}

function copyOf({ from, at }: Copy, shift: Point = [0, 0]) {
  const copy = from.cloneNode(true) as HTMLElement;
  copy.classList.add("clear-copy");
  copy.querySelectorAll(".editor-body").forEach((part) => part.remove());
  copy.querySelectorAll("[id]").forEach((part) => part.removeAttribute("id"));
  // A copied canvas is blank, so the glow that stands in for the flames shows.
  copy.querySelectorAll("canvas").forEach((canvas) => {
    const glow = document.createElement("div");
    glow.className = canvas.className;
    canvas.replaceWith(glow);
  });
  place(copy, { ...at, left: at.left - shift[0], top: at.top - shift[1] });
  return copy;
}

function add(parent: Element, className: string) {
  const node = document.createElement("i");
  node.className = className;
  parent.append(node);
  return node;
}

/** The people in the pot leave too. Its own copy keeps them behind the rim. */
function copyScene(layer: HTMLElement, gone: number) {
  const from = document.querySelector<HTMLElement>(".status-header .pot-scene");
  if (!from || !from.offsetHeight) return [];
  const scene = copyOf({ from, at: placeOf(from) });
  scene.querySelectorAll(".stud-on").forEach((stud) => stud.classList.remove("stud-on"));
  layer.append(scene);
  // Hands over to the real, empty pot once everyone has gone.
  scene.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, delay: gone, fill: "forwards" });
  return [...scene.querySelectorAll<HTMLElement>(".fig")];
}

/* ---------- Jolly: hop, then cartwheel off both sides ---------- */

function tumble(layer: HTMLElement, cards: Copy[]) {
  copyScene(layer, 1_250).forEach((figure, index) => {
    figure.animate(
      [
        { transform: "none" },
        { transform: "translateY(12%) scale(1.12, 0.84)", offset: 0.25 },
        { transform: `translateY(-12rem) rotate(${index % 2 ? 40 : -40}deg)` },
      ],
      { duration: 620, delay: index * 45, easing: "ease-in", fill: "both" },
    );
  });
  cards.forEach((card, index) => {
    const late = (cards.length - 1 - index) * 85;
    const side = index % 2 ? 1 : -1;
    const copy = copyOf(card);
    layer.append(copy);
    copy.animate(
      [
        { transform: "none", easing: "ease-out" },
        { transform: "translateY(7px) scale(1.04, 0.84)", offset: 0.16, easing: "ease-out" },
        { transform: `translateY(-38px) scale(0.97, 1.07) rotate(${side * 6}deg)`, offset: 0.38, easing: "ease-in" },
        { transform: `translate(${side * 125}vw, 230px) rotate(${side * 210}deg)` },
      ],
      { duration: 1050, delay: late, fill: "both" },
    );
    for (let piece = 0; piece < 9; piece += 1) {
      const dot = add(layer, `confetti confetti-${(piece + index) % 5}`);
      const { left, top, width, height } = card.at;
      dot.style.left = `${left + (width * (piece + 0.5)) / 9}px`;
      dot.style.top = `${top + height / 2}px`;
      const drift = between(-60, 60);
      dot.animate(
        [
          { opacity: 1, transform: "scale(0.4)", easing: "cubic-bezier(0.1, 0.7, 0.4, 1)" },
          { opacity: 1, transform: `translate(${drift}px, ${between(-120, -50)}px) rotate(200deg)`, offset: 0.4, easing: "ease-in" },
          { opacity: 0, transform: `translate(${drift * 1.7}px, 240px) rotate(620deg)` },
        ],
        { duration: between(950, 1300), delay: late + 330, fill: "forwards" },
      );
      dot.style.opacity = "0";
    }
  });
  return 1_650 + cards.length * 85;
}

/* ---------- Darren: a card trick, then the illusion shatters ---------- */

const SPADE =
  "M12 2C9 7 3 10 3 15a4.5 4.5 0 0 0 8 2.8L9.5 22h5L13 17.8A4.5 4.5 0 0 0 21 15C21 10 15 7 12 2Z";
const CORNER = `<text x="10" y="17">A</text><path d="${SPADE}" transform="translate(4.6 18) scale(.45)"/>`;
const ACE = `<rect class="ace-paper" x=".5" y=".5" width="69" height="97" rx="6"/><g class="ace-ink">${CORNER}<g transform="rotate(180 35 49)">${CORNER}</g><path d="${SPADE}" transform="translate(14.6 28.6) scale(1.7)"/></g>`;
const WINDUP = 430;
const FLIGHT = 470;

/**
 * Someone in the scene throws the ace of spades out at whoever holds the phone.
 * It lands on `blow` after WINDUP + FLIGHT, sticks, then falls once `stuck` is over.
 */
function throwCard(layer: HTMLElement, scene: HTMLElement, blow: Point, stuck: number) {
  const adults = [...scene.querySelectorAll<HTMLElement>(".person-adult .shade")];
  const figure = adults
    .map((shade) => ({ shade, at: placeOf(shade) }))
    .sort((a, b) =>
      Math.abs(a.at.left + a.at.width / 2 - blow[0]) - Math.abs(b.at.left + b.at.width / 2 - blow[0]),
    )[0];
  let hand: Point = [blow[0], 90];
  if (figure) {
    const { shade, at } = figure;
    hand = [at.left + at.width * 0.99, at.top + at.height * 0.42];
    // In front of the people beside them.
    const person = shade.closest<HTMLElement>(".person");
    if (person) person.style.zIndex = "4";
    const arm = document.createElementNS(SVG, "g");
    arm.setAttribute("class", "throw-arm");
    arm.innerHTML = '<path class="arm-rim" d="M62 80L79 52"/><path class="arm-body" d="M62 80L79 52"/><path class="arm-hand" d="M80 46L82 43"/>';
    arm.style.transformOrigin = "62px 80px";
    const eyes = document.createElementNS(SVG, "g");
    eyes.innerHTML = '<path class="eyes-halo" d="M33 25L38.5 27.4M47 25L41.5 27.4"/><path class="eyes-core" d="M33 25L38.5 27.4M47 25L41.5 27.4"/>';
    shade.append(arm, eyes);
    const whole = WINDUP + 190;
    arm.animate(
      [
        { transform: "rotate(70deg)", opacity: 0 },
        { transform: "rotate(0deg)", opacity: 1, offset: 0.36, easing: "ease-out" },
        { transform: "rotate(-34deg)", offset: 0.58, easing: "cubic-bezier(0.7, 0, 1, 1)" },
        { transform: "rotate(0deg)", offset: WINDUP / whole, easing: "ease-out" },
        { transform: "rotate(48deg)" },
      ],
      { duration: whole, fill: "both" },
    );
    eyes.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 160, delay: 90, fill: "both" });
    shade.style.transformOrigin = "50% 100%";
    shade.animate(
      [
        { transform: "none" },
        { transform: "rotate(-6deg) scale(1.03)", offset: 0.55, easing: "ease-in" },
        { transform: "rotate(5deg) scale(1.12)", offset: 0.76, easing: "ease-out" },
        { transform: "none" },
      ],
      { duration: whole, fill: "both" },
    );
  }

  const width = Math.min(170, window.innerWidth * 0.4);
  const height = width * 1.4;
  const small = 13 / width;
  // Equal steps of depth, so it grows the way a thing flying at your face does.
  const path = Array.from({ length: 17 }, (_, index) => {
    const near = index / 16;
    const scale = 1 / (1 / small + (1 - 1 / small) * near);
    const far = 1 - (scale - small) / (1 - small);
    return {
      transform: `translate(${(hand[0] - blow[0]) * far}px, ${(hand[1] - blow[1]) * far}px) scale(${scale}) perspective(600px) rotateX(${58 * (1 - near)}deg) rotate(${-12 - 1080 * (1 - near)}deg)`,
    };
  });
  const lands = WINDUP + FLIGHT;
  const deal = () => {
    const card = document.createElementNS(SVG, "svg");
    card.setAttribute("class", "clear-card");
    card.setAttribute("viewBox", "0 0 70 98");
    card.innerHTML = ACE;
    place(card, { left: blow[0] - width / 2, top: blow[1] - height / 2, width, height });
    layer.append(card);
    return card;
  };
  // Afterimages first, so the card itself is drawn over them.
  for (const [late, seen] of [[58, 0.16], [30, 0.32]]) {
    const ghost = deal();
    ghost.style.opacity = "0";
    ghost.animate(path, { duration: FLIGHT, delay: WINDUP + late, fill: "both" });
    ghost.animate([{ opacity: seen }, { opacity: seen }], { duration: FLIGHT - late, delay: WINDUP + late });
  }
  const card = deal();
  card.animate(path, { duration: FLIGHT, delay: WINDUP, fill: "both" });
  card.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 90, delay: 210, fill: "both" });
  card.animate(
    [
      { transform: "scale(1.1) rotate(-12deg)" },
      { transform: "scale(0.97) rotate(-12deg)", offset: 0.5 },
      { transform: "rotate(-12deg)" },
    ],
    { duration: 150, delay: lands, fill: "forwards", easing: "ease-out" },
  );
  card.animate(
    [
      { transform: "rotate(-12deg)", opacity: 1, easing: "cubic-bezier(0.4, 0, 0.9, 0.6)" },
      { opacity: 1, offset: 0.7 },
      { transform: `translateY(${window.innerHeight * 0.7}px) perspective(600px) rotateX(150deg) rotate(24deg)`, opacity: 0 },
    ],
    { duration: 950, delay: lands + stuck, fill: "forwards" },
  );
}

/** Splinters around one blow, wider the further out, that together cover the glass. */
function splinters(width: number, height: number, blow: Point): Point[][] {
  const RAYS = 11;
  const far = Math.hypot(width, height);
  const rings = [0, 0.13, 0.33, 1.1].map((ring) => ring * far);
  const points = Array.from({ length: RAYS }, (_, ray) => {
    const angle = ((ray + between(-0.28, 0.28)) / RAYS) * Math.PI * 2;
    return rings.map((ring, index): Point => {
      const reach = index === 3 ? ring : ring * between(0.75, 1.25);
      const bend = index === 3 ? angle : angle + between(-0.07, 0.07);
      return [blow[0] + Math.cos(bend) * reach, blow[1] + Math.sin(bend) * reach];
    });
  });
  return points.flatMap((ray, index) => {
    const next = points[(index + 1) % RAYS];
    return [
      [blow, ray[1], next[1]],
      [ray[1], ray[2], next[2], next[1]],
      [ray[2], ray[3], next[3], next[2]],
    ];
  });
}

/** Cuts a splinter off at the edges of the glass, so none is larger than it looks. */
function trim(shape: Point[], width: number, height: number) {
  const edges: [number, number, number][] = [[0, 0, 1], [0, width, -1], [1, 0, 1], [1, height, -1]];
  return edges.reduce<Point[]>((kept, [axis, limit, sign]) => {
    const inside = (point: Point) => (point[axis] - limit) * sign >= 0;
    return kept.flatMap((point, index) => {
      const before = kept[(index + kept.length - 1) % kept.length];
      if (inside(point) === inside(before)) return inside(point) ? [point] : [];
      const share = (limit - before[axis]) / (point[axis] - before[axis]);
      const cut: Point = [
        before[0] + (point[0] - before[0]) * share,
        before[1] + (point[1] - before[1]) * share,
      ];
      return inside(point) ? [cut, point] : [cut];
    });
  }, shape);
}

function shatter(layer: HTMLElement, cards: Copy[]) {
  const CRACKED = 640;
  const width = window.innerWidth;
  const dock = document.querySelector(".entry-dock")?.getBoundingClientRect().top;
  const height = Math.min(window.innerHeight, (dock ?? window.innerHeight) + 16);
  const blow: Point = [width * between(0.42, 0.58), height * between(0.42, 0.52)];
  const section = document.querySelector<HTMLElement>(".operating-section");
  const parts = [
    ...cards,
    ...[".section-heading", ".recent-out-section", ".status-header"].flatMap((name) => {
      const from = document.querySelector<HTMLElement>(name);
      return from ? [{ from, at: placeOf(from) }] : [];
    }),
  ];

  const lands = WINDUP + FLIGHT;

  // What was real all along: a moon on dark water.
  const moon = add(layer, "clear-moon");
  moon.style.left = `${blow[0]}px`;
  moon.style.top = `${blow[1]}px`;
  moon.animate(
    [
      { opacity: 0, transform: "scale(0.8)" },
      { opacity: 1, transform: "scale(1)", offset: 0.35 },
      { opacity: 0, transform: "scale(1.25)" },
    ],
    { duration: 1500, delay: lands + CRACKED, fill: "both" },
  );

  splinters(width, height, blow).forEach((whole, index) => {
    const shape = trim(whole, width, height);
    if (shape.length < 3) return;
    const xs = shape.map(([x]) => x);
    const ys = shape.map(([, y]) => y);
    const left = Math.min(...xs);
    const top = Math.min(...ys);
    const at = { left, top, width: Math.max(...xs) - left, height: Math.max(...ys) - top };
    if (at.width < 1 || at.height < 1) return;
    const outline = shape.map(([x, y]): Point => [x - left, y - top]);

    const shard = document.createElement("div");
    shard.className = `clear-shard ${section?.className ?? ""}`;
    place(shard, at);
    shard.style.clipPath = `polygon(${outline.map(([x, y]) => `${x}px ${y}px`).join(",")})`;
    for (const part of parts) {
      const box = part.at;
      const apart =
        box.left > left + at.width || box.left + box.width < left ||
        box.top > top + at.height || box.top + box.height < top;
      if (!apart) shard.append(copyOf(part, [left, top]));
    }
    // The light along its edges, which first shows as the crack.
    const glint = document.createElementNS(SVG, "svg");
    glint.setAttribute("class", "clear-glint");
    const edge = document.createElementNS(SVG, "polygon");
    edge.setAttribute("points", outline.map((point) => point.join(",")).join(" "));
    edge.setAttribute("fill-opacity", between(0.02, 0.2).toFixed(2));
    glint.append(edge);
    shard.append(glint);
    layer.append(shard);

    const ring = index % 3;
    glint.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 70, delay: lands + ring * 130, fill: "both",
    });
    const middle: Point = [left + at.width / 2 - blow[0], top + at.height / 2 - blow[1]];
    const away = Math.max(1, Math.hypot(...middle));
    const [x, y] = middle.map((value) => value / away);
    const slip = `translate(${x * 2.5}px, ${y * 2.5}px) rotate(${between(-0.9, 0.9)}deg)`;
    const spin = `rotate3d(${between(-1, 1)}, ${between(-1, 1)}, ${between(-0.4, 0.4)}`;
    const flight = between(850, 1150);
    const wait = CRACKED + ring * 70 + between(0, 90);
    shard.animate(
      [
        { transform: "none", offset: 0 },
        { transform: "none", offset: (ring * 130) / (wait + flight) },
        { transform: slip, offset: (ring * 130 + 60) / (wait + flight) },
        { transform: slip, opacity: 1, offset: wait / (wait + flight), easing: "cubic-bezier(0.2, 0.7, 0.6, 1)" },
        {
          transform: `perspective(700px) translate3d(${x * 60}px, ${y * 60 - 12}px, 70px) ${spin}, 35deg)`,
          opacity: 1,
          offset: (wait + flight * 0.35) / (wait + flight),
          easing: "cubic-bezier(0.5, 0, 0.9, 0.6)",
        },
        {
          transform: `perspective(700px) translate3d(${x * 150}px, ${y * 90 + height * 0.75}px, 0) ${spin}, ${between(130, 240)}deg)`,
          opacity: 0,
        },
      ],
      { duration: wait + flight, delay: lands, fill: "both" },
    );
  });

  // Unbroken glass, until the card hits it.
  const glass = document.createElement("div");
  glass.className = `clear-shard ${section?.className ?? ""}`;
  place(glass, { left: 0, top: 0, width, height });
  glass.append(...parts.map((part) => copyOf(part)));
  layer.append(glass);
  throwCard(layer, glass, blow, CRACKED);
  glass.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1, delay: lands, fill: "forwards" });
  layer.animate(
    [
      { transform: "none" },
      { transform: "translate(-4px, 3px)" },
      { transform: "translate(3px, -3px)" },
      { transform: "translate(-1px, 1px)" },
      { transform: "none" },
    ],
    { duration: 170, delay: lands },
  );

  const flash = add(layer, "clear-flash");
  flash.style.setProperty("--x", `${blow[0]}px`);
  flash.style.setProperty("--y", `${blow[1]}px`);
  flash.animate(
    [{ opacity: 0 }, { opacity: 0.85, offset: 0.25 }, { opacity: 0 }],
    { duration: 380, delay: lands + CRACKED - 60, fill: "both" },
  );
  return lands + CRACKED + 1_550;
}

/* ---------- Breezy: the cards leave as petals ---------- */

function blowAway(layer: HTMLElement, cards: Copy[]) {
  copyScene(layer, 1_900).forEach((figure, index) => {
    figure.animate(
      [
        { opacity: 1, transform: "none" },
        { opacity: 1, transform: "translate(10%, -8%) rotate(16deg)", offset: 0.35 },
        { opacity: 0, transform: "translate(190%, -70%) rotate(75deg) scale(0.6)" },
      ],
      { duration: 1000, delay: 150 + index * 50, easing: "ease-in", fill: "both" },
    );
  });
  cards.forEach((card, index) => {
    const late = index * 95;
    const copy = copyOf(card);
    copy.classList.add("clear-breeze");
    copy.style.setProperty("--late", `${late}ms`);
    layer.append(copy);
    const { left, top, width, height } = card.at;
    for (let piece = 0; piece < 8; piece += 1) {
      const petal = add(layer, `petal petal-${(piece + index) % 5}`);
      const along = (piece + between(0.1, 0.9)) / 8;
      petal.style.left = `${left + width * along}px`;
      petal.style.top = `${top + height * between(0.15, 0.85)}px`;
      const lift = between(-150, 40);
      const turn = between(120, 340);
      petal.animate(
        [
          { opacity: 0, transform: "rotate(0deg) scale(0.3)" },
          { opacity: 1, transform: `translate(${width * 0.12}px, ${lift * 0.1 + 10}px) rotate(${turn * 0.3}deg) scale(1)`, offset: 0.2 },
          { opacity: 1, transform: `translate(${width * 0.45}px, ${lift * 0.6 - 14}px) rotate(${turn * 0.7}deg) scale(1)`, offset: 0.65 },
          { opacity: 0, transform: `translate(${width * 0.95}px, ${lift}px) rotate(${turn}deg) scale(0.8)` },
        ],
        { duration: between(1300, 1700), delay: late + along * 650, easing: "linear", fill: "both" },
      );
    }
  });
  return 2_400 + cards.length * 95;
}

/* ---------- Bubbly: something large was hungry ---------- */

function devour(layer: HTMLElement, cards: Copy[]) {
  const CROSSING = 1_900;
  const across = window.innerWidth;
  const top = Math.min(...cards.map(({ at }) => at.top));
  const bottom = Math.max(...cards.map(({ at }) => at.top + at.height));
  // In its drawing the body is 47 of 60 wide units tall and centred 41 of 93 down.
  const size = Math.max(across * 0.7, ((bottom - top + 24) / 47) * 60);
  const start = -size * 1.02;
  const journey = across + size * 1.1;
  const middle = (top + bottom) / 2;

  copyScene(layer, 1_350).forEach((figure, index) => {
    figure.animate(
      [
        { transform: "none" },
        { transform: "translateX(-14%) scaleX(0.9)", offset: 0.2 },
        { transform: `translate(${across}px, ${between(-14, 14)}px) scaleX(1.15)` },
      ],
      { duration: 900, delay: between(0, 260) + index * 12, easing: "ease-in", fill: "both" },
    );
  });
  cards.forEach((card) => {
    const copy = copyOf(card);
    layer.append(copy);
    const { left, width, height } = card.at;
    // The open jaws reach furthest a little above and below the middle.
    const off = Math.min(1, Math.abs(card.at.top + height / 2 - middle) / ((size * 47) / 120));
    const jaw = size * (off < 0.55 ? 0.62 + 0.42 * off : 0.85 - 0.55 * (off - 0.55));
    const when = (x: number) => Math.min(1, Math.max(0, (x - jaw - start) / journey));
    copy.animate(
      [
        { clipPath: "inset(-8px -8px -8px -8px)", offset: 0 },
        { clipPath: "inset(-8px -8px -8px -8px)", offset: when(left - 8) },
        { clipPath: `inset(-8px -8px -8px ${width + 8}px)`, offset: when(left + width + 8) },
        { clipPath: `inset(-8px -8px -8px ${width + 8}px)`, offset: 1 },
      ],
      { duration: CROSSING, fill: "both" },
    );
  });

  const beast = document.createElement("div");
  beast.className = "clear-beast";
  place(beast, { left: 0, top: middle - (size * 41) / 60, width: size, height: size * 1.55 });
  const body = document.createElement("div");
  beast.append(body);
  layer.append(beast);
  const root = createRoot(body);
  // The eighth family's creature: the anglerfish.
  root.render(<SeaCreature familyNumber={8} />);
  beast.animate(
    [{ transform: `translateX(${start}px)` }, { transform: `translateX(${start + journey}px)` }],
    { duration: CROSSING, fill: "both" },
  );
  body.animate(
    [{ transform: "rotate(-4deg)" }, { transform: "translateY(-6px) rotate(5deg)" }],
    { duration: 240, iterations: 8, direction: "alternate", easing: "ease-in-out" },
  );
  for (let index = 0; index < 22; index += 1) {
    const bubble = add(layer, "clear-bubble");
    const x = between(0.02, 0.98);
    const wide = between(7, 24);
    place(bubble, { left: across * x, top: between(top, bottom), width: wide, height: wide });
    bubble.animate(
      [
        { opacity: 0, transform: "scale(0.3)" },
        { opacity: 1, transform: "translateY(-20px) scale(1)", offset: 0.2 },
        { opacity: 0, transform: `translate(${between(-20, 20)}px, ${between(-220, -110)}px) scale(1.15)` },
      ],
      { duration: between(900, 1300), delay: 250 + x * CROSSING * 0.62, easing: "ease-out", fill: "both" },
    );
  }
  window.setTimeout(() => root.unmount(), 3_100);
  return 3_000;
}

/** Call it before React draws the empty list. */
export function playClearOut() {
  const { classList, dataset } = document.documentElement;
  if (dataset.motion === "off" || wantsLessMotion()) return;
  const header = document.querySelector(".status-header")?.getBoundingClientRect().bottom ?? 0;
  const cards = [...document.querySelectorAll<HTMLElement>(".family-list .family-card")]
    .map((from): Copy => ({ from, at: placeOf(from) }))
    .filter(({ at }) => at.top + at.height > header && at.top < window.innerHeight);
  if (!cards.length) return;

  const shell = document.querySelector<HTMLElement>(".app-shell");
  const layer = document.createElement("div");
  layer.className = "clear-out app-shell";
  layer.style.setProperty("--families", shell?.style.getPropertyValue("--families") || "1");
  layer.setAttribute("aria-hidden", "true");
  layer.inert = true;
  document.body.append(layer);

  const play = classList.contains("theme-4")
    ? devour
    : classList.contains("theme-3")
      ? blowAway
      : classList.contains("theme-1")
        ? tumble
        : shatter;
  try {
    window.setTimeout(() => layer.remove(), play(layer, cards));
  } catch {
    // The reset itself has already worked, so a phone that cannot draw this skips it.
    layer.remove();
  }
}
