/**
 * Цветная дизер-волна подвала.
 *
 * Приём из подвала Ironclad: под колонками лежит крупная цветная волна,
 * которая растворяется в фоне страницы. У нас она не фотографией и не гладким
 * градиентом, а фирменным растром — цветной градиент прорезан точками.
 *
 * Важно: волна целиком в растре. Раньше верх полосы проявлялся плавной
 * прозрачностью, и на стыке получалось мягкое пятно без точек — владелец
 * справедливо назвал это не дизером. Теперь «растворение» делают сами точки:
 * чем выше ярус, тем крупнее клетка и мельче точка. Ни одного гладкого
 * перехода в рисунке нет.
 *
 * Почему силуэт неровный: каждая полоса — сумма трёх синусов с несоизмеримыми
 * частотами плюс медленное «гуляние» размаха. Функции детерминированные,
 * поэтому разметка на сервере и в браузере совпадает и не нуждается в
 * случайных числах.
 *
 * Анимации нет: это иллюстрация, а не фон со свечением.
 */

const WIDTH = 1440;
const HEIGHT = 520;

/** Сумма трёх синусов: крупный хребет, средняя рябь и мелкая деталь. */
function wavePath(seed: number, baseY: number, amplitude: number, step = 24): string {
  const points: Array<[number, number]> = [];
  for (let x = 0; x <= WIDTH; x += step) {
    // Размах гуляет вдоль полосы: где-то хребет высокий, где-то почти лёг.
    const sway = 0.68 + 0.5 * Math.sin(x * 0.0016 + seed * 3.1);
    const y =
      baseY +
      amplitude *
        sway *
        (0.6 * Math.sin(x * 0.0031 + seed) +
          0.28 * Math.sin(x * 0.0087 + seed * 2.7) +
          0.12 * Math.sin(x * 0.0193 + seed * 5.3));
    points.push([x, Number(y.toFixed(2))]);
  }
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let index = 1; index < points.length; index += 1) {
    const [x, y] = points[index];
    d += ` L ${x} ${y}`;
  }
  return `${d} L ${WIDTH} ${HEIGHT} L 0 ${HEIGHT} Z`;
}

/**
 * Четыре яруса волны. Клетка и точка задают плотность: дальний ярус — крупная
 * клетка и мелкая точка, передний — плотный растр. Так глубина читается
 * растром, а не прозрачностью.
 */
const LAYERS = [
  { seed: 0.8, baseY: 140, amplitude: 58, cell: 8, dot: 1.1, opacity: 0.55 },
  { seed: 2.4, baseY: 226, amplitude: 50, cell: 6, dot: 1.2, opacity: 0.7 },
  { seed: 3.3, baseY: 330, amplitude: 42, cell: 4, dot: 1, opacity: 0.9 },
  { seed: 4.1, baseY: 446, amplitude: 34, cell: 4, dot: 1.75, opacity: 1 },
] as const;

export function FooterDither({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMidYMax slice"
      className={className}
    >
      <defs>
        {/* Цвет волны: закат от жёлтого акцента к магенте и фиолетовому. */}
        <linearGradient id="pip-wave-color" x1="0.05" y1="0.1" x2="0.95" y2="1">
          <stop offset="0" stopColor="#ffc21f" />
          <stop offset="0.14" stopColor="#ffff01" />
          <stop offset="0.32" stopColor="#ffb020" />
          <stop offset="0.46" stopColor="#ff6a2b" />
          <stop offset="0.64" stopColor="#f01c95" />
          <stop offset="0.84" stopColor="#a12ce6" />
          <stop offset="1" stopColor="#5a1ec2" />
        </linearGradient>

        {LAYERS.map((layer, index) => (
          <pattern
            key={`dots-${index}`}
            id={`pip-wave-dots-${index}`}
            width={layer.cell}
            height={layer.cell}
            patternUnits="userSpaceOnUse"
          >
            <circle cx={layer.cell / 2} cy={layer.cell / 2} r={layer.dot} fill="#fff" />
          </pattern>
        ))}

        {/* Неровность: точки то гуще, то реже — как у настоящего растра. */}
        <radialGradient id="pip-wave-patch" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.45" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>

        {LAYERS.map((layer, index) => (
          <mask key={`mask-${index}`} id={`pip-wave-mask-${index}`}>
            <rect width={WIDTH} height={HEIGHT} fill={`url(#pip-wave-dots-${index})`} />
            <ellipse cx={260 + index * 320} cy={300 + index * 55} rx={230} ry={110} fill="url(#pip-wave-patch)" />
            <ellipse cx={1180 - index * 240} cy={420} rx={260} ry={95} fill="url(#pip-wave-patch)" />
          </mask>
        ))}
      </defs>

      {LAYERS.map((layer, index) => (
        <g key={`layer-${index}`} mask={`url(#pip-wave-mask-${index})`} opacity={layer.opacity}>
          <path
            d={wavePath(layer.seed, layer.baseY, layer.amplitude)}
            fill="url(#pip-wave-color)"
          />
        </g>
      ))}
    </svg>
  );
}
