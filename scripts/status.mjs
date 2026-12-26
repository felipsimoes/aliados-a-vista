import { canSeeConditions, readConditions, readStatus } from "./data.mjs";
import { arrange } from "./layout.mjs";
import { hideNative, restoreNative, topOfToken } from "./native.mjs";

const MIN_BAR = 124;
const MAX_BAR = 320;

const t = (key) => game.i18n.localize(`PF2EStatusAliados.${key}`);
const signed = (n) => (n < 0 ? `\u2212${Math.abs(n)}` : `+${n}`);

/** Text is always set through textContent, so token names cannot inject HTML. */
function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function icon(name) {
  const node = el("i", `fa-solid ${name}`);
  node.inert = true;
  return node;
}

function box(className, children) {
  const root = el("div", className);
  root.append(...children);
  return root;
}

/** A bar with its numbers written inside. */
function pool(kind, { value, max, temp = 0 }, label) {
  const ratio = Math.clamp(value / max, 0, 1);
  const root = el("div", `psa-piece psa-bar psa-${kind}`);
  if (kind === "hp") root.dataset.state = ratio > 0.5 ? "healthy" : ratio > 0.25 ? "hurt" : "critical";
  const fill = el("div", "psa-fill");
  fill.style.width = `${ratio * 100}%`;
  const numbers = `${value} / ${max}${temp > 0 ? ` (+${temp})` : ""}`;
  root.append(fill, el("span", "psa-numbers", label ? `${label} ${numbers}` : numbers));
  return root;
}

const defense = (iconName, value) => box("psa-piece psa-defense", [icon(iconName), el("span", "psa-value", value)]);

const saveStat = ({ slug, mod }) =>
  box("psa-save", [el("span", "psa-label", t(`Initial.${slug}`)), el("span", "psa-value", signed(mod))]);

function screenRect({ x, y, width, height }) {
  const start = canvas.clientCoordinatesFromCanvas({ x, y });
  const end = canvas.clientCoordinatesFromCanvas({ x: x + width, y: y + height });
  return { left: start.x, top: start.y, right: end.x, bottom: end.y };
}

/** The status drawn around a token: name above, AC and Perception beside, hit points and saves below. */
export class TokenStatus {
  #element = null;

  /** A pinned status also lists the conditions. */
  render(token, { pinned }) {
    const root = (this.#element ??= document.body.appendChild(el("aside")));
    root.id = "pf2e-status-aliados";
    root.classList.toggle("psa-pinned", pinned);

    const { hp, stamina, ac, perception, saves } = readStatus(token.actor);
    hideNative(token, { bars: hp !== null });

    const showName = game.user.isGM || token.document.playersCanSeeName !== false;
    const name = box("psa-group psa-piece psa-name", [
      el("span", "", showName ? token.document.name : t("Unknown")),
    ]);
    if (pinned) name.append(icon("fa-thumbtack"));

    const side = el("div", "psa-group psa-side");
    if (ac !== null) side.append(defense("fa-shield", String(ac)));
    if (perception !== null) side.append(defense("fa-eye", signed(perception)));

    const rect = screenRect(token.bounds);
    const south = el("div", "psa-group psa-south");
    south.style.width = `${Math.round(Math.clamp(rect.right - rect.left, MIN_BAR, MAX_BAR))}px`;
    if (hp) south.append(pool("hp", hp));
    if (stamina) south.append(pool("stamina", stamina, t("Stamina")));
    if (saves.length) south.append(box("psa-piece psa-saves", saves.map(saveStat)));
    if (pinned && canSeeConditions(token.actor, game.user)) {
      const conditions = readConditions(token.actor).map((text) => el("span", "psa-condition", text));
      if (conditions.length) south.append(box("psa-conditions", conditions));
    }

    root.replaceChildren(name, side, south);

    const size = (node) => ({ w: node.offsetWidth, h: node.offsetHeight });
    const places = arrange({
      token: rect,
      top: topOfToken(token, rect.top),
      others: canvas.tokens.placeables
        .filter((other) => other !== token && other.visible)
        .map((other) => screenRect(other.bounds)),
      name: size(name),
      side: size(side),
      south: size(south),
      screen: { width: window.innerWidth, height: window.innerHeight },
    });
    for (const [node, place] of [[name, places.name], [side, places.side], [south, places.south]]) {
      node.style.left = `${place.left}px`;
      node.style.top = `${place.top}px`;
    }
  }

  hide() {
    if (!this.#element) return;
    this.#element.remove();
    this.#element = null;
    restoreNative();
  }
}
