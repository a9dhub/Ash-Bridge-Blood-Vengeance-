// National flags drawn as small inline SVGs (3:2, viewBox 30x20). Emblems are simplified for small sizes.
const star = (cx, cy, r, fill, rot = -90) => {
  const p = [];
  for (let i = 0; i < 10; i++) { const a = (rot + i * 36) * Math.PI / 180, rr = i % 2 ? r * 0.4 : r; p.push(`${(cx + Math.cos(a) * rr).toFixed(2)},${(cy + Math.sin(a) * rr).toFixed(2)}`); }
  return `<polygon points="${p.join(' ')}" fill="${fill}"/>`;
};
const hStripes = cols => cols.map((c, i) => `<rect x="0" y="${(20 / cols.length * i).toFixed(3)}" width="30" height="${(20 / cols.length + 0.05).toFixed(3)}" fill="${c}"/>`).join('');
const vStripes = cols => cols.map((c, i) => `<rect x="${(30 / cols.length * i).toFixed(3)}" y="0" width="${(30 / cols.length + 0.05).toFixed(3)}" height="20" fill="${c}"/>`).join('');

const FLAG_BODY = {
  zimbabwe: hStripes(['#319208', '#ffd200', '#d40000', '#000', '#d40000', '#ffd200', '#319208'])
    + '<path d="M0 0 L11.5 10 L0 20z" fill="#000"/><path d="M0 0.9 L10.4 10 L0 19.1z" fill="#fff"/>'
    + star(4.2, 10, 3, '#d40000') + '<path d="M3.4 8.6 l1.6 -0.6 l0.5 0.9 l-0.6 2.6 l-1.3 0.4z" fill="#ffd200"/>',
  south_africa: '<rect width="30" height="10" fill="#e03c31"/><rect y="10" width="30" height="10" fill="#001489"/>'
    + '<path d="M0 0 L10 10 L0 20z" fill="#ffb612"/>'
    + '<path d="M-1 -1 L11.5 7.6 L31 7.6 L31 12.4 L11.5 12.4 L-1 21z" fill="#fff"/>'
    + '<path d="M-1 1 L10.5 8.6 L31 8.6 L31 11.4 L10.5 11.4 L-1 19z" fill="#007749"/>'
    + '<path d="M0 3.2 L9.2 10 L0 16.8z" fill="#ffb612"/><path d="M0 4.6 L7.6 10 L0 15.4z" fill="#000"/>',
  ghana: hStripes(['#ce1126', '#fcd116', '#006b3f']) + star(15, 10, 3.3, '#000'),
  nigeria: vStripes(['#008751', '#fff', '#008751']),
  kenya: hStripes(['#000', '#bb0000', '#006600']) + '<rect y="6.1" width="30" height="1.1" fill="#fff"/><rect y="12.8" width="30" height="1.1" fill="#fff"/>'
    + '<path d="M11 2 L19 18 M19 2 L11 18" stroke="#fff" stroke-width="0.6"/>'
    + '<ellipse cx="15" cy="10" rx="2.8" ry="5.6" fill="#bb0000"/><path d="M12.6 7.2 Q12 10 12.6 12.8 L13.4 12.8 Q13 10 13.4 7.2z M17.4 7.2 Q18 10 17.4 12.8 L16.6 12.8 Q17 10 16.6 7.2z" fill="#000"/>'
    + '<ellipse cx="15" cy="10" rx="0.9" ry="1.6" fill="#fff"/>',
  ethiopia: hStripes(['#078930', '#fcdd09', '#da121a']) + '<circle cx="15" cy="10" r="4.3" fill="#0f47af"/>' + star(15, 10.2, 3, '#fcdd09'),
  egypt: hStripes(['#ce1126', '#fff', '#000']) + '<path d="M15 7.4 l1.4 1.1 l-0.4 2.2 l1.2 -0.4 l-0.6 1.6 l-1.6 0 l-1.6 0 l-0.6 -1.6 l1.2 0.4 l-0.4 -2.2z" fill="#c09300"/>',
  senegal: vStripes(['#00853f', '#fdef42', '#e31b23']) + star(15, 10, 3, '#00853f'),
  mali: vStripes(['#14b53a', '#fcd116', '#ce1126']),
  uganda: hStripes(['#000', '#fcdc04', '#d90000', '#000', '#fcdc04', '#d90000'])
    + '<circle cx="15" cy="10" r="3.6" fill="#fff"/><path d="M14 7.6 q1.4 -0.8 2 0.4 l-0.6 0.6 q0.8 1.2 0.2 2.8 l0.8 2 l-0.5 0.2 l-0.9 -1.8 l-0.6 1.9 l-0.5 -0.1 l0.6 -2.2 q-1.2 -1 -0.5 -3.8z" fill="#555"/><circle cx="14.6" cy="7.4" r="0.5" fill="#d90000"/>',
  zambia: '<rect width="30" height="20" fill="#198a00"/><rect x="18" y="8" width="4" height="12" fill="#de2010"/><rect x="22" y="8" width="4" height="12" fill="#000"/><rect x="26" y="8" width="4" height="12" fill="#ef7d00"/>'
    + '<path d="M21 6 q3 -2.6 6 0 q-1.6 -0.4 -2.4 0.4 l-0.6 1.2 l-0.6 -1.2 q-0.8 -0.8 -2.4 -0.4z" fill="#ef7d00"/>',
  botswana: '<rect width="30" height="20" fill="#75aadb"/><rect y="7.5" width="30" height="5" fill="#fff"/><rect y="8.5" width="30" height="3" fill="#000"/>',
  mozambique: hStripes(['#007168', '#000', '#fce100']) + '<rect y="6.2" width="30" height="0.9" fill="#fff"/><rect y="12.9" width="30" height="0.9" fill="#fff"/>'
    + '<path d="M0 0 L13 10 L0 20z" fill="#d21034"/>' + star(4.6, 10, 3.2, '#fce100')
    + '<path d="M3 11.2 l3.2 -1 M3.4 9.4 l2.8 2.4" stroke="#000" stroke-width="0.5"/>',
  angola: '<rect width="30" height="10" fill="#cc092f"/><rect y="10" width="30" height="10" fill="#000"/>'
    + '<path d="M11.6 11.4 A4 4 0 1 1 18.6 12.4" fill="none" stroke="#ffcb00" stroke-width="1.1"/>'
    + '<path d="M12.6 13.2 L17.6 7.2 l0.8 0.6 q-0.4 1 -1.4 1.2 L13.2 13.8z" fill="#ffcb00"/>' + star(14.4, 9.2, 1.4, '#ffcb00'),
  drc: '<rect width="30" height="20" fill="#007fff"/><path d="M0 20 L0 16 L26 0 L30 0 L30 4 L4 20z" fill="#f7d618"/><path d="M0 20 L0 17.6 L28 0 L30 0 L30 2.4 L2 20z" fill="#ce1021"/>' + star(5, 4.6, 3.2, '#f7d618'),
  morocco: '<rect width="30" height="20" fill="#c1272d"/><polygon points="15,5.6 16.3,9.6 20.2,9.6 17,12 18.2,15.9 15,13.5 11.8,15.9 13,12 9.8,9.6 13.7,9.6" fill="none" stroke="#006233" stroke-width="0.8" stroke-linejoin="miter"/>'
    .replace('points="15,5.6 16.3,9.6 20.2,9.6 17,12 18.2,15.9 15,13.5 11.8,15.9 13,12 9.8,9.6 13.7,9.6"', 'points="15,5.4 17.8,14.6 10.4,8.9 19.6,8.9 12.2,14.6"'),
  tanzania: '<rect width="30" height="20" fill="#1eb53a"/><path d="M30 0 L30 20 L0 20z" fill="#00a3dd"/><path d="M0 20 L0 14 L21 0 L30 0 L30 6 L9 20z" fill="#fcd116"/><path d="M0 20 L0 16.4 L24.6 0 L30 0 L30 3.6 L5.4 20z" fill="#000"/>',
};

export function flagSVG(id, cls = 'flag') {
  const body = FLAG_BODY[id]; if (!body) return '';
  return `<svg class="${cls}" viewBox="0 0 30 20" preserveAspectRatio="none" aria-hidden="true"><g>${body}</g><rect width="30" height="20" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="0.5"/></svg>`;
}
