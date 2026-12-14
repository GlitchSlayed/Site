/** Card illustrations in a shared 800 by 480 drawing space. All geometry is illustrative. */
const repeat = (count: number, draw: (i: number) => string) =>
  Array.from({ length: count }, (_, i) => draw(i)).join('');
const line = (d: string, cls = 'line') => `<path class="${cls}" d="${d}"/>`;
const group = (transform: string, body: string) => `<g transform="${transform}">${body}</g>`;
const dot = (x: number, y: number, r: number, cls = 'line') =>
  `<circle class="${cls}" cx="${x}" cy="${y}" r="${r}"/>`;
const box = (x: number, y: number, w: number, h: number, r = 0, cls = 'body') =>
  `<rect class="${cls}" x="${x}" y="${y}" rx="${r}" width="${w}" height="${h}"/>`;
const note = (x: number, y: number, label: string) =>
  `<text class="callout" x="${x}" y="${y}">${label}</text>`;
const leader = (x: number, y: number, dx: number, dy: number, name: string) =>
  line(`M${x} ${y}l${dx} ${dy}h${dx > 0 ? 100 : -100}`, 'accent') +
  dot(x, y, 4, 'accent-dot') +
  note(x + dx + (dx > 0 ? 5 : -100), y + dy - 10, name);

// Exploded software layers projected on a shallow isometric plane.
function layer(y: number, w: number, h: number, body: string, selected = false) {
  const cx = 400 - (w - h) * 0.5,
    cy = y - (w + h) * 0.19;
  const plane = (offset: number, art: string) =>
    group(`matrix(1 .38 -1 .38 ${cx} ${cy + offset})`, art);
  return (
    plane(12, box(0, 0, w, h, 8)) +
    line(
      `M${cx - h + 2} ${cy + h * 0.38}v12 M${cx + w - 2} ${cy + w * 0.38}v12 M${cx + w - h} ${cy + (w + h) * 0.38 - 2}v12`
    ) +
    plane(
      0,
      box(0, 0, w, h, 8) + box(6, 6, w - 12, h - 12, 5, selected ? 'accent-fill' : 'fine') + body
    )
  );
}

const guides = line('M180 72V366M620 72V366M400 36V450', 'datum');
const board =
  repeat(2, (k) =>
    group(
      k ? 'translate(220 220) rotate(180)' : '',
      repeat(12, (i) =>
        line(
          `M${57 + i * 9} 8v24l${(6 - i) * 2} 14v15M8 ${57 + i * 9}h24l14 ${(6 - i) * 2}h15`,
          i % 4 ? 'fine' : 'accent'
        )
      )
    )
  ) +
  box(60, 60, 100, 100, 4) +
  box(70, 70, 80, 80, 3, 'accent-fill') +
  dot(80, 80, 4, 'accent-dot') +
  repeat(4, (i) => dot(15 + (i % 2) * 190, 15 + Math.floor(i / 2) * 190, 5));
const terminal =
  box(23, 20, 204, 137, 5) +
  line('M23 46H227') +
  repeat(3, (i) => dot(36 + i * 12, 33, 3, 'accent-dot')) +
  line('M42 68l11 8-11 8m18 0h21', 'accent') +
  repeat(5, (i) => line(`M43 ${97 + i * 10}h${[114, 142, 81, 120, 55][i]}`, 'fine'));
