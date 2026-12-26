/** Distance between the token and the pieces around it, and from the edge of the screen. */
const GAP = 4;
const MARGIN = 8;

const clamp = (value, size, limit) => Math.clamp(value, MARGIN, Math.max(MARGIN, limit - size - MARGIN));

const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

/**
 * Decide where each piece goes, in screen pixels.
 * North: name. South: hit points, saves and conditions. East: AC and Perception.
 *
 * @param {object} options
 * @param {{left, top, right, bottom}} options.token   The token's rectangle
 * @param {number} options.top                         Top of the token including its elevation and distance labels
 * @param {{left, top, right, bottom}[]} options.others  Rectangles of the other visible tokens
 * @param {{w, h}} options.name
 * @param {{w, h}} options.side
 * @param {{w, h}} options.south
 * @param {{width, height}} options.screen
 */
export function arrange({ token, top, others, name, side, south, screen }) {
  const centerX = (token.left + token.right) / 2;
  const centerY = (token.top + token.bottom) / 2;

  // Vertical: a piece that does not fit moves to the other end of the token.
  let nameTop = top - GAP - name.h;
  let southTop = token.bottom + GAP;
  if (southTop + south.h > screen.height - MARGIN && top - GAP * 2 - south.h - name.h >= MARGIN) {
    southTop = top - GAP - south.h;
    nameTop = southTop - GAP - name.h;
  } else if (nameTop < MARGIN && token.bottom + GAP * 2 + name.h + south.h <= screen.height - MARGIN) {
    nameTop = token.bottom + GAP;
    southTop = nameTop + name.h + GAP;
  }

  // Horizontal: east, unless a neighbor or the edge of the screen is there and the west is free.
  const sideTop = centerY - side.h / 2;
  const sideAt = (left) => {
    const rect = { left, right: left + side.w, top: sideTop, bottom: sideTop + side.h };
    const fits = rect.left >= MARGIN && rect.right <= screen.width - MARGIN;
    return { left, fits, free: fits && !others.some((other) => overlaps(rect, other)) };
  };
  const east = sideAt(token.right + GAP);
  const west = sideAt(token.left - GAP - side.w);
  const chosen = east.free ? east : west.free ? west : east.fits ? east : west.fits ? west : east;

  const place = (left, y, { w, h }) => ({
    left: Math.round(clamp(left, w, screen.width)),
    top: Math.round(clamp(y, h, screen.height)),
  });
  return {
    name: place(centerX - name.w / 2, nameTop, name),
    side: place(chosen.left, sideTop, side),
    south: place(centerX - south.w / 2, southTop, south),
  };
}
