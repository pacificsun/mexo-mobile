export type Grouping = "week" | "month" | "year";

export type DatedPhoto = {
  createdAt: number;
};

export type PhotoGroup<T extends DatedPhoto> = {
  title: string;
  photos: T[];
};

type WeekInfo = {
  firstDay?: number;
};

type LocaleWithWeek = Intl.Locale & {
  weekInfo?: WeekInfo;
  getWeekInfo?: () => WeekInfo;
};

function weekStartsOn(): number {
  try {
    const locale = new Intl.Locale(
      Intl.DateTimeFormat().resolvedOptions().locale,
    ) as LocaleWithWeek;
    const info =
      typeof locale.getWeekInfo === "function"
        ? locale.getWeekInfo()
        : locale.weekInfo;
    if (info?.firstDay && info.firstDay >= 1 && info.firstDay <= 7) {
      return info.firstDay;
    }
  } catch {
    return 1;
  }
  return 1;
}

function startOfWeek(date: Date): Date {
  const firstDay = weekStartsOn();
  const target = firstDay === 7 ? 0 : firstDay;
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);
  start.setDate(start.getDate() - ((start.getDay() - target + 7) % 7));
  return start;
}

function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function groupKey(date: Date, grouping: Grouping): string {
  if (grouping === "year") return String(date.getFullYear());
  if (grouping === "month") {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
  }
  return dayKey(startOfWeek(date));
}

function groupTitle(date: Date, grouping: Grouping): string {
  if (grouping === "year") return String(date.getFullYear());
  if (grouping === "month") {
    return new Intl.DateTimeFormat(undefined, {
      month: "long",
      year: "numeric",
    }).format(date);
  }
  const start = startOfWeek(date);
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const sameYear = start.getFullYear() === end.getFullYear();
  const startText = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: sameYear ? undefined : "numeric",
  }).format(start);
  const endText = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(end);
  return `${startText} – ${endText}`;
}

export function groupPhotos<T extends DatedPhoto>(
  photos: T[],
  grouping: Grouping,
): PhotoGroup<T>[] {
  const sorted = [...photos].sort(
    (left, right) => right.createdAt - left.createdAt,
  );
  const groups: (PhotoGroup<T> & { key: string })[] = [];
  for (const photo of sorted) {
    const date = new Date(photo.createdAt);
    const key = groupKey(date, grouping);
    const current = groups[groups.length - 1];
    if (current?.key === key) {
      current.photos.push(photo);
    } else {
      groups.push({ key, title: groupTitle(date, grouping), photos: [photo] });
    }
  }
  return groups.map(({ title, photos: grouped }) => ({
    title,
    photos: grouped,
  }));
}
