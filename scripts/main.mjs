import { canSeeStatus } from "./data.mjs";
import { keepNativeHidden } from "./native.mjs";
import { TokenStatus } from "./status.mjs";

const ID = "pf2e-status-aliados";
const DRAG_DISTANCE = 6;

const status = new TokenStatus();
let hovered = null;
let waiting = null;
let pinned = null;
let hoverTimer = null;
let press = null;
let dragging = false;
let view = null;
let frame = null;

const setting = (key) => game.settings.get(ID, key);
const allowed = (token) => canSeeStatus(token, game.user, { npcAllies: setting("npcAllies") });
/** Foundry's right-click menu uses the same space around the token. */
const hasMenuOpen = (token) => !!canvas.tokens.hud?.rendered && canvas.tokens.hud.object === token;
const isShowable = (token) =>
  !!token && !token.destroyed && token.visible && !hasMenuOpen(token) && allowed(token);

/** Draw whatever should be on screen now: the hovered token first, then the pinned one. */
function refresh() {
  if (pinned && (pinned.destroyed || !allowed(pinned))) pinned = null;
  if (hovered?.destroyed) hovered = null;
  const token = dragging ? null : [hovered, pinned].find(isShowable);
  if (token) status.render(token, { pinned: token === pinned });
  else status.hide();
}

/** Join the many updates of a single frame (movement, panning, damage) into one redraw. */
function queueRefresh() {
  frame ??= requestAnimationFrame(() => {
    frame = null;
    refresh();
  });
}

function clearAll() {
  clearTimeout(hoverTimer);
  hovered = waiting = pinned = press = null;
  dragging = false;
  status.hide();
}

function onHover(token, isHovered) {
  if (setting("trigger") === "click") return;
  if (!isHovered) {
    // A late hover-out must not cancel the status of the token the mouse has moved on to.
    if (token !== hovered && token !== waiting) return;
    clearTimeout(hoverTimer);
    hovered = waiting = null;
    return refresh();
  }
  clearTimeout(hoverTimer);
  hovered = null;
  waiting = token;
  refresh();
  hoverTimer = setTimeout(() => {
    hovered = waiting;
    waiting = null;
    refresh();
  }, setting("delay"));
}

/*
 * Foundry only reports clicks on tokens the user can control, so a player clicking an ally
 * triggers no hook. Clicks are read from the canvas element instead, without interfering with it.
 */
function onPointerDown(event) {
  press = event.button === 0 ? { x: event.clientX, y: event.clientY } : null;
}

function onPointerMove(event) {
  if (!press || dragging || !(event.buttons & 1)) return;
  if (Math.hypot(event.clientX - press.x, event.clientY - press.y) <= DRAG_DISTANCE) return;
  dragging = true;
  refresh();
}

function onPointerUp(event) {
  if (event.button !== 0) return;
  const wasClick = press && !dragging && event.target === view;
  press = null;
  if (dragging) {
    dragging = false;
    queueRefresh();
  }
  if (!wasClick || setting("trigger") === "hover") return;
  if (event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) return;
  // With the targeting or ruler tools, a click means something else.
  if (!canvas.tokens?.active || ["target", "ruler"].includes(game.activeTool)) return;
  const token = canvas.tokens.hover;
  pinned = token && token !== pinned && allowed(token) ? token : null;
  refresh();
}

Hooks.once("init", () => {
  const text = (key) => `PF2EStatusAliados.Settings.${key}`;
  game.settings.register(ID, "npcAllies", {
    name: text("NpcAlliesName"),
    hint: text("NpcAlliesHint"),
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: queueRefresh,
  });
  game.settings.register(ID, "trigger", {
    name: text("TriggerName"),
    hint: text("TriggerHint"),
    scope: "client",
    config: true,
    type: String,
    choices: { both: text("TriggerBoth"), hover: text("TriggerHover"), click: text("TriggerClick") },
    default: "both",
    onChange: clearAll,
  });
  game.settings.register(ID, "delay", {
    name: text("DelayName"),
    hint: text("DelayHint"),
    scope: "client",
    config: true,
    type: Number,
    range: { min: 0, max: 1000, step: 50 },
    default: 150,
  });
});

Hooks.on("canvasReady", () => {
  if (view === canvas.app.view) return;
  view = canvas.app.view;
  view.addEventListener("pointerdown", onPointerDown, { capture: true });
  view.addEventListener("pointermove", onPointerMove, { capture: true });
  // On window, so that a drag released over a sidebar still ends.
  window.addEventListener("pointerup", onPointerUp, { capture: true });
});
Hooks.on("canvasTearDown", clearAll);
Hooks.on("hoverToken", onHover);

const refreshIfOpen = () => {
  if (hovered || pinned) queueRefresh();
};
for (const hook of ["canvasPan", "sightRefresh", "updateActor", "updateToken", "createItem", "updateItem", "deleteItem", "renderTokenHUD", "closeTokenHUD"]) {
  Hooks.on(hook, refreshIfOpen);
}
Hooks.on("refreshToken", (token) => {
  keepNativeHidden(token);
  // A neighbor that moves may also change which side is free.
  refreshIfOpen();
});
Hooks.on("destroyToken", (token) => {
  if (token === hovered) hovered = null;
  if (token === waiting) {
    clearTimeout(hoverTimer);
    waiting = null;
  }
  if (token === pinned) pinned = null;
  queueRefresh();
});
