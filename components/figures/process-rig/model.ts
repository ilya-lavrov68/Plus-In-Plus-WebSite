/**
 * Модель поверочного станка.
 *
 * Станок ничего не измеряет в миллиметрах: он показывает этапы работы студии.
 * Поэтому все числа здесь — индексы шагов, а не выдуманные допуски. Каретка
 * встаёт на плитку этапа, стрелка индикатора показывает его сектор. Номеров на
 * экране нет: табло называет этап словом.
 */

export const BLOCKS = 4;
export const SECTOR = Math.PI / 2;

export const labelOf = (index: number) => String(index + 1).padStart(2, "0");

export const clampIndex = (index: number, count = BLOCKS) =>
  Math.min(Math.max(Math.round(index), 0), count - 1);

/** Угол стрелки: 0 — назад (−y), дальше по часовой стрелке, как у рисок. */
export const angleOf = (index: number) => index * SECTOR;

/** Сколько шагов реально показать: список и станок ограничены плитками. */
export const shownCount = (total: number) => Math.max(1, Math.min(total, BLOCKS));

export const readoutOf = (title: string) => title;
