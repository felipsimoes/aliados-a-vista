import { topOfToken } from "./native.mjs";

/*
 * Where a token is on the screen. The Mesa 3D module may be showing the scene from another
 * angle over Foundry's canvas, and then only it knows. Without it, or with it closed, the
 * answer comes from Foundry.
 */
const frameInTable = (token) => globalThis.Mesa3D?.frameOf?.(token) ?? null;

function rectInMap({ x, y, width, height }) {
  const start = canvas.clientCoordinatesFromCanvas({ x, y });
  const end = canvas.clientCoordinatesFromCanvas({ x: x + width, y: y + height });
  return { left: start.x, top: start.y, right: end.x, bottom: end.y };
}

export const rectOf = (token) => frameInTable(token) ?? rectInMap(token.bounds);

/** Top of the token including what is already drawn above it. */
export function topOf(token, rect) {
  return rect.over ?? topOfToken(token, rect.top);
}

/** Changes when the token is seen somewhere else, or null when the Mesa 3D is not open. */
export function spotInTable(token) {
  const frame = frameInTable(token);
  return frame && [frame.left, frame.over, frame.right, frame.bottom].map(Math.round).join();
}

/** Clicks reach either Foundry's canvas or the table on top of it. */
export const isMap = (target) => target === canvas.app?.view || !!target?.closest?.("#mesa-3d");
