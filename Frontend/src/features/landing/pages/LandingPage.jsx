import { Link } from "react-router-dom";
import {
  RiArrowRightLine,
  RiArrowRightUpLine,
  RiBookmark3Line,
  RiChat3Line,
  RiFileTextLine,
  RiMoonLine,
  RiPlayCircleLine,
  RiSearchLine,
  RiSunLine,
} from "react-icons/ri";
import { HiOutlineSparkles } from "react-icons/hi2";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/hooks/useTheme";

const features = [
  {
    icon: <RiBookmark3Line />,
    title: "Keep it all together",
    description:
      "Save articles, videos, notes and PDFs into one personal library.",
  },
  {
    icon: <RiSearchLine />,
    title: "Find the idea, not just the link",
    description:
      "Search naturally across your saved knowledge, even when you forget the exact words.",
  },
  {
    icon: <RiChat3Line />,
    title: "Ask your vault",
    description:
      "Get concise answers grounded in your saves, with sources you can open.",
  },
];

const steps = [
  ["01", "Save", "Bring the useful things you find into Raven."],
  ["02", "Connect", "Let your notes and sources build a searchable library."],
  ["03", "Recall", "Ask a question and follow the answer back to its sources."],
];

export default function LandingPage() {
  const { dark, toggle } = useTheme();

  return (
    <div className="relative min-h-screen overflow-hidden bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div
          className="raven-ambient-a absolute -left-40 top-28 size-[28rem] rounded-full bg-emerald-500/10 blur-[110px] dark:bg-emerald-500/15"
        />
        <div
          className="raven-ambient-b absolute -right-36 top-[28rem] size-[30rem] rounded-full bg-teal-400/10 blur-[120px] dark:bg-teal-500/15"
        />
        <div className="absolute inset-0 bg-[radial-gradient(var(--border)_0.7px,transparent_0.7px)] bg-[size:24px_24px] opacity-[0.16] dark:opacity-[0.08]" />
      </div>

      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/75 backdrop-blur-xl">
        <nav
          aria-label="Main navigation"
          className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 lg:px-8"
        >
          <Link to="/landing" className="flex shrink-0 items-center gap-2.5">
            <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-lg font-black text-primary ring-1 ring-primary/20">
              R
            </span>
            <span className="text-base font-extrabold tracking-tight">
              Raven
              <span className="ml-1 text-primary">AI</span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-sm text-muted-foreground md:flex">
            <a className="transition-colors hover:text-foreground" href="#features">
              Features
            </a>
            <a className="transition-colors hover:text-foreground" href="#how-it-works">
              How it works
            </a>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={toggle}
              aria-label={`Switch to ${dark ? "light" : "dark"} mode`}
              title={`Switch to ${dark ? "light" : "dark"} mode`}
              className="grid size-9 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              {dark ? <RiSunLine size={17} /> : <RiMoonLine size={17} />}
            </button>
            <Link
              to="/login"
              className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              Sign in
            </Link>
            <Button asChild size="sm" className="rounded-xl px-4">
              <Link to="/signup">Get started</Link>
            </Button>
          </div>
        </nav>
      </header>

      <main className="relative z-10">
        <section className="mx-auto grid max-w-7xl items-center gap-14 px-5 pb-24 pt-16 sm:pt-20 lg:grid-cols-[1.02fr_0.98fr] lg:gap-10 lg:px-8 lg:pb-32 lg:pt-28">
          <div className="raven-rise">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
              <HiOutlineSparkles size={14} />
              A little more clarity for your curious mind
            </div>
            <h1 className="max-w-3xl text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl lg:text-7xl">
              Save what matters.
              <span className="mt-2 block bg-gradient-to-r from-violet-600 via-fuchsia-500 to-indigo-500 bg-clip-text text-transparent dark:from-violet-300 dark:via-fuchsia-300 dark:to-indigo-300">
                Find it when it counts.
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
              Raven brings your links, notes, videos and PDFs into one private,
              searchable space — then helps you make sense of what you saved.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg" className="h-12 rounded-2xl px-5 shadow-lg shadow-primary/20">
                <Link to="/signup">
                  Create your free vault
                  <RiArrowRightLine />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 rounded-2xl px-5">
                <a href="#how-it-works">
                  See how it works
                  <RiArrowRightUpLine />
                </a>
              </Button>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <span className="size-1.5 rounded-full bg-emerald-500" />
                Your own knowledge, kept yours
              </span>
              <span>Answers linked back to your sources</span>
            </div>
          </div>

          <div className="raven-rise-delayed relative mx-auto w-full max-w-[34rem]"
          >
            <div
              className="raven-float relative rounded-[2rem] border border-border/80 bg-card/75 p-3 shadow-[0_35px_110px_rgba(70,50,130,0.16)] backdrop-blur-2xl dark:shadow-[0_35px_110px_rgba(0,0,0,0.45)] sm:p-5"
            >
              <div className="flex items-center justify-between border-b border-border/70 px-2 pb-4">
                <div className="flex items-center gap-3">
                  <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
                    <RiBookmark3Line size={18} />
                  </span>
                  <div>
                    <p className="text-sm font-bold">Your Raven vault</p>
                    <p className="text-xs text-muted-foreground">A space for what you learn</p>
                  </div>
                </div>
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-300">
                  PRIVATE
                </span>
              </div>

              <div className="px-1 pt-5">
                <p className="mb-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                  Ask your vault
                </p>
                <div className="rounded-2xl border border-border bg-background/80 px-4 py-3.5 text-sm shadow-sm">
                  What did I save about transformer attention?
                </div>
              </div>

              <div className="mt-4 rounded-2xl border border-primary/15 bg-primary/[0.045] p-4 sm:p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-semibold text-primary">
                  <HiOutlineSparkles size={15} />
                  Example answer
                </div>
                <p className="text-sm leading-6 text-foreground/90">
                  Your saved notes describe attention as a way to let each token
                  weigh the relevance of other tokens in the sequence.{" "}
                  <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-xs font-semibold text-primary">
                    [Source 1]
                  </span>
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background/85 px-2.5 py-2 text-[11px] font-medium">
                    <RiFileTextLine className="text-primary" />
                    Attention notes
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background/85 px-2.5 py-2 text-[11px] font-medium">
                    <RiPlayCircleLine className="text-primary" />
                    ML lecture
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-2 px-1 text-[11px] text-muted-foreground">
                <span className="size-1.5 rounded-full bg-primary" />
                Answers stay grounded in your saved sources
              </div>
            </div>
            <div className="absolute -right-3 -top-4 -z-10 size-28 rounded-full bg-fuchsia-400/20 blur-3xl dark:bg-fuchsia-500/20" />
            <div className="absolute -bottom-6 -left-5 -z-10 size-36 rounded-full bg-indigo-400/20 blur-3xl dark:bg-indigo-500/20" />
          </div>
        </section>

        <section id="features" className="scroll-mt-24 border-y border-border/70 bg-card/35">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                Less hunting, more thinking
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Your saved things, working together.
              </h2>
              <p className="mt-4 leading-7 text-muted-foreground">
                A thoughtful home for the ideas you collect and the questions
                you come back to.
              </p>
            </div>
            <div className="mt-12 grid gap-4 md:grid-cols-3">
              {features.map((feature, index) => (
                <article
                  key={feature.title}
                  className="raven-rise rounded-3xl border border-border/80 bg-card/75 p-6 shadow-sm backdrop-blur-lg"
                  style={{ animationDelay: `${index * 80}ms` }}
                >
                  <span className="grid size-11 place-items-center rounded-2xl bg-primary/10 text-xl text-primary">
                    {feature.icon}
                  </span>
                  <h3 className="mt-5 text-lg font-bold">{feature.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="scroll-mt-24">
          <div className="mx-auto max-w-7xl px-5 py-20 lg:px-8 lg:py-24">
            <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                  A simple loop
                </p>
                <h2 className="mt-4 max-w-md text-3xl font-bold tracking-tight sm:text-4xl">
                  From “I should save this” to “I remember.”
                </h2>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                {steps.map(([number, title, description]) => (
                  <div
                    key={number}
                    className="rounded-2xl border border-border/80 bg-card/55 p-5"
                  >
                    <span className="font-mono text-xs font-bold text-primary">
                      {number}
                    </span>
                    <h3 className="mt-3 font-bold">{title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="px-5 pb-20 lg:px-8 lg:pb-28">
          <div className="relative mx-auto max-w-7xl overflow-hidden rounded-[2rem] border border-primary/20 bg-gradient-to-br from-primary/10 via-card/70 to-indigo-500/10 px-6 py-12 text-center shadow-xl sm:px-12 sm:py-16">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(139,92,246,0.16),transparent_65%)]" />
            <div className="relative">
              <HiOutlineSparkles className="mx-auto text-2xl text-primary" />
              <h2 className="mx-auto mt-4 max-w-2xl text-3xl font-bold tracking-tight sm:text-4xl">
                Make room for the next good idea.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-muted-foreground">
                Start building a library that remembers why you saved things.
              </p>
              <Button asChild size="lg" className="mt-7 h-12 rounded-2xl px-5">
                <Link to="/signup">
                  Start your vault
                  <RiArrowRightLine />
                </Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="relative z-10 border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between lg:px-8">
          <span>© {new Date().getFullYear()} Raven AI</span>
          <span>Save thoughtfully. Find what matters.</span>
        </div>
      </footer>
    </div>
  );
}
