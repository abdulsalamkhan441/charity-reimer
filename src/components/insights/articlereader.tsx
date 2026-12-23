"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion, useScroll } from "framer-motion";
import { ArrowUpRight, X } from "lucide-react";
import {
  ARTICLES,
  dataViewCount,
  formatDate,
  readingMinutes,
  type Article,
  type Block,
} from "./insights-data";
import {
  AtAGlance,
  ChartView,
  GaugeView,
  StatsView,
  TimelineView,
  TrendsView,
} from "./articlesvisual";

/* ------------------------------------------------------------------ */
/* Public API                                                          */
/*                                                                     */
/*   <ArticleReaderProvider>…whole insights page…</ArticleReaderProvider>
/*   const { open } = useArticleReader();   open(slug, buttonElement)   */
/*                                                                     */
/* Reading never leaves the page. Opening adds a history entry         */
/* (#article-slug), so the browser Back button closes the reader and   */
/* a shared link with that hash opens the article directly.            */
/* ------------------------------------------------------------------ */
type ReaderApi = {
  open: (slug: string, trigger?: HTMLElement | null) => void;
  close: () => void;
};

const ReaderContext = createContext<ReaderApi | null>(null);

export function useArticleReader(): ReaderApi {
  const ctx = useContext(ReaderContext);
  if (!ctx) throw new Error("useArticleReader must be used inside <ArticleReaderProvider>");
  return ctx;
}

/* Image that quietly disappears if its URL fails, so the gradient
   behind it still looks intentional. */
