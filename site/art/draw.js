export const INK = '#23264d';

let lastId = 0;

/** A new id for a gradient, pattern or clip path, never used before on the page. */
export const uniqueId = (name) => `${name}-${++lastId}`;

export const line = (width = 5, color = INK) => `stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"`;
export const path = (d, fill, extra = line()) => `<path d="${d}" fill="${fill}" ${extra}/>`;
export const stroke = (d, width = 5, color = INK) => path(d, 'none', line(width, color));
export const oval = (x, y, rx, ry, fill, extra = line()) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" ${extra}/>`;
export const box = (x, y, width, height, radius, fill, extra = line()) => `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="${fill}" ${extra}/>`;
export const flat = (x, y, rx, ry, fill, opacity = 1) => oval(x, y, rx, ry, fill, `opacity="${opacity}"`);
export const flatPath = (d, fill, opacity = 1) => path(d, fill, `opacity="${opacity}"`);
export const at = (x, y, content, scale = 1, angle = 0) => `<g transform="translate(${x} ${y})${angle ? ` rotate(${angle})` : ''}${scale === 1 ? '' : ` scale(${scale})`}">${content}</g>`;

/** A thick line with an ink outline, for arms, tails and handles. */
export const rope = (d, width, color, outline = 5) => stroke(d, width + outline * 2, INK) + stroke(d, width, color);

/** Circles merged into one outlined shape. Each circle is [x, y, radius]. */
export const blob = (circles, fill, outline = 5) => [[outline / 2, INK], [-outline / 2, fill]]
  .map(([grow, color]) => circles.map(([x, y, radius]) => flat(x, y, radius + grow, radius + grow, color)).join('')).join('');

/** Draws the content only inside the given shape. */
export const clipped = (shapes, content) => {
  const id = uniqueId('clip');
  return `<clipPath id="${id}">${shapes}</clipPath><g clip-path="url(#${id})">${content}</g>`;
};

/** Mixes a #rrggbb color with another one; amount goes from 0 to 1. */
export const mix = (color, other, amount) => {
  const channels = (hex) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
  const target = channels(other);
  return `#${channels(color).map((value, index) => Math.round(value + (target[index] - value) * amount).toString(16).padStart(2, '0')).join('')}`;
};
export const darker = (color, amount = 0.22) => mix(color, '#4d2f5c', amount);
export const lighter = (color, amount = 0.35) => mix(color, '#ffffff', amount);

export const escapeText = (text) => String(text).replace(/[&<>"]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[character]);

export const text = (x, y, content, size = 16, color = INK, weight = 700) => `<text x="${x}" y="${y}" font-family="Lexend, system-ui, sans-serif" font-size="${size}" font-weight="${weight}" fill="${color}" text-anchor="middle">${escapeText(content)}</text>`;

/** An object to touch. The hit area is [x, y, width, height]; `selected` marks the chosen one. */
export const touchable = ({ action, value, label, hit: [x, y, width, height], selected = false }, content) => `<g role="button" tabindex="0" data-action="${action}" data-value="${escapeText(value)}" aria-label="${escapeText(label)}"${selected ? ' aria-current="true"' : ''}><rect data-hit="" x="${x}" y="${y}" width="${width}" height="${height}" rx="14" fill="transparent"/>${content}</g>`;

/** A drawing that stands alone. */
export const picture = (viewBox, content, attributes = '') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" ${attributes}>${content}</svg>`;
