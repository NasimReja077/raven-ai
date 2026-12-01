import { createElement } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { selectUser } from "../../auth/store/auth.slice";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { useSaveStats } from "../../saves/hooks/useSaves";
import { useTags } from "../../tags/hooks/useTags";
import { useCollections } from "../../collections/hooks/useCollections";
import { fmtDate } from "../../../lib/utils";
import { getIcon } from "../../../components/common/IconMap";
import {
  RiArrowRightSLine,
  RiCalendarLine,
  RiFolderLine,
  RiPriceTag3Line,
  RiSaveLine,
  RiSettings3Line,
  RiStarLine,
} from "react-icons/ri";

function StatCard({ icon, label, value, detail }) {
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

function SectionHeading({ title, detail, action }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 className="font-semibold text-foreground">{title}</h2>
        {detail && <p className="mt-1 text-xs text-muted-foreground">{detail}</p>}
      </div>
      {action}
    </div>
  );
}

export default function ProfilePage() {
  const user = useSelector(selectUser);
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

  if (!user) return null;

  const topTypes = stats?.typeBreakdown?.slice(0, 4) || [];
  const hasLoadError = statsError || tagsError || collectionsError;
  const formatCount = (value, loading, failed) =>
    loading ? "…" : failed ? "—" : (value ?? 0);

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-10">
      <header>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
          Your Raven account
        </p>
        <h1 className="mt-2 text-3xl font-bold tracking-tight text-foreground">
          Profile
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your account details and a snapshot of your saved knowledge.
        </p>
      </header>

      <section className="overflow-hidden rounded-3xl border border-primary/15 bg-gradient-to-br from-primary/[0.09] via-card to-indigo-500/[0.05] p-5 shadow-sm sm:p-7">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
          <Avatar className="size-20 shrink-0 border-2 border-background shadow-lg">
            <AvatarImage src={user.avatar} key={user.avatar} />
            <AvatarFallback className="bg-primary/10 text-2xl font-bold text-primary">
              {user.username?.[0]?.toUpperCase()}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="max-w-full truncate text-xl font-bold text-foreground">
                {user.username}
              </h2>
              <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                Private account
              </span>
            </div>
            <p className="mt-1 truncate text-sm text-muted-foreground">
              {user.email}
            </p>
            <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <RiCalendarLine size={14} />
              Member since {fmtDate(user.createdAt)}
            </p>
          </div>

          <Button asChild variant="outline" className="w-full gap-2 rounded-xl sm:w-auto">
            <Link to="/settings">
              <RiSettings3Line size={15} />
              Edit profile
            </Link>
          </Button>
        </div>
      </section>

      {hasLoadError && (
        <p
          role="status"
          className="rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 text-sm text-muted-foreground"
        >
          Some profile activity could not be loaded. Try refreshing the page.
        </p>
      )}

      <section className="space-y-3">
        <SectionHeading
          title="Your activity"
          detail="A quick look at what you’ve built in Raven."
        />
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            icon={RiSaveLine}
            label="Saved items"
            value={formatCount(stats?.total, statsLoading, statsError)}
            detail="Ideas and resources in your vault"
          />
          <StatCard
            icon={RiStarLine}
            label="Favorites"
            value={formatCount(stats?.favorites, statsLoading, statsError)}
            detail="Items you’ve marked for quick access"
          />
          <StatCard
            icon={RiFolderLine}
            label="Collections"
            value={formatCount(collections.length, collectionsLoading, collectionsError)}
            detail="Groups for organizing your saves"
          />
          <StatCard
            icon={RiPriceTag3Line}
            label="Tags"
            value={formatCount(tags.length, tagsLoading, tagsError)}
            detail="Labels that connect related ideas"
          />
        </div>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="min-w-0 rounded-3xl border border-border bg-card/80 p-5 shadow-sm sm:p-6">
          <SectionHeading
            title="What you save"
            detail="Your most common save types."
          />
          {statsLoading ? (
            <div className="mt-5 space-y-4" aria-label="Loading save types">
              {[...Array(3)].map((_, index) => (
                <div key={index} className="h-4 animate-pulse rounded bg-muted" />
              ))}
            </div>
          ) : topTypes.length === 0 ? (
            <p className="mt-5 rounded-xl bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
              Save a few items to see your activity breakdown here.
            </p>
          ) : (
            <div className="mt-5 space-y-4">
              {topTypes.map(({ _id: type, count }) => {
                const percent = stats?.total
                  ? Math.min(100, Math.round((count / stats.total) * 100))
                  : 0;
                return (
                  <div key={type || "other"} className="space-y-2">
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="truncate capitalize text-foreground">
                        {type || "Other"}
                      </span>
                      <span className="shrink-0 text-muted-foreground">
                        {count} · {percent}%
                      </span>
                    </div>
                    <div
                      role="progressbar"
                      aria-label={`${type || "Other"} saves`}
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
          )}
        </section>

        <section className="min-w-0 rounded-3xl border border-border bg-card/80 p-5 shadow-sm sm:p-6">
          <SectionHeading
            title="Collections"
            detail="Keep related saves together."
            action={
              <Button asChild variant="ghost" size="sm" className="h-8 gap-1 px-2 text-xs">
                <Link to="/collections">
                  View all
                  <RiArrowRightSLine size={15} />
                </Link>
              </Button>
            }
          />
          {collectionsLoading ? (
            <div className="mt-5 grid grid-cols-2 gap-2">
              {[...Array(4)].map((_, index) => (
                <div key={index} className="h-14 animate-pulse rounded-xl bg-muted" />
              ))}
            </div>
          ) : collections.length === 0 ? (
            <p className="mt-5 rounded-xl bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
              Your collections will appear here once you create one.
            </p>
          ) : (
            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {collections.slice(0, 6).map((collection) => (
                <Link
                  key={collection._id}
                  to={`/collections/${collection._id}`}
                  className="flex min-w-0 items-center gap-3 rounded-xl border border-border/70 bg-background/60 p-3 transition-colors hover:border-primary/30 hover:bg-accent/40"
                >
                  <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-lg text-primary">
                    {getIcon(collection.icon)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-foreground">
                    {collection.name}
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground">
                    {collection.itemCount ?? 0}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="rounded-3xl border border-border bg-card/80 p-5 shadow-sm sm:p-6">
        <SectionHeading
          title="Your tags"
          detail="Jump back into a topic from your vault."
        />
        {tagsLoading ? (
          <div className="mt-5 flex flex-wrap gap-2" aria-label="Loading tags">
            {[...Array(8)].map((_, index) => (
              <div key={index} className="h-7 w-16 animate-pulse rounded-full bg-muted" />
            ))}
          </div>
        ) : tags.length === 0 ? (
          <p className="mt-5 rounded-xl bg-muted/40 px-4 py-5 text-sm text-muted-foreground">
            Tags you add to saves will show up here.
          </p>
        ) : (
          <div className="mt-5 flex flex-wrap gap-2">
            {tags.slice(0, 24).map((tag) => (
              <Link
                key={tag._id}
                to={`/tags/${tag._id}`}
                className="inline-flex max-w-full items-center gap-1.5 truncate rounded-full border px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-75"
                style={{
                  color: tag.color,
                  borderColor: `${tag.color}40`,
                  background: `${tag.color}12`,
                }}
              >
                <span className="max-w-48 truncate">{tag.name}</span>
                {tag.saveCount > 0 && (
                  <span className="shrink-0 opacity-60">{tag.saveCount}</span>
                )}
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
