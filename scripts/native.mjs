/*
 * Foundry can draw a name and resource bars on the token itself. They are switched off
 * only while our status is open, because they would repeat it or sit underneath it.
 */
let current = null;
let hideBars = false;

function apply() {
  if (current.nameplate) current.nameplate.visible = false;
  if (hideBars && current.bars) current.bars.visible = false;
}

export function hideNative(token, { bars }) {
  if (current !== token || hideBars !== bars) restoreNative();
  current = token;
  hideBars = bars;
  apply();
}

/** Foundry decides the visibility again on every refresh of the token, so repeat ours after it. */
export function keepNativeHidden(token) {
  if (token === current) apply();
}

export function restoreNative() {
  const token = current;
  current = null;
  if (token && !token.destroyed) token.renderFlags.set({ refreshState: true });
}

/** Screen height above the token already taken by its elevation and by PF2e's distance label. */
export function topOfToken(token, top) {
  const { tooltip } = token;
  if (tooltip?.visible && tooltip.text) top = Math.min(top, tooltip.getBounds().top);
  const distance = document.getElementById("token-hover-distance");
  if (distance && !distance.hidden && distance.dataset.tokenId === token.document.id) {
    const rect = distance.getBoundingClientRect();
    if (rect.height > 0) top = Math.min(top, rect.top);
  }
  return top;
}
