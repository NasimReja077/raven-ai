import { createElement, useMemo } from "react";
import {
  RiBookmarkLine,
  RiCalendarCheckLine,
  RiFolderLine,
  RiHeartLine,
  RiPriceTag3Line,
} from "react-icons/ri";
import { useSaveStats } from "../../saves/hooks/useSaves";
import { useTags } from "../../tags/hooks/useTags";
import { useCollections } from "../../collections/hooks/useCollections";

const numberFormat = new Intl.NumberFormat();

function MetricCard({ icon, label, value, detail }) {
  return (
    <article className="rounded-2xl border border-border bg-card/80 p-4 shadow-sm sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-muted-foreground">{label}</p>
          <p className="mt-2 text-2xl font-bold tracking-tight text-foreground">
            {value}
          </p>
        </div>
        <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
          {createElement(icon, { size: 18 })}
        </span>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">{detail}</p>
    </article>
  );
}

function Section({ title, detail, children, className = "" }) {
  return (
    <section
      className={`min-w-0 rounded-3xl border border-border bg-card/80 p-5 shadow-sm sm:p-6 ${className}`}
    >
      <div>
        <h2 className="font-semibold text-foreground">{title}</h2>
        {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
      </div>
      {children}
    </section>
  );
}

function BreakdownList({ items, total, emptyLabel }) {
  if (!items.length) {
    return (
      <p className="mt-5 rounded-xl bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
        {emptyLabel}
      </p>
    );
  }

  return (
    <div className="mt-5 space-y-4">
      {items.map(({ label, count }) => {
        const percent = total ? Math.min(100, Math.round((count / total) * 100)) : 0;
        return (
          <div key={label} className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="truncate capitalize text-foreground">{label}</span>
              <span className="shrink-0 text-muted-foreground">
                {numberFormat.format(count)} · {percent}%
              </span>
            </div>
            <div
              role="progressbar"
              aria-label={`${label} saves`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={percent}
              className="h-2 overflow-hidden rounded-full bg-muted"
            >
              <div
                className="h-full rounded-full bg-primary transition-[width]"
                style={{ width: `${percent}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

function makeActivityDays(activity = []) {
  const countsByDate = new Map(
    activity.map(({ _id, count }) => [
      `${_id.year}-${String(_id.month).padStart(2, "0")}-${String(_id.day).padStart(2, "0")}`,
      count,
    ]),
  );
  const today = new Date();
  const lastDay = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());

  return Array.from({ length: 14 }, (_, index) => {
    const date = new Date(lastDay - (13 - index) * 24 * 60 * 60 * 1000);
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
    return {
      key,
      count: countsByDate.get(key) || 0,
      weekday: new Intl.DateTimeFormat(undefined, { weekday: "short", timeZone: "UTC" }).format(date),
      day: date.getUTCDate(),
    };
  });
}

export default function AnalyticsPage() {
  const {
    data: stats,
    isLoading: statsLoading,
    isError: statsError,
  } = useSaveStats();
  const {
    data: tags = [],
    isLoading: tagsLoading,
    isError: tagsError,
  } = useTags();
  const {
    data: collections = [],
    isLoading: collectionsLoading,
    isError: collectionsError,
  } = useCollections();

  const activityDays = useMemo(
    () => makeActivityDays(stats?.recentActivity),
    [stats?.recentActivity],
  );
  const last30Days = useMemo(() => {
    const cutoff = new Date();
    cutoff.setUTCDate(cutoff.getUTCDate() - 29);
    cutoff.setUTCHours(0, 0, 0, 0);

    return (stats?.recentActivity || []).reduce((total, entry) => {
      const { year, month, day } = entry._id;
      const date = new Date(Date.UTC(year, month - 1, day));
      return date >= cutoff ? total + entry.count : total;
    }, 0);
  }, [stats?.recentActivity]);
  const activityTotal = activityDays.reduce((total, day) => total + day.count, 0);
  const activityPeak = Math.max(1, ...activityDays.map((day) => day.count));
  const activeDays = activityDays.filter((day) => day.count > 0).length;
  const topTypes = (stats?.typeBreakdown || [])
    .slice()
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map(({ _id, count }) => ({ label: _id || "Other", count }));
  const topPlatforms = (stats?.platformBreakdown || [])
    .slice()
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)
    .map(({ _id, count }) => ({ label: _id || "Other", count }));
  const topTags = tags
    .slice()
    .sort((a, b) => (b.saveCount || 0) - (a.saveCount || 0))
    .filter((tag) => tag.saveCount > 0)
    .slice(0, 8);
  const topCollections = collections
    .slice()
    .sort((a, b) => (b.itemCount || 0) - (a.itemCount || 0))
    .slice(0, 5);
  const hasError = statsError || tagsError || collectionsError;
  const showValue = (value) => (statsLoading ? "…" : statsError ? "—" : numberFormat.format(value || 0));

  return (
    <div className="mx-auto max-w-6xl space-y-6 pb-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Your knowledge, at a glance
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          Analytics
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          See what you’ve been saving and how your knowledge library is growing.
        </p>
      </header>

      {hasError && (
        <p
          role="status"
          className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-muted-foreground"
        >
          Some analytics could not be loaded. Try refreshing the page.
        </p>
      )}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <MetricCard
          icon={RiBookmarkLine}
          label="Active saves"
          value={showValue(stats?.total)}
          detail="Items currently in your vault"
        />
        <MetricCard
          icon={RiCalendarCheckLine}
          label="Saved in the last 30 days"
          value={showValue(last30Days)}
          detail="Based on each item’s save date"
        />
        <MetricCard
          icon={RiHeartLine}
          label="Favorites"
          value={showValue(stats?.favorites)}
          detail="Items you’ve marked as favorites"
        />
        <MetricCard
          icon={RiFolderLine}
          label="Collections"
          value={collectionsLoading ? "…" : collectionsError ? "—" : numberFormat.format(collections.length)}
          detail="Groups organizing your saves"
        />
      </section>

      <Section
        title="Saving activity"
        detail={`Daily saves over the last 14 days · ${activeDays} active day${activeDays === 1 ? "" : "s"}`}
      >
        {statsLoading ? (
          <div className="mt-6 h-44 animate-pulse rounded-xl bg-muted/50" aria-label="Loading activity chart" />
        ) : statsError ? (
          <p className="mt-5 text-sm text-muted-foreground">Activity data is unavailable.</p>
        ) : activityTotal === 0 ? (
          <p className="mt-5 rounded-xl bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
            Save something to start building your activity history.
          </p>
        ) : (
          <div
            role="img"
            aria-label={`Saved ${activityTotal} items over the last 14 days`}
            className="mt-6 grid h-48 grid-cols-[repeat(14,minmax(0,1fr))] items-end gap-1.5 sm:gap-2"
          >
            {activityDays.map((day) => (
              <div key={day.key} className="flex h-full min-w-0 flex-col items-center justify-end gap-2">
                <span className="text-[9px] text-muted-foreground">
                  {day.count || ""}
                </span>
                <div className="flex h-32 w-full items-end rounded-t-md bg-muted/40">
                  <div
                    className="w-full rounded-t-md bg-primary/80 transition-[height]"
                    style={{
                      height: `${day.count ? Math.max(8, (day.count / activityPeak) * 100) : 0}%`,
                    }}
                    title={`${day.count} save${day.count === 1 ? "" : "s"}`}
                  />
                </div>
                <span className="text-center text-[9px] leading-tight text-muted-foreground">
                  {day.weekday}
                  <br />
                  {day.day}
                </span>
              </div>
            ))}
          </div>
        )}
      </Section>

      <div className="grid gap-5 lg:grid-cols-2">
        <Section title="Save types" detail="What kinds of things you keep.">
          {statsLoading ? (
            <div className="mt-5 space-y-4" aria-label="Loading save types">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="h-4 animate-pulse rounded bg-muted" />
              ))}
            </div>
          ) : statsError ? (
            <p className="mt-5 text-sm text-muted-foreground">Save type data is unavailable.</p>
          ) : (
            <BreakdownList
              items={topTypes}
              total={stats?.total}
              emptyLabel="Your save type breakdown will appear here."
            />
          )}
        </Section>

        <Section title="Top platforms" detail="Where your saved items come from.">
          {statsLoading ? (
            <div className="mt-5 space-y-4" aria-label="Loading platforms">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="h-4 animate-pulse rounded bg-muted" />
              ))}
            </div>
          ) : statsError ? (
            <p className="mt-5 text-sm text-muted-foreground">Platform data is unavailable.</p>
          ) : (
            <BreakdownList
              items={topPlatforms}
              total={stats?.total}
              emptyLabel="Platform data will appear after you save a few items."
            />
          )}
        </Section>

        <Section title="Most-used tags" detail="Topics that appear most often in your vault.">
          {tagsLoading ? (
            <div className="mt-5 flex flex-wrap gap-2" aria-label="Loading tags">
              {[...Array(6)].map((_, index) => (
                <div key={index} className="h-8 w-20 animate-pulse rounded-full bg-muted" />
              ))}
            </div>
          ) : tagsError ? (
            <p className="mt-5 text-sm text-muted-foreground">Tag data is unavailable.</p>
          ) : topTags.length === 0 ? (
            <p className="mt-5 rounded-xl bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
              Tags will appear here as you organize your saves.
            </p>
          ) : (
            <div className="mt-5 flex flex-wrap gap-2">
              {topTags.map((tag) => (
                <span
                  key={tag._id}
                  className="inline-flex max-w-full items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-medium"
                  style={{
                    color: tag.color,
                    borderColor: `${tag.color}40`,
                    background: `${tag.color}12`,
                  }}
                >
                  <span className="max-w-40 truncate">{tag.name}</span>
                  <span className="opacity-70">{numberFormat.format(tag.saveCount)}</span>
                </span>
              ))}
            </div>
          )}
        </Section>

        <Section title="Collections" detail="Your most populated groups.">
          {collectionsLoading ? (
            <div className="mt-5 space-y-3" aria-label="Loading collections">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-10 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : collectionsError ? (
            <p className="mt-5 text-sm text-muted-foreground">Collection data is unavailable.</p>
          ) : topCollections.length === 0 ? (
            <p className="mt-5 rounded-xl bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
              Create a collection to organize related saves.
            </p>
          ) : (
            <div className="mt-5 space-y-2">
              {topCollections.map((collection) => (
                <div
                  key={collection._id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border/70 bg-background/60 px-3 py-2.5"
                >
                  <span className="truncate text-sm font-medium text-foreground">
                    {collection.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {numberFormat.format(collection.itemCount || 0)} saves
                  </span>
                </div>
              ))}
            </div>
          )}
        </Section>
      </div>
    </div>
  );
}