export function CoverImage({
  src,
  alt,
  sizes,
  priority,
  className = "",
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      className={`object-cover ${className}`}
      onError={() => setFailed(true)}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Where the reader "opens from": the rectangle of the clicked card.   */
/* ------------------------------------------------------------------ */
type Origin = { top: number; left: number; width: number; height: number; radius: number };

function measureOrigin(slug: string): Origin {
  const el = document.querySelector<HTMLElement>(`[data-article-card="${CSS.escape(slug)}"]`);
  if (el) {
    const r = el.getBoundingClientRect();
    const onScreen = r.width > 0 && r.bottom > 0 && r.top < window.innerHeight;
    if (onScreen) {
      return { top: r.top, left: r.left, width: r.width, height: r.height, radius: 28 };
    }
  }
  // Fallback (deep link, or the card is scrolled away): open from the centre
  const w = window.innerWidth;
  const h = window.innerHeight;
  return { top: h * 0.42, left: w * 0.3, width: w * 0.4, height: h * 0.16, radius: 28 };
}

/* ------------------------------------------------------------------ */
/* Provider                                                            */
/* ------------------------------------------------------------------ */
export function ArticleReaderProvider({
  children,
  articles = ARTICLES,
}: {
  children: React.ReactNode;
  articles?: Article[];
}) {
  const bySlug = useMemo(() => new Map(articles.map((a) => [a.slug, a])), [articles]);

  const [slug, setSlug] = useState<string | null>(null);
  const [origin, setOrigin] = useState<Origin | null>(null);
  const [locked, setLocked] = useState(false);
  const [mounted, setMounted] = useState(false);

  const pushed = useRef(false); // did we add a history entry for the open reader?
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => setMounted(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  /* Shared link: /insights#article-slug opens that article */
  useEffect(() => {
    const hash = decodeURIComponent(window.location.hash.slice(1));
    if (hash && bySlug.has(hash)) {
      pushed.current = false;
      window.queueMicrotask(() => {
        setOrigin(measureOrigin(hash));
        setLocked(true);
        setSlug(hash);
      });
    }
  }, [bySlug]);

  const open = useCallback(
    (next: string, trigger?: HTMLElement | null) => {
      if (!bySlug.has(next)) return;
      if (lastFocus.current === null) {
        lastFocus.current = trigger ?? (document.activeElement as HTMLElement | null);
      }
      setOrigin(measureOrigin(next));
      setLocked(true);
      setSlug(next);
      const state = { insightsReader: next };
      if (pushed.current) {
        window.history.replaceState(state, "", `#${next}`); // switching articles
      } else {
        window.history.pushState(state, "", `#${next}`);
        pushed.current = true;
      }
    },
    [bySlug]
  );

  const close = useCallback(() => {
    if (!slug) return;
    if (pushed.current) {
      window.history.back(); // the popstate handler below does the closing
    } else {
      const rest = { ...((window.history.state ?? {}) as Record<string, unknown>) };
      delete rest.insightsReader;
      window.history.replaceState(rest, "", window.location.pathname + window.location.search);
      setSlug(null);
    }
  }, [slug]);

  /* Browser Back / Forward */
  useEffect(() => {
    const onPop = () => {
      const s = (window.history.state as { insightsReader?: string } | null)?.insightsReader;
      if (s && bySlug.has(s)) {
        pushed.current = true;
        setOrigin(measureOrigin(s));
        setLocked(true);
        setSlug(s);
      } else {
        pushed.current = false;
        setSlug(null);
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [bySlug]);

  /* Escape closes, from anywhere */
  useEffect(() => {
    if (!slug) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [slug, close]);

  /* Lock page scroll while open (and during the closing animation),
     compensating for the scrollbar so nothing jumps sideways. */
  useEffect(() => {
    if (!locked) return;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    const prevPadding = html.style.paddingRight;
    const scrollbar = window.innerWidth - html.clientWidth;
    html.style.overflow = "hidden";
    if (scrollbar > 0) html.style.paddingRight = `${scrollbar}px`;
    return () => {
      html.style.overflow = prevOverflow;
      html.style.paddingRight = prevPadding;
    };
  }, [locked]);

  const api = useMemo(() => ({ open, close }), [open, close]);
  const article = slug ? bySlug.get(slug) ?? null : null;

  return (
    <ReaderContext.Provider value={api}>
      {children}
      {mounted &&
        createPortal(
          <AnimatePresence
            onExitComplete={() => {
              setLocked(false);
              lastFocus.current?.focus({ preventScroll: true });
              lastFocus.current = null;
            }}
          >
            {article && origin && (
              <Reader
                key="reader"
                article={article}
                articles={articles}
                origin={origin}
                onClose={close}
                onSwitch={(next) => open(next)}
              />
            )}
          </AnimatePresence>,
          document.body
        )}
    </ReaderContext.Provider>
  );
}

/* ------------------------------------------------------------------ */
/* The reader itself                                                   */
/* ------------------------------------------------------------------ */
function Reader({
  article,
  articles,
  origin,
  onClose,
  onSwitch,
}: {
  article: Article;
  articles: Article[];
  origin: Origin;
  onClose: () => void;
  onSwitch: (slug: string) => void;
}) {
  const reduceMotion = useReducedMotion();
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { scrollYProgress } = useScroll({ container: panelRef });

  useEffect(() => {
    closeRef.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    panelRef.current?.scrollTo({ top: 0 });
  }, [article.slug]);

  /* The panel is always full-screen; a clip-path window grows from the
     card's rectangle to the whole screen (and shrinks back on close).
     Content never reflows or distorts mid-animation. */
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const fromCard = `inset(${origin.top}px ${vw - origin.left - origin.width}px ${
    vh - origin.top - origin.height
  }px ${origin.left}px round ${origin.radius}px)`;
  const fullScreen = "inset(0px 0px 0px 0px round 0px)";

  const trapTab = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key !== "Tab" || !panelRef.current) return;
    const focusable = panelRef.current.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  /* "Keep reading": same category first, then the rest */
  const others = [
    ...articles.filter((a) => a.slug !== article.slug && a.category === article.category),
    ...articles.filter((a) => a.slug !== article.slug && a.category !== article.category),
  ].slice(0, 2);
  const minutes = readingMinutes(article);
  const views = dataViewCount(article);

  return (
    <>
      <motion.div
        aria-hidden
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="fixed inset-0 z-[99] bg-brand-dark/70 backdrop-blur-sm"
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="reader-title"
        onKeyDown={trapTab}
        initial={reduceMotion ? { opacity: 0 } : { clipPath: fromCard }}
        animate={reduceMotion ? { opacity: 1 } : { clipPath: fullScreen }}
        exit={reduceMotion ? { opacity: 0 } : { clipPath: fromCard }}
        transition={{ duration: reduceMotion ? 0.2 : 0.75, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain bg-brand-navy bg-[radial-gradient(70%_45%_at_50%_0%,var(--color-brand-navy-light),transparent_72%)] text-bg-ivory"
      >
        {/* Top bar with reading progress */}
        <div className="sticky top-0 z-20 border-b border-bg-ivory/10 bg-brand-navy-dark/85 backdrop-blur-md">
          <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center justify-between px-5 min-[1000px]:px-8">
            <p className="font-sans text-sm font-semibold text-bg-ivory/70">
              Insights <span className="mx-1.5 text-bg-ivory/30">/</span> {article.category}
            </p>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="inline-flex items-center gap-2 rounded-full border border-bg-ivory/25 px-4 py-2 font-sans text-sm font-semibold text-bg-ivory transition-colors hover:bg-bg-ivory hover:text-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-champagne"
            >
              Close
              <X size={16} aria-hidden />
            </button>
          </div>
          <motion.div
            aria-hidden
            style={{ scaleX: scrollYProgress }}
            className="h-[3px] origin-left bg-accent-champagne"
          />
        </div>

        <motion.div
          key={article.slug}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeOut", delay: reduceMotion ? 0 : 0.3 }}
        >
          {/* Headline block */}
          <header className="mx-auto w-full max-w-[860px] px-5 pb-10 pt-12 min-[1000px]:px-8 min-[1000px]:pt-16">
            <span className="inline-flex items-center gap-2 rounded-full border border-bg-ivory/15 bg-bg-ivory/[0.07] px-3.5 py-1.5 font-sans text-xs font-semibold text-bg-ivory/85">
              <span className="h-2 w-2 rounded-full bg-accent-champagne" />
              {article.category}
            </span>
            <h1
              id="reader-title"
              className="mt-5 font-serif text-[clamp(2.25rem,5.4vw,4.25rem)] leading-[1.04] tracking-tight"
            >
              {article.title}
            </h1>
            <p className="mt-5 max-w-2xl font-sans text-lg leading-relaxed text-bg-ivory/70 sm:text-xl">
              {article.excerpt}
            </p>
            <div className="mt-8 flex items-center gap-3.5">
              {article.author.avatar && (
                <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-accent-champagne/30 ring-1 ring-bg-ivory/15">
                  <Image
                    src={article.author.avatar}
                    alt=""
                    fill
                    sizes="44px"
                    className="object-cover object-top"
                  />
                </span>
              )}
              <p className="font-sans text-sm leading-snug text-bg-ivory/65">
                <span className="font-semibold text-bg-ivory">{article.author.name}</span>
                <span className="mx-2 text-bg-ivory/30">·</span>
                {formatDate(article.date)}
                <span className="mx-2 text-bg-ivory/30">·</span>
                {minutes} min read
                {views > 0 && (
                  <>
                    <span className="mx-2 text-bg-ivory/30">·</span>
                    <span className="text-accent-champagne">
                      {views} data {views === 1 ? "view" : "views"}
                    </span>
                  </>
                )}
              </p>
            </div>
          </header>

          {/* Cover */}
          <div className="relative mx-auto aspect-[16/10] w-[calc(100%-2.5rem)] max-w-[1200px] overflow-hidden rounded-3xl bg-gradient-to-br from-brand-navy-light via-brand-navy-dark to-brand-dark ring-1 ring-bg-ivory/10 min-[1000px]:aspect-[21/9]">
            <CoverImage
              src={article.image}
              alt={article.imageAlt}
              sizes="(max-width: 1240px) 100vw, 1200px"
              priority
            />
            <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-brand-navy/50 to-transparent" />
          </div>

          {/* Body */}
          <article className="mx-auto w-full max-w-[680px] px-5 pb-8 pt-14 min-[1000px]:px-0 min-[1000px]:pt-16">
            {article.takeaways && article.takeaways.length > 0 && (
              <AtAGlance items={article.takeaways} dataViews={views} />
            )}

            <Blocks blocks={article.blocks} />

            <div className="mt-14 flex items-center gap-4 border-t border-bg-ivory/10 pt-8">
              {article.author.avatar && (
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-accent-champagne/30 ring-1 ring-bg-ivory/15">
                  <Image
                    src={article.author.avatar}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover object-top"
                  />
                </span>
              )}
              <div>
                <p className="font-serif text-xl leading-tight">Written by {article.author.name}</p>
                {article.author.role && (
                  <p className="mt-1 font-sans text-sm text-bg-ivory/60">{article.author.role}</p>
                )}
              </div>
            </div>
          </article>

          {/* Keep reading, without leaving */}
          {others.length > 0 && (
            <aside
              aria-label="More to read"
              className="mx-auto w-full max-w-[1000px] px-5 pb-24 pt-10 min-[1000px]:px-8"
            >
              <h2 className="font-serif text-3xl">Keep reading</h2>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {others.map((o) => (
                  <button
                    key={o.slug}
                    type="button"
                    onClick={() => onSwitch(o.slug)}
                    className="group flex items-center gap-4 rounded-2xl border border-bg-ivory/10 bg-bg-ivory/[0.04] p-3 text-left transition-colors hover:border-accent-champagne/50 hover:bg-bg-ivory/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-champagne"
                  >
                    <span className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-brand-navy-light to-brand-dark">
                      <CoverImage src={o.image} alt="" sizes="96px" />
                    </span>
                    <span className="min-w-0">
                      <span className="block font-sans text-xs font-semibold text-accent-champagne">
                        {o.category}
                      </span>
                      <span className="mt-1 block font-serif text-xl leading-snug">{o.title}</span>
                    </span>
                  </button>
                ))}
              </div>
            </aside>
          )}
        </motion.div>
      </motion.div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Article body                                                        */
/* ------------------------------------------------------------------ */
function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-6">
      {blocks.map((b, i) => {
        switch (b.type) {
          case "p":
            return (
              <p
                key={i}
                className={`font-sans text-[1.0625rem] leading-[1.9] text-bg-ivory/80 sm:text-lg ${
                  i === 0
                    ? "first-letter:float-left first-letter:mr-3 first-letter:mt-1 first-letter:font-serif first-letter:text-[4.25rem] first-letter:leading-[0.8] first-letter:text-accent-champagne"
                    : ""
                }`}
              >
                {b.text}
              </p>
            );
          case "h2":
            return (
              <h2 key={i} className="!mt-12 font-serif text-3xl leading-tight sm:text-[2rem]">
                {b.text}
              </h2>
            );
          case "quote":
            return (
              <blockquote
                key={i}
                className="!my-10 border-l-[3px] border-accent-champagne pl-6 font-serif text-2xl italic leading-snug sm:text-[1.75rem]"
              >
                {b.text}
              </blockquote>
            );
          case "list":
            return (
              <div key={i} className="rounded-2xl border border-bg-ivory/10 bg-bg-ivory/[0.05] p-6 sm:p-7">
                {b.title && (
                  <p className="mb-4 font-sans text-sm font-semibold text-bg-ivory">{b.title}</p>
                )}
                <ul className="space-y-3">
                  {b.items.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 font-sans text-base leading-relaxed text-bg-ivory/80"
                    >
                      <span
                        aria-hidden
                        className="mt-[0.7em] h-1.5 w-1.5 shrink-0 rounded-full bg-accent-champagne"
                      />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            );
          case "callout":
            return (
              <div
                key={i}
                className="!mt-12 rounded-3xl border border-accent-champagne/25 bg-brand-dark p-7 text-bg-ivory sm:p-9"
              >
                <p className="font-serif text-2xl leading-tight sm:text-3xl">{b.title}</p>
                <p className="mt-3 font-sans text-base leading-relaxed text-bg-ivory/75">
                  {b.text}
                </p>
                <Link
                  href="/contact"
                  className="mt-6 inline-flex items-center gap-2.5 rounded-full bg-accent-champagne px-6 py-3 font-sans text-sm font-semibold text-brand-dark transition-colors hover:bg-bg-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bg-ivory"
                >
                  Ask Charity
                  <ArrowUpRight size={16} aria-hidden />
                </Link>
              </div>
            );
          case "stats":
            return <StatsView key={i} block={b} />;
          case "chart":
            return <ChartView key={i} block={b} />;
          case "trends":
            return <TrendsView key={i} block={b} />;
          case "gauge":
            return <GaugeView key={i} block={b} />;
          case "timeline":
            return <TimelineView key={i} block={b} />;
        }
      })}
    </div>
  );
}