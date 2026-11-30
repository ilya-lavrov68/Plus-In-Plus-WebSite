"use client";

import { useEffect } from "react";

/**
 * Видимость полос прокрутки.
 *
 * Роллер в интерфейсе тонкий и почти прозрачный: он появляется, пока страница
 * или внутренняя колонка едет, и уходит, когда прокрутка встала. Состояние
 * держит атрибут `data-scrolling` на <html> — его читает `scrollbar.css` из
 * дизайн-системы.
 *
 * Слушаем на фазе перехвата: прокручивается не только окно, но и колонки
 * панели (`.admin-workspace`, список писем, шторка), а их `scroll` не всплывает.
 */
const IDLE_MS = 900;

export function Scrollbars() {
  useEffect(() => {
    const root = document.documentElement;
    let timer = 0;

    const onScroll = () => {
      root.dataset.scrolling = "true";
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        delete root.dataset.scrolling;
      }, IDLE_MS);
    };

    window.addEventListener("scroll", onScroll, { passive: true, capture: true });
    return () => {
      window.removeEventListener("scroll", onScroll, { capture: true });
      window.clearTimeout(timer);
    };
  }, []);

  return null;
}
