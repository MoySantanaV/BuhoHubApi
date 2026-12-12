import { parseDate } from '../../shared/utils/dateTimeHelpers.js';
import { appointmentInstant, BUSINESS_TZ, businessDay, toDateKey, wallClockIn } from '../notifications/timezone.js';

export type SalePeriod = 'today' | 'week' | 'month';

const pad = (value: number): string => String(value).padStart(2, '0');

/** Día y hora de pared del negocio de una venta. `Sale.date` guarda el instante real en que se cobró. */
export const saleBusinessDate = (instant: Date, timeZone: string = BUSINESS_TZ): { date: string; time: string } => {
    const wall = wallClockIn(instant, timeZone);
    return {
        date: `${wall.year}-${pad(wall.month)}-${pad(wall.day)}`,
        time: `${pad(wall.hour)}:${pad(wall.minute)}`,
    };
};

export const addDaysToKey = (dayKey: string, days: number): string =>
    toDateKey(new Date(parseDate(dayKey).getTime() + days * 86_400_000));

/** Instante en que empieza el día `YYYY-MM-DD` en la zona del negocio. */
export const businessDayStart = (dayKey: string, timeZone: string = BUSINESS_TZ): Date =>
    appointmentInstant(parseDate(dayKey), '00:00', timeZone);

/** Días (YYYY-MM-DD, hora del negocio) que cubre un periodo que termina hoy. */
export const businessPeriodKeys = (
    period: SalePeriod,
    now: Date = new Date(),
    timeZone: string = BUSINESS_TZ
): { from: string; to: string } => {
    const today = businessDay(now, 0, timeZone);
    const to = toDateKey(today);

    if (period === 'week') {
        const dayOfWeek = today.getUTCDay();
        const diff = dayOfWeek === 0 ? -6 : 1 - dayOfWeek; // la semana empieza el lunes
        return { from: addDaysToKey(to, diff), to };
    }
    if (period === 'month') return { from: `${to.slice(0, 8)}01`, to };
    return { from: to, to };
};

/** Filtro de Mongo sobre `Sale.date` para un rango de días del negocio (extremos opcionales, `to` incluido). */
export const saleDateFilter = (
    from?: string,
    to?: string,
    timeZone: string = BUSINESS_TZ
): { $gte?: Date; $lt?: Date } => {
    const filter: { $gte?: Date; $lt?: Date } = {};
    if (from) filter.$gte = businessDayStart(from, timeZone);
    if (to) filter.$lt = businessDayStart(addDaysToKey(to, 1), timeZone);
    return filter;
};
