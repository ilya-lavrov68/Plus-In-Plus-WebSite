"use client";

import { useEffect } from "react";

/**
 * Прокрутка и матовое стекло.
 *
 * Проблема, которую видит владелец: шапка прокручивается поверх живого
 * dither-поля и «мигает». Причина техническая — `backdrop-filter` пересчитывает
 * размытие каждый кадр, а под ним перерисовывается WebGL-холст: композитор не
 * успевает, и вместо ровного стекла на кромках появляются вспышки.
 *
 * Решение: пока идёт прокрутка, размытие у стеклянных слоёв выключается, а тон
 * становится плотнее — стекло читается так же, но пересчитывать нечего. Через
 * 140 мс после остановки эффект возвращается. Слушатель пассивный и пишет
 * только один атрибут на <html>, поэтому сама прокрутка не тормозит.
 */
export function ScrollGlass() {
  useEffect(() => {
    const root = document.documentElement;
    let timer = 0;

    const onScroll = () => {
      if (root.dataset.scrolling !== "1") root.dataset.scrolling = "1";
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        delete root.dataset.scrolling;
      }, 140);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.clearTimeout(timer);
      delete root.dataset.scrolling;
    };
  }, []);

  return null;
}