export const assemblies = {
  // Airfoil sections spaced along a common span, drawn in perspective.
  airfoils: () =>
    line('M75 325L486 72M401 400L747 134', 'datum') +
    repeat(8, (i) =>
      group(
        `translate(${445 - i * 49} ${100 + i * 31}) scale(${0.8 + i * 0.055})`,
        line('M0 0Q14 -68 292 49Q105 1 36 19Q-5 24 0 0Z', 'body') +
          line('M0 0Q14 -68 292 49Q105 1 36 19Q-5 24 0 0Z', i === 7 ? 'accent-fill' : 'fine') +
          line('M10 -2Q26 -38 217 24Q107 -1 40 10Q12 17 10 -2Z', 'fine') +
          repeat(4, (j) => dot(43 + j * 32, -6 + j * j * 1.12, 10 - j * 1.35, 'body'))
      )
    ) +
    line('M76 323L447 89M130 358L496 112M397 391L677 134', 'accent') +
    leader(237, 229, -87, -121, 'Section') +
    leader(495, 308, 90, 54, 'Datum'),
  printer: () =>
    line('M400 34V445M140 343H652', 'datum') +
    layer(
      343,
      289,
      202,
      repeat(12, (i) => line(`M${20 + i * 22} 10v182`, 'fine')) +
        repeat(9, (i) => line(`M8 ${14 + i * 21}h272`, 'fine'))
    ) +
    repeat(10, (i) =>
      group(
        `translate(400 ${347 - i * 7}) scale(1 .35)`,
        dot(0, 0, 112, 'body') +
          dot(0, 0, 80, 'fine') +
          repeat(10, (j) => group(`rotate(${36 * j})`, dot(95, 0, 6)))
      )
    ) +
    group('translate(400 271) scale(1 .35)', dot(0, 0, 112, 'accent') + dot(0, 0, 79, 'accent')) +
    line('M122 66H678V110H122ZM122 74H678M122 101H678', 'body') +
    group(
      'translate(310 40)',
      box(-72, 0, 144, 111, 6) +
        box(-64, 7, 128, 94, 4, 'fine') +
        dot(0, 56, 40) +
        dot(0, 56, 34) +
        dot(0, 56, 11, 'accent-fill') +
        repeat(9, (j) =>
          group(
            `translate(0 56) rotate(${j * 40})`,
            line('M0 -11Q-20 -21 -10 -32L0 -34Q-6 -22 6 -9Z', 'fine')
          )
        ) +
        line('M-37 111H37V163H-37Z', 'body') +
        repeat(5, (j) => box(-48, 115 + j * 9, 96, 5, 1)) +
        box(-45, 165, 90, 29) +
        line('M-19 194H19L7 220H-7ZM0 220V247', 'accent')
    ) +
    leader(354, 171, 110, 21, 'Print head') +
    leader(503, 289, 80, -46, 'Layer'),
  rotor: () =>
    group(
      'translate(400 239) rotate(-17)',
      line('M-348 0H350M0 -174V170', 'datum') +
        repeat(3, (i) =>
          group(
            `translate(${(1 - i) * 192} 0) scale(.71 1)`,
            (i === 1
              ? repeat(6, (j) =>
                  group(
                    `translate(${15 - j * 3} 0)`,
                    line('M0 -150Q140 -73 130 75Q0 161 -130 75Q-140 -73 0 -150Z', 'body')
                  )
                )
              : dot(0, 0, 164, 'body') +
                dot(0, 0, 154) +
                dot(0, 0, 126, 'fine') +
                repeat(12, (j) => group(`rotate(${j * 30})`, dot(0, 141, 6)))) +
              dot(0, 0, 70, 'body') +
              dot(0, 0, 59, 'accent') +
              dot(0, 0, 41, 'body') +
              repeat(36, (j) => group(`rotate(${j * 10})`, line('M0 42V55', 'fine'))) +
              (i === 1
                ? repeat(3, (j) =>
                    group(
                      `rotate(${j * 120})`,
                      line('M0 -129L27 -84Q0 -68 -27 -84Z', 'accent-fill')
                    )
                  )
                : '')
          )
        )
    ) +
    leader(393, 135, -31, -85, 'Rotor') +
    leader(582, 225, 61, 45, 'Plate'),
  strata: () =>
    line('M105 297L372 72M412 430L690 190', 'datum') +
    repeat(3, (i) =>
      group(
        `translate(${354 - i * 116} ${42 + i * 53}) skewY(12)`,
        box(0, 0, 320, 220, 11) +
          box(0, 0, 320, 32, 9, i === 2 ? 'accent-fill' : 'fine') +
          repeat(3, (j) => dot(18 + j * 15, 16, 3, 'accent-dot')) +
          (i === 2
            ? box(14, 44, 75, 164, 3, 'fine') +
              repeat(6, (j) => line(`M25 ${61 + j * 22}h48`, 'fine')) +
              repeat(8, (j) =>
                box(
                  106 + (j % 4) * 51,
                  60 + Math.floor(j / 4) * 68,
                  37,
                  39,
                  6,
                  j === 5 ? 'accent-fill' : 'body'
                )
              )
            : repeat(7, (j) => line(`M16 ${48 + j * 23}h${i === 0 ? 272 : 243}`, 'fine')))
      )
    ) +
    line('M372 251l18 98 19 -25 26 47 19 -10 -27 -47 30 -3Z', 'body') +
    line('M381 266l12 62 13 -16 35 -5Z', 'accent-fill') +
    leader(510, 120, 68, -59, 'Shell') +
    leader(486, 304, 71, 80, 'Windows'),
  uki: () =>
    guides +
    layer(329, 220, 220, board) +
    layer(
      232,
      200,
      200,
      repeat(6, (i) => box(20, 16 + i * 29, 160, 18, 3, 'fine')) + line('M50 17V183', 'accent'),
      true
    ) +
    layer(
      123,
      190,
      190,
      box(27, 27, 136, 136, 5) +
        line('M27 54H163M46 84l18 12-18 12M73 108h26', 'accent') +
        note(65, 141, '.efi')
    ) +
    leader(551, 122, 60, -48, 'Image') +
    leader(210, 331, -50, 31, 'UEFI'),
  gofr: () =>
    line('M85 350L725 119M130 180L700 362', 'datum') +
    group(
      'matrix(1 .32 -.85 .45 302 238)',
      box(0, 11, 300, 180, 7) +
        box(0, 0, 300, 180, 7) +
        repeat(5, (i) =>
          repeat(14, (j) =>
            box(12 + j * 20, 12 + i * 19, 16, 15, 2, i === 0 ? 'accent-fill' : 'body')
          )
        ) +
        box(99, 116, 102, 54, 4) +
        repeat(10, (i) => line(`M${30 + i * 4} 182v6`, 'fine'))
    ) +
    group(
      'matrix(1 .32 -.1 1 321 48)',
      box(0, 0, 300, 190, 7) +
        box(8, 8, 284, 174, 4, 'accent-fill') +
        group('translate(25 5)', terminal) +
        dot(150, 4, 1.5, 'accent-dot')
    ) +
    leader(526, 202, 98, -88, 'Desktop') +
    leader(221, 304, -53, -61, 'Fedora'),
  circuit: () =>
    group(
      'translate(400 238) rotate(-18) scale(1.32) translate(-110 -110)',
      box(0, 0, 220, 220, 9) + box(6, 6, 208, 208, 5, 'fine') + board
    ) + leader(451, 203, 116, -86, 'Processor'),
  bearing: () =>
    group(
      'translate(400 240) rotate(-20)',
      line('M-359 0H359', 'datum') +
        repeat(3, (i) => {
          const x = (i - 1) * 212;
          const face = (offset: number) => `translate(${x + offset} 0) scale(.61 1)`;
          if (i === 1)
            return group(
              face(0),
              dot(0, 0, 112, 'datum') +
                repeat(14, (j) =>
                  group(
                    `translate(${112 * Math.cos((j * Math.PI) / 7)} ${112 * Math.sin((j * Math.PI) / 7)}) scale(1.64 1)`,
                    dot(0, 0, 15, 'body') +
                      dot(0, 0, 14, 'accent-fill') +
                      line('M-10 0q2 -8 9 -9', 'fine')
                  )
                )
            );
          const r = i === 0 ? 144 : 94;
          return (
            repeat(5, (j) =>
              group(
                face(28 - j * 7),
                line(
                  `M0 -${r}a${r} ${r} 0 1 1 0 ${2 * r}a${r} ${r} 0 1 1 0 -${2 * r}M0 -${r - 25}a${r - 25} ${r - 25} 0 1 0 0 ${2 * r - 50}a${r - 25} ${r - 25} 0 1 0 0 -${2 * r - 50}`,
                  'body'
                )
              )
            ) +
            group(
              face(0),
              dot(0, 0, r - 6) +
                dot(0, 0, r - 19) +
                repeat(56, (j) =>
                  group(`rotate(${(j * 360) / 56})`, line(`M0 ${r - 6}v-13`, 'fine'))
                )
            )
          );
        })
    ) + leader(363, 142, -64, -63, 'Rolling set'),
  satellite: () =>
    group(
      'translate(400 240) rotate(-22)',
      line('M-360 0H360M0 -198V198', 'datum') +
        repeat(2, (i) =>
          group(
            `scale(${i ? -1 : 1} 1)`,
            line('M60 -7H320V7H60') +
              repeat(3, (j) =>
                group(
                  `translate(${105 + j * 73} 0)`,
                  box(0, -67, 69, 134) +
                    box(5, -62, 59, 124, 0, 'accent-fill') +
                    repeat(5, (k) => line(`M5 ${-43 + k * 21}h59`, 'fine')) +
                    line('M34 -62V62')
                )
              )
          )
        ) +
        box(-66, -87, 132, 174) +
        box(-55, -75, 110, 150) +
        dot(0, 0, 43) +
        dot(0, 0, 36, 'accent-fill') +
        line('M-25 -87v-33h50v33M-66 -155Q0 -76 66 -155ZM0 -121V-180M-16 87v45h32V87') +
        dot(0, -180, 5, 'accent-dot')
    ),
  bwb: () =>
    line('M400 31V448M60 318H740', 'datum') +
    repeat(2, (i) =>
      group(
        `translate(400 0) scale(${i ? -1 : 1} 1)`,
        line(
          'M0 55Q23 61 48 121Q64 155 108 175L331 303L340 289L337 331L114 285L63 298L0 343',
          'body'
        ) +
          line(
            'M43 114Q63 168 115 194L326 311M111 183L106 286M125 267L330 317M69 200L62 294M24 98Q62 211 36 314',
            'fine'
          ) +
          repeat(11, (j) => line(`M${121 + j * 19} ${192 + j * 10.9}l-10 ${91 - j * 7}`, 'fine')) +
          line('M0 102Q15 108 20 129L35 219L0 266Z', 'accent-fill') +
          line('M0 91L14 99L18 110L0 104Z', 'line') +
          line('M42 228q13 -14 26 0l-2 53h-22ZM42 237h26M44 273h22') +
          line('M337 338v62M0 388H337l-12 -5m12 5l-12 5', 'fine')
      )
    ) +
    note(364, 418, 'Span / b') +
    leader(448, 162, 99, -65, 'Cabin'),
};
