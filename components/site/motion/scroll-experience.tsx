"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

function useReducedMotionPreference() {
  const [reduced, setReduced] = useState<boolean | null>(null);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") {
      setReduced(false);
      return;
    }

    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener?.("change", update);
    return () => query.removeEventListener?.("change", update);
  }, []);

  return reduced;
}

/**
 * Гидрирован ли узел: React помечает DOM-узлы, которые ведёт, внутренним
 * ключом. Пока ключа нет, менять атрибуты нельзя — гидрация сравнила бы их
 * со своей разметкой и сообщила о рассинхроне.
 */
function isHydrated(element: HTMLElement) {
  return Object.keys(element).some(
    (key) => key.startsWith("__reactFiber$") || key.startsWith("__reactContainer$"),
  );
}

const hydrationRetries = new WeakMap<HTMLElement, number>();

function revealImmediately() {
  document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((element) => {
    element.dataset.reveal = "visible";
  });
}

/**
 * Site-wide progressive motion enhancement.
 *
 * Lenis smooths desktop wheel and anchor scrolling only; touch remains native.
 * Reveal markup is visible by default, so SSR, no-JS and reduced-motion users
 * never depend on JavaScript to read the page.
 */
export function ScrollExperience() {
  const pathname = usePathname();
  const reducedMotion = useReducedMotionPreference();

  useEffect(() => {
    if (reducedMotion !== false) return;
    if (
      typeof window.matchMedia !== "function" ||
      !window.matchMedia("(hover: hover) and (pointer: fine)").matches
    ) {
      return;
    }

    let cancelled = false;
    let instance: { destroy: () => void } | null = null;

    // Колесо мыши — единственный повод подключать библиотеку: до первого
    // действия пользователя (или до 2.5 с простоя) страница прокручивается
    // нативно, а чанк lenis не скачивается вовсе.
    const activate = async () => {
      if (cancelled || instance) return;
      const { default: Lenis } = await import("lenis");
      if (cancelled) return;
      instance = new Lenis({
        autoRaf: true,
        autoToggle: true,
        anchors: true,
        smoothWheel: true,
        syncTouch: false,
        stopInertiaOnNavigate: true,
        duration: 1.05,
        wheelMultiplier: 0.9,
        easing: (time) => Math.min(1, 1.001 - Math.pow(2, -10 * time)),
        prevent: (node) =>
          Boolean(
            node.closest(
              '[data-lenis-prevent], [role="dialog"], [data-radix-popper-content-wrapper]',
            ),
          ),
      });
    };

    const events: (keyof WindowEventMap)[] = ["wheel", "keydown", "touchstart"];
    const onIntent = () => {
      void activate();
      detach();
    };
    const detach = () => {
      window.clearTimeout(idle);
      for (const event of events) window.removeEventListener(event, onIntent);
    };

    for (const event of events) {
      window.addEventListener(event, onIntent, { passive: true, once: true });
    }
    const idle = window.setTimeout(() => {
      void activate();
      detach();
    }, 2500);

    return () => {
      cancelled = true;
      detach();
      instance?.destroy();
    };
  }, [reducedMotion]);

  /*
   * Наблюдатель ставится обычным эффектом, а не layout-эффектом.
   *
   * Layout-эффект срабатывает внутри коммита гидрации — до того, как React
   * сверит разметку соседних блоков. Раньше скрипт успевал проставить
   * `data-reveal="visible"` и inline-переменную задержки на ещё не
   * гидрированные элементы, и React сообщал о рассинхроне атрибутов на
   * каждом заголовке секции. Пассивный эффект выполняется после коммита всего
   * дерева, поэтому DOM-правки уже не спорят с гидрацией.
   */
  useEffect(() => {
    if (reducedMotion === null) return;
    if (reducedMotion || typeof IntersectionObserver === "undefined") {
      revealImmediately();
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const element = entry.target as HTMLElement;
          element.dataset.reveal = "visible";
          observer.unobserve(element);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );

    const register = (element: HTMLElement) => {
      if (element.dataset.reveal === "visible") return;
      // Потоковые блоки (Suspense) появляются в DOM раньше гидрации: ждём её,
      // но не больше трёх кадров, иначе оставляем блок видимым по умолчанию.
      if (!isHydrated(element)) {
        const attempt = hydrationRetries.get(element) ?? 0;
        if (attempt >= 3) return;
        hydrationRetries.set(element, attempt + 1);
        window.setTimeout(() => {
          if (element.isConnected) register(element);
        }, 120);
        return;
      }
      if (element.dataset.reveal === "pending") {
        observer.observe(element);
        return;
      }

      const requestedDelay = Number(element.dataset.revealDelay ?? 0);
      const delay = Number.isFinite(requestedDelay)
        ? Math.min(300, Math.max(0, requestedDelay))
        : 0;
      element.style.setProperty("--reveal-delay", `${delay}ms`);

      const bounds = element.getBoundingClientRect();
      const initiallyVisible =
        bounds.bottom >= 0 && bounds.top <= window.innerHeight * 0.94;

      if (initiallyVisible) {
        element.dataset.reveal = "visible";
      } else {
        element.dataset.reveal = "pending";
        observer.observe(element);
      }
    };

    /*
     * Страховка от «пропущенных» блоков: при резком колесе, Page Down или
     * переходе по якорю IntersectionObserver может не успеть отметить элемент,
     * который уже проехал мимо вьюпорта, — и карточка осталась бы с opacity 0.
     * Поэтому на скролле добиваем всё, что уже вошло в кадр.
     */
    let frame = 0;
    const catchUp = () => {
      frame = 0;
      if (typeof window === "undefined") return;
      const viewport = window.innerHeight;
      document
        .querySelectorAll<HTMLElement>('[data-reveal="pending"]')
        .forEach((element) => {
          if (element.getBoundingClientRect().top < viewport) {
            element.dataset.reveal = "visible";
            observer.unobserve(element);
          }
        });
    };
    const scheduleCatchUp = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(catchUp);
    };
    window.addEventListener("scroll", scheduleCatchUp, { passive: true });
    window.addEventListener("resize", scheduleCatchUp);

    const scan = (root: ParentNode = document) => {
      if (root instanceof HTMLElement && root.hasAttribute("data-reveal")) {
        register(root);
      }
      root.querySelectorAll<HTMLElement>("[data-reveal]").forEach(register);
    };

    scan();

    const mutations =
      typeof MutationObserver === "undefined"
        ? null
        : new MutationObserver((records) => {
            for (const record of records) {
              record.addedNodes.forEach((node) => {
                if (node instanceof HTMLElement) scan(node);
              });
            }
          });
    mutations?.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", scheduleCatchUp);
      window.removeEventListener("resize", scheduleCatchUp);
      observer.disconnect();
      mutations?.disconnect();
    };
  }, [pathname, reducedMotion]);

  return null;
}
