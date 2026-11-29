/**
 * Статичный дизер-рисунок подвала.
 *
 * Приём из референса владельца (Ironclad): полоса «холмов» под подвалом,
 * но нарисованная фирменным растром, а не фотографией и не 3D-объектом.
 * Анимации нет — это иллюстрация, а не фон со свечением: SVG с точечными
 * паттернами, маска гасит верх, чтобы рисунок растворялся в подвале.
 *
 * Почему SVG, а не canvas: рисунок должен быть виден и в статичном снимке,
 * и без гидрации. Один элемент, ноль JS, ноль запросов.
 */
export function FooterDither({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      viewBox="0 0 1440 320"
      preserveAspectRatio="none"
      className={className}
    >
      <defs>
        {/* Плотный растр: клетка 4 px, точка 2 px — как у dither-фона. */}
        <pattern id="pip-footer-dots-dense" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="2" height="2" fill="currentColor" />
        </pattern>
        {/* Средний растр: та же клетка, точка меньше — второй план. */}
        <pattern id="pip-footer-dots-mid" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="1.5" height="1.5" fill="currentColor" />
        </pattern>
        {/* Разрежённый растр: дальний план, только намёк на фактуру. */}
        <pattern id="pip-footer-dots-soft" width="4" height="4" patternUnits="userSpaceOnUse">
          <rect width="1" height="1" fill="currentColor" />
        </pattern>
        <linearGradient id="pip-footer-fade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.22" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="0.55" stopColor="#fff" stopOpacity="0.92" />
          <stop offset="1" stopColor="#fff" stopOpacity="1" />
        </linearGradient>
        <mask id="pip-footer-mask">
          <rect width="1440" height="320" fill="url(#pip-footer-fade)" />
        </mask>
      </defs>

      <g mask="url(#pip-footer-mask)" color="var(--pip-ink-dark, #eeeeee)">
        {/* Дальний холм: задаёт глубину, почти растворяется. */}
        <path
          d="M0 214 C 170 158 300 150 430 180 C 560 210 640 214 760 184 C 900 148 1010 146 1130 178 C 1250 210 1340 214 1440 196 L 1440 320 L 0 320 Z"
          fill="url(#pip-footer-dots-soft)"
          opacity="0.55"
        />
        {/* Средний план: фактура читается, но не спорит с передним. */}
        <path
          d="M0 254 C 150 214 270 210 410 232 C 550 254 650 256 790 230 C 930 204 1040 208 1160 234 C 1270 256 1360 258 1440 244 L 1440 320 L 0 320 Z"
          fill="url(#pip-footer-dots-mid)"
          opacity="0.8"
        />
        {/* Передний план: дизер в полную силу, но всё ещё матовый. */}
        <path
          d="M0 292 C 190 268 320 270 470 286 C 620 302 720 298 860 280 C 1000 262 1120 272 1240 290 C 1330 302 1390 300 1440 294 L 1440 320 L 0 320 Z"
          fill="url(#pip-footer-dots-dense)"
          opacity="1"
        />
      </g>
    </svg>
  );
}
