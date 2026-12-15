import {
  HOLIDAY_DATES,
  ALWAYS_OPEN_POLI_IDS,
  RAMADAN_DEFAULT,
  RAMADAN_PERIODS,
} from "../config/scheduleOverride.js";

export const DAY_NAMES_ID = [
  "Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu",
];

export const SCHEDULE_TIME_ZONE = "Asia/Jakarta";
const MINUTES_PER_DAY = 1440;
const MINUTE_MS = 60_000;
const DAY_MS = MINUTES_PER_DAY * MINUTE_MS;
const WIB_OFFSET_MS = 7 * 60 * MINUTE_MS;
const LOOKAHEAD_DAYS = 14;

const NORMAL_DEFAULT = {
  Senin: "08:00-16:00",
  Selasa: "08:00-16:00",
  Rabu: "08:00-16:00",
  Kamis: "08:00-16:00",
  Jumat: "08:00-16:30",
  Sabtu: "Tutup",
  Minggu: "Tutup",
};

function wibDay(localMidnight) {
  const date = new Date(localMidnight);
  return { key: date.toISOString().slice(0, 10), weekday: date.getUTCDay() };
}

function defaultHours(key) {
  return RAMADAN_PERIODS.some(({ from, to }) => key >= from && key <= to)
    ? RAMADAN_DEFAULT
    : NORMAL_DEFAULT;
}

function parseTime(value) {
  const [hours, minutes] = value.split(":").map(Number);
  if (minutes > 59 || hours > 24 || (hours === 24 && minutes !== 0)) return NaN;
  return hours * 60 + minutes;
}

function normalizeRanges(value) {
  const parts = Array.isArray(value) ? value : String(value ?? "").split(",");
  return parts.flatMap((part) => {
    const match = String(part).trim().match(/^(\d{1,2}:\d{2})\s*[-–—]\s*(\d{1,2}:\d{2})$/);
    if (!match) return [];
    const from = parseTime(match[1]);
    const to = parseTime(match[2]);
    return from < MINUTES_PER_DAY && Number.isFinite(to) && from !== to
      ? [{ from, to }]
      : [];
  });
}

function normalizeSchedule(schedule = {}) {
  const { weekly, exceptions, breaks } = schedule;
  return {
    weekly: weekly ?? schedule,
    exceptions: exceptions ?? {},
    weeklyBreaks: breaks?.weekly ?? breaks ?? {},
    breakExceptions: breaks?.exceptions ?? {},
  };
}

function isWeekday({ weekday }) {
  return weekday >= 1 && weekday <= 5;
}

function holidayClosure(day, poliId) {
  return isWeekday(day) && !ALWAYS_OPEN_POLI_IDS.has(poliId) ? HOLIDAY_DATES[day.key] ?? null : null;
}

function dayHours(schedule, day, poliId) {
  const exception = schedule.exceptions[day.key];
  if (exception != null) return exception;
  if (isWeekday(day) && HOLIDAY_DATES[day.key]) {
    return ALWAYS_OPEN_POLI_IDS.has(poliId) ? "00:00-24:00" : "Tutup";
  }
  const name = DAY_NAMES_ID[day.weekday];
  return schedule.weekly[name] ?? defaultHours(day.key)[name];
}

function dayBreaks(schedule, day) {
  return schedule.breakExceptions[day.key] ?? schedule.weeklyBreaks[DAY_NAMES_ID[day.weekday]];
}

function mergeRanges(ranges) {
  const merged = [];
  for (const range of ranges.sort((a, b) => a.from - b.from)) {
    const previous = merged.at(-1);
    if (previous && range.from <= previous.to) {
      previous.to = Math.max(previous.to, range.to);
    } else {
      merged.push({ ...range });
    }
  }
  return merged;
}

function rangesInDay(hours, previousHours) {
  return mergeRanges([
    ...normalizeRanges(hours).map(({ from, to }) => ({
      from, to: to < from ? MINUTES_PER_DAY : to,
    })),
    ...normalizeRanges(previousHours)
      .filter(({ from, to }) => to < from && to > 0)
      .map(({ to }) => ({ from: 0, to })),
  ]);
}

function scheduledDay(schedule, day, previousDay, poliId) {
  const hasException = schedule.exceptions[day.key] != null;
  const holiday = hasException ? null : holidayClosure(day, poliId);
  const hours = rangesInDay(
    dayHours(schedule, day, poliId),
    hasException || holiday ? null : dayHours(schedule, previousDay, poliId),
  );
  const breaks = rangesInDay(
    dayBreaks(schedule, day),
    schedule.breakExceptions[day.key] == null ? dayBreaks(schedule, previousDay) : null,
  );

  const fullDay = hours[0]?.from === 0 && hours[0].to === MINUTES_PER_DAY;
  if (isWeekday(day) && !fullDay && !hasException && schedule.breakExceptions[day.key] == null) {
    breaks.push({ from: day.weekday === 5 ? 690 : 720, to: 780 });
  }

  const resting = mergeRanges(hours.flatMap((hour) => breaks.flatMap((pause) => {
    const from = Math.max(hour.from, pause.from);
    const to = Math.min(hour.to, pause.to);
    return from < to ? [{ from, to }] : [];
  })));

  const open = hours.flatMap((hour) => {
    const ranges = [];
    let from = hour.from;
    for (const pause of resting) {
      if (pause.to <= from || pause.from >= hour.to) continue;
      if (from < pause.from) ranges.push({ from, to: pause.from });
      from = pause.to;
    }
    if (from < hour.to) ranges.push({ from, to: hour.to });
    return ranges;
  });

  return { open, resting, holiday };
}

