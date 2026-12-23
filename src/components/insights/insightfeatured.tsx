"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion, type Variants } from "framer-motion";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { CoverImage, useArticleReader } from "./articlereader";
import {
  ARTICLES_BY_DATE,
  CATEGORIES,
  formatShortDate,
  readingMinutes,
  type Article,
} from "./insights-data";

/* ------------------------------------------------------------------ */
/* Insights listing: one big featured story, a "Latest post" list,     */
/* then a paged corner of more stories. Every card opens the same      */
/* in-page reader, growing out of the card you clicked.                */
/* ------------------------------------------------------------------ */

const PAGE_SIZE = 3;
const EASE = [0.22, 1, 0.36, 1] as const;

function Meta({ article, className = "" }: { article: Article; className?: string }) {
  return (
    <span className={`block font-sans text-xs ${className}`}>
      {formatShortDate(article.date)}
      <span aria-hidden className="mx-2 opacity-40">
        ·
      </span>
      {readingMinutes(article)} min read
    </span>
  );
}

function Pill({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-bg-ivory/15 bg-brand-dark/55 px-3.5 py-1.5 font-sans text-xs font-semibold text-bg-ivory backdrop-blur-md ${className}`}
    >
      <span className="h-2 w-2 rounded-full bg-accent-champagne" />
      {children}
    </span>
  );
}

function RoundButton({
  onClick,
  disabled,
  label,
  children,
}: {
  onClick: () => void;
  disabled?: boolean;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-bg-ivory/25 text-bg-ivory transition-colors hover:bg-bg-ivory hover:text-brand-dark focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-champagne disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/* ------------------------------ hero card --------------------------- */
function HeroCard({ article }: { article: Article }) {
  const { open } = useArticleReader();
  return (
    <div
      data-article-card={article.slug}
      className="group relative isolate flex min-h-[460px] overflow-hidden rounded-[28px] bg-gradient-to-br from-brand-navy-light via-brand-navy-dark to-brand-dark min-[1000px]:h-full min-[1000px]:min-h-[560px]"
    >
      <div className="absolute inset-0 -z-10 transition-transform duration-[1400ms] ease-out group-hover:scale-105">
        <CoverImage
          src={article.image}
          alt={article.imageAlt}
          sizes="(max-width: 1000px) 100vw, 800px"
          priority
        />
      </div>
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-gradient-to-t from-brand-dark via-brand-dark/45 to-brand-dark/5"
      />

      <span
        aria-hidden
        className="absolute right-5 top-5 flex h-12 w-12 items-center justify-center rounded-full bg-bg-ivory text-brand-dark transition-colors duration-300 group-hover:bg-accent-champagne min-[1000px]:right-7 min-[1000px]:top-7"
      >
        <ArrowUpRight size={18} className="transition-transform duration-300 group-hover:rotate-12" />
      </span>

      <div className="mt-auto w-full p-6 min-[1000px]:p-9">
        <Pill>{article.category}</Pill>
        <h3 className="mt-4 max-w-2xl font-serif text-[clamp(1.9rem,3.4vw,3.1rem)] leading-[1.06] text-bg-ivory">
          {article.title}
        </h3>
        <p className="mt-3 line-clamp-2 max-w-xl font-sans text-sm leading-relaxed text-bg-ivory/75 sm:text-base">
          {article.excerpt}
        </p>
        <Meta article={article} className="mt-4 text-bg-ivory/70" />
      </div>

      <button
        type="button"
        aria-label={`Read article: ${article.title}`}
        onClick={(e) => open(article.slug, e.currentTarget)}
        className="absolute inset-0 z-10 rounded-[28px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent-champagne"
      />
    </div>
  );
}

/* ------------------------------ latest row -------------------------- */
function LatestRow({ article, index }: { article: Article; index: number }) {
  const { open } = useArticleReader();
  const reduce = useReducedMotion();
  return (
    <motion.li
      data-article-card={article.slug}
      initial={{ opacity: 0, x: reduce ? 0 : 18 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5, ease: EASE, delay: 0.15 + index * 0.08 }}
      className="group relative flex gap-4 rounded-2xl p-2 transition-colors hover:bg-bg-ivory/[0.05]"
    >
      <span className="relative h-[88px] w-[88px] shrink-0 overflow-hidden rounded-xl bg-gradient-to-br from-brand-navy-light to-brand-dark">
        <CoverImage
          src={article.image}
          alt=""
          sizes="88px"
          className="transition-transform duration-700 group-hover:scale-110"
        />
      </span>
      <span className="min-w-0 py-0.5">
        <span className="line-clamp-3 block font-serif text-lg leading-snug text-bg-ivory">
          {article.title}
        </span>
        <Meta article={article} className="mt-2 text-bg-ivory/55" />
      </span>
      <button
        type="button"
        aria-label={`Read article: ${article.title}`}
        onClick={(e) => open(article.slug, e.currentTarget)}
        className="absolute inset-0 rounded-2xl focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-champagne"
      />
    </motion.li>
  );
}

/* ------------------------------ corner card ------------------------- */
function CornerCard({ article }: { article: Article }) {
  const { open } = useArticleReader();
  return (
    <li
      data-article-card={article.slug}
      className="group relative flex flex-col rounded-[28px] border border-bg-ivory/10 bg-brand-navy-dark/60 p-3 transition-colors duration-300 hover:border-accent-champagne/40"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-[20px] bg-gradient-to-br from-brand-navy-light via-brand-navy-dark to-brand-dark">
        <CoverImage
          src={article.image}
          alt={article.imageAlt}
          sizes="(max-width: 1000px) 100vw, 380px"
          className="transition-transform duration-700 group-hover:scale-105"
        />
      </div>
      <div className="flex flex-1 flex-col p-3 pt-5">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-bg-ivory/[0.07] px-3 py-1.5 font-sans text-xs font-semibold text-bg-ivory/85">
          <span className="h-2 w-2 rounded-full bg-accent-champagne" />
          {article.category}
        </span>
        <h3 className="mt-4 font-serif text-2xl leading-[1.12] text-bg-ivory">{article.title}</h3>
        <p className="mt-2 line-clamp-3 font-sans text-sm leading-relaxed text-bg-ivory/60">
          {article.excerpt}
        </p>
        <Meta article={article} className="mt-auto pt-5 text-bg-ivory/50" />
      </div>
      <button
        type="button"
        aria-label={`Read article: ${article.title}`}
        onClick={(e) => open(article.slug, e.currentTarget)}
        className="absolute inset-0 rounded-[28px] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-accent-champagne"
      />
    </li>
  );
}

/* ------------------------------ section ----------------------------- */
export default function InsightsFeatured() {
  const reduce = useReducedMotion();
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("All");
  const [page, setPage] = useState(1);
  const [dir, setDir] = useState(1);

  const { hero, latest, grid } = useMemo(() => {
    const pool = category === "All" ? ARTICLES_BY_DATE : ARTICLES_BY_DATE.filter((a) => a.category === category);
    const h = pool.find((a) => a.hero) ?? pool[0];
    const rest = pool.filter((a) => a !== h);
    return { hero: h, latest: rest.slice(0, 4), grid: rest.slice(4) };
  }, [category]);

  const pages = Math.max(1, Math.ceil(grid.length / PAGE_SIZE));
  const pageItems = grid.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const go = (next: number) => {
    const n = Math.min(pages, Math.max(1, next));
    if (n === page) return;
    setDir(n > page ? 1 : -1);
    setPage(n);
  };

  const slide: Variants = {
    enter: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * 56 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: reduce ? 0 : d * -56 }),
  };

  return (
    <section
      id="featured"
      aria-labelledby="featured-heading"
      className="relative isolate overflow-hidden bg-brand-dark py-6 text-bg-ivory min-[1000px]:py-0"
    >

      <div className="mx-auto w-full max-w-[92%] min-[1000px]:max-w-[1200px]">
        {/* heading + filters */}
        <div className="flex flex-col gap-6 min-[1000px]:flex-row min-[1000px]:items-end min-[1000px]:justify-between">
          <h2
            id="featured-heading"
            className="font-serif text-[clamp(2.5rem,6vw,4.75rem)] leading-[1.02] tracking-tight"
          >
            The Winnipeg
            <span className="block italic">Perspective.</span>
          </h2>
          <p className="max-w-sm font-sans text-base leading-relaxed text-bg-ivory/70">
            Market reads, neighbourhood guides and honest advice. Open any story and it unfolds
            right here, so you never lose your place.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter stories by category"
          className="mt-10 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {CATEGORIES.map((c) => {
            const on = c === category;
            return (
              <button
                key={c}
                type="button"
                aria-pressed={on}
                onClick={() => {
                  setCategory(c);
                  setPage(1);
                  setDir(1);
                }}
                className={`shrink-0 rounded-full border px-4 py-2 font-sans text-sm font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-champagne ${
                  on
                    ? "border-accent-champagne bg-accent-champagne text-brand-dark"
                    : "border-bg-ivory/20 text-bg-ivory/80 hover:border-bg-ivory/50"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>

        {/* featured + latest */}
        <motion.div
          key={category}
          initial={{ opacity: 0, y: reduce ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: EASE }}
          className={`mt-10 grid gap-8 ${
            latest.length > 0 ? "min-[1000px]:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] min-[1000px]:gap-10" : ""
          }`}
        >
          {hero && <HeroCard article={hero} />}

          {latest.length > 0 && (
            <div>
              <h3 className="font-serif text-3xl">Latest post</h3>
              <ol className="mt-5 space-y-1.5">
                {latest.map((a, i) => (
                  <LatestRow key={a.slug} article={a} index={i} />
                ))}
              </ol>
            </div>
          )}
        </motion.div>

        {/* corner */}
        {grid.length > 0 && (
          <>
            <hr className="my-14 border-bg-ivory/10" />

            <div className="flex items-center justify-between gap-4">
              <div>
                <h3 className="font-serif text-3xl min-[1000px]:text-4xl">Charity’s Corner</h3>
                <p className="mt-1 font-sans text-sm text-bg-ivory/60">More stories, a few at a time.</p>
              </div>
              <div className="flex gap-2">
                <RoundButton label="Previous page" disabled={page === 1} onClick={() => go(page - 1)}>
                  <ArrowLeft size={18} aria-hidden />
                </RoundButton>
                <RoundButton label="Next page" disabled={page === pages} onClick={() => go(page + 1)}>
                  <ArrowRight size={18} aria-hidden />
                </RoundButton>
              </div>
            </div>

            <div className="mt-8 overflow-hidden">
              <AnimatePresence mode="wait" initial={false} custom={dir}>
                <motion.ul
                  key={`${category}-${page}`}
                  custom={dir}
                  variants={slide}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.45, ease: EASE }}
                  className="grid gap-5 min-[1000px]:grid-cols-3"
                >
                  {pageItems.map((a) => (
                    <CornerCard key={a.slug} article={a} />
                  ))}
                </motion.ul>
              </AnimatePresence>
            </div>

            {/* {pages > 1 && (
              <>
                <hr className="my-12 border-bg-ivory/10" />
                <nav aria-label="Pagination" className="flex items-center justify-between">
                  <RoundButton label="Previous page" disabled={page === 1} onClick={() => go(page - 1)}>
                    <ArrowLeft size={18} aria-hidden />
                  </RoundButton>
                  <ol className="flex items-center gap-1.5">
                    {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                      <li key={n}>
                        <button
                          type="button"
                          onClick={() => go(n)}
                          aria-label={`Page ${n}`}
                          aria-current={n === page ? "page" : undefined}
                          className={`flex h-10 w-10 items-center justify-center rounded-full font-sans text-sm font-semibold tabular-nums transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-champagne ${
                            n === page
                              ? "bg-bg-ivory text-brand-dark"
                              : "text-bg-ivory/65 hover:bg-bg-ivory/10 hover:text-bg-ivory"
                          }`}
                        >
                          {n}
                        </button>
                      </li>
                    ))}
                  </ol>
                  <RoundButton label="Next page" disabled={page === pages} onClick={() => go(page + 1)}>
                    <ArrowRight size={18} aria-hidden />
                  </RoundButton>
                </nav>
              </>
            )} */}
            <p aria-live="polite" className="sr-only">
              Page {page} of {pages}
            </p>
          </>
        )}
      </div>
    </section>
  );
}