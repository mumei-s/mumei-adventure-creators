export const worldSize = { width: 1000, height: 667 };

export function exteriorHeight(y) {
  return Math.max(21, 11 + y * .083);
}

export function districtCamera({ width, height, position, overview, inside }) {
  const fit = Math.min(width / worldSize.width, height / worldSize.height);
  const cover = Math.max(width / worldSize.width, height / worldSize.height);
  const visibleHeight = Math.min(109, Math.max(72, width * .18), Math.max(70,height * .30));
  const walking = inside ? Math.max(cover, fit * 1.15) :
    Math.max(fit * 2.2, visibleHeight / exteriorHeight(500));
  const scale = overview ? fit : walking;
  const bound = (span, total, focus, fraction) => total <= span ?
    (span - total) / 2 : Math.max(span - total, Math.min(0, span * fraction - focus * scale));
  return {
    x: bound(width, worldSize.width * scale, position[0], .5),
    y: bound(height, worldSize.height * scale, position[1], height < 350 ? .70 : .65),
    scale,
  };
}
