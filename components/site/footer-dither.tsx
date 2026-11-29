/**
 * Цветная дизер-волна подвала.
 *
 * Приём из подвала Ironclad: под колонками лежит крупная цветная волна,
 * которая «растворяется» в фоне страницы. Только у нас она не фотографией и
 * не гладким градиентом, а фирменным растром: цветной градиент прорезан
 * точками на клетке 4 px.
 *
 * Почему волна неровная: силуэт каждой полосы — сумма трёх синусов с
 * несоизмеримыми частотами. Это даёт живой, не повторяющийся рисунок без
 * случайных чисел и без пересчёта между сервером и клиентом: функции
 * детерминированные, поэтому разметка стабильна.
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
  // Шаг 24 px по ширине 1440: ломаная читается как кривая, но без сглаживания
  // сплайнами — меньше кода и стабильная разметка.
  let d = `M ${points[0][0]} ${points[0][1]}`;
  for (let index = 1; index < points.length; index += 1) {
    const [x, y] = points[index];
    d += ` L ${x} ${y}`;
  }
  return `${d} L ${WIDTH} ${HEIGHT} L 0 ${HEIGHT} Z`;
}

const LAYERS = [
  // Три полосы одной волны: дальняя выше и прозрачнее, передняя — ярче и
  // плотнее по растру. Фазы и размах разные, поэтому ленты не совпадают.
  { seed: 0.8, baseY: 150, amplitude: 62, pattern: "pip-wave-dots-soft", opacity: 0.55 },
  { seed: 2.4, baseY: 310, amplitude: 52, pattern: "pip-wave-dots-mid", opacity: 0.8 },
  { seed: 4.1, baseY: 448, amplitude: 38, pattern: "pip-wave-dots-dense", opacity: 1 },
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
        {/*
          Цвет как закат: дальний план — фиолетовый, средний — магента,
          передний — жёлтый акцент, уходящий в оранжевый. Три диапазона вместо
          одного общего градиента: полосы расходятся по цвету и волна читается
          объёмом, а не тремя одинаковыми лентами.
        */}
        <linearGradient id="pip-wave-color" x1="0" y1="0.15" x2="1" y2="1">
          <stop offset="0" stopColor="#ffc21f" />
          <stop offset="0.14" stopColor="#ffff01" />
          <stop offset="0.3" stopColor="#ffb020" />
          <stop offset="0.42" stopColor="#ff6a2b" />
          <stop offset="0.62" stopColor="#f01c95" />
          <stop offset="0.82" stopColor="#a12ce6" />
          <stop offset="1" stopColor="#5a1ec2" />
        </linearGradient>

        {/* Растр: клетка 4 px, три плотности — глубина без «сетки». */}
        <pattern id="pip-wave-dots-soft" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1.15" fill="#fff" />
        </pattern>
        <pattern id="pip-wave-dots-mid" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="1.6" fill="#fff" />
        </pattern>
        <pattern id="pip-wave-dots-dense" width="4" height="4" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r="2.05" fill="#fff" />
        </pattern>

        {/* Неровность: точки то гуще, то реже — как у настоящего растра. */}
        <radialGradient id="pip-wave-patch" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.4" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>

        <mask id="pip-wave-mask-soft">
          <rect width={WIDTH} height={HEIGHT} fill="url(#pip-wave-dots-soft)" />
          <ellipse cx="300" cy="380" rx="240" ry="150" fill="url(#pip-wave-patch)" />
          <ellipse cx="1120" cy="470" rx="280" ry="120" fill="url(#pip-wave-patch)" />
        </mask>
        <mask id="pip-wave-mask-mid">
          <rect width={WIDTH} height={HEIGHT} fill="url(#pip-wave-dots-mid)" />
          <ellipse cx="760" cy="420" rx="320" ry="110" fill="url(#pip-wave-patch)" />
          <ellipse cx="120" cy="500" rx="220" ry="95" fill="url(#pip-wave-patch)" />
        </mask>
        <mask id="pip-wave-mask-dense">
          <rect width={WIDTH} height={HEIGHT} fill="url(#pip-wave-dots-dense)" />
          <ellipse cx="520" cy="505" rx="260" ry="80" fill="url(#pip-wave-patch)" />
          <ellipse cx="1320" cy="500" rx="200" ry="75" fill="url(#pip-wave-patch)" />
        </mask>

        {/* Верх растворяется в подвале: волна появляется, а не обрывается. */}
        <linearGradient id="pip-wave-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.3" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.62" stopColor="#fff" stopOpacity="0.85" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="pip-wave-fade-mask">
          <rect width={WIDTH} height={HEIGHT} fill="url(#pip-wave-fade)" />
        </mask>
      </defs>

      <g mask="url(#pip-wave-fade-mask)">
        {LAYERS.map((layer) => (
          <g key={layer.pattern} mask={`url(#${layer.pattern.replace("dots", "mask")})`} opacity={layer.opacity}>
            <path
              d={wavePath(layer.seed, layer.baseY, layer.amplitude)}
              fill="url(#pip-wave-color)"
            />
          </g>
        ))}
      </g>
    </svg>
  );
}