function getStatus(schedules, ref, poliId) {
  const localTime = ref.getTime() + WIB_OFFSET_MS;
  const midnight = Math.floor(localTime / DAY_MS) * DAY_MS;
  const now = Math.floor((localTime - midnight) / MINUTE_MS);

  function getDay(offset) {
    const date = midnight + offset * DAY_MS;
    const day = wibDay(date);
    const previous = wibDay(date - DAY_MS);
    const details = schedules.map((schedule) => scheduledDay(schedule, day, previous, poliId));
    return {
      ranges: mergeRanges(details.flatMap(({ open }) => open)),
      rest: details.some(({ resting }) => resting.some(({ from, to }) => now >= from && now < to)),
      holidayName: details.every(({ holiday }) => holiday) ? details[0].holiday : null,
    };
  }

  const today = getDay(0);
  const active = today.ranges.find(({ from, to }) => now >= from && now < to);
  const rest = !active && today.rest;
  let closesAt = active?.to ?? null;
  let opensAt = today.ranges.find(({ from }) => from > now)?.from ?? null;

  for (let offset = 1; offset <= LOOKAHEAD_DAYS; offset += 1) {
    if (active && closesAt !== offset * MINUTES_PER_DAY) break;
    if (!active && opensAt != null) break;

    const first = getDay(offset).ranges[0];
    if (active) {
      if (first?.from !== 0) break;
      closesAt = offset * MINUTES_PER_DAY + first.to;
      if (offset === LOOKAHEAD_DAYS && first.to === MINUTES_PER_DAY) closesAt = null;
    } else if (first) {
      opensAt = offset * MINUTES_PER_DAY + first.from;
    }
  }

  const changeAt = active ? closesAt : opensAt;
  const minutesUntilChange = changeAt == null ? null : changeAt - now;
  let soon = null;
  if (!rest && minutesUntilChange != null && minutesUntilChange <= 30) {
    soon = active ? "segera-tutup" : "segera-buka";
  }

  return {
    open: Boolean(active),
    rest,
    soon,
    minutesUntilChange,
    changeAt: changeAt == null ? null : new Date(midnight + changeAt * MINUTE_MS - WIB_OFFSET_MS),
    changeDayOffset: changeAt == null ? null : Math.floor(changeAt / MINUTES_PER_DAY),
    holiday: Boolean(today.holidayName),
    holidayName: today.holidayName,
  };
}

export function getOpenStatus(service, ref = new Date(), options = {}) {
  return getStatus([normalizeSchedule(service?.jadwal ?? {})], ref, options.poliId);
}

export function getOpenStatusForPoli(poli, ref = new Date()) {
  const schedules = (poli?.layanan ?? []).map((service) => service.jadwal ?? poli.jadwal ?? {});
  if (schedules.length === 0 || poli?.jadwal) schedules.push(poli?.jadwal ?? {});
  return getStatus(schedules.map(normalizeSchedule), ref, poli?.id);
}

const formatMinutes = (value) =>
  [Math.floor(value / 60), value % 60].map((part) => String(part).padStart(2, "0")).join(":");

function rangesText(ranges) {
  return ranges.map(({ from, to }) => `${formatMinutes(from)}-${formatMinutes(to)}`).join(", ");
}

export function getEffectiveJadwal(service, ref = new Date()) {
  const schedule = normalizeSchedule(service?.jadwal ?? {});
  const defaults = defaultHours(wibDay(ref.getTime() + WIB_OFFSET_MS).key);
  return Object.fromEntries(DAY_NAMES_ID.map((day) => {
    const hours = rangesText(normalizeRanges(schedule.weekly[day] ?? defaults[day]));
    const breaks = rangesText(normalizeRanges(schedule.weeklyBreaks[day]));
    return [day, hours ? `${hours}${breaks ? ` (Istirahat ${breaks})` : ""}` : "Tutup"];
  }));
}

export function schedulesForPoli(poli) {
  const list = [];
  if (poli?.jadwal) list.push({ label: "Poli", jadwal: poli.jadwal });

  (poli?.layanan || []).forEach((service) => {
    if (service.jadwal) list.push({ label: service.nama, jadwal: service.jadwal });
  });

  return list;
}

export function weeklyKey(schedule, ref = new Date()) {
  return JSON.stringify(getEffectiveJadwal({ jadwal: schedule }, ref));
}

export function todayText(scheduleLike, options = {}) {
  const ref = options.ref || new Date();
  const localTime = ref.getTime() + WIB_OFFSET_MS;
  const day = wibDay(localTime);
  const previous = wibDay(localTime - DAY_MS);
  const { open, holiday } = scheduledDay(normalizeSchedule(scheduleLike ?? {}), day, previous, options.poliId);
  if (holiday) return `Tutup (${holiday})`;
  return rangesText(open) || "Tutup";
}
