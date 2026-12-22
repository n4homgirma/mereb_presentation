"use client";

import { motion } from "framer-motion";
import {
  agenda,
  asks,
  challenges,
  documents,
  gateway,
  journeyPart1,
  journeyPart2,
  partners,
  pilot,
  reportFooter,
  standToday,
  teamReady,
  thankYou,
  whoWeAre,
  type TimelineEntry,
} from "@/content/report";
import { Icon, IconBadge } from "@/components/ui/Icon";
import { Logo } from "@/components/ui/Logo";
import { Eyebrow } from "@/components/ui/Text";
import { drawX, rise, stagger } from "@/lib/motion";
import { Frame } from "./Frame";
import { Steps } from "./Steps";

/**
 * The six-month status report, rebuilt in the deck's look. Every word comes
 * from content/report.ts; each slide carries the report's footer line.
 */

/* ── shared pieces ───────────────────────────────────────────────────── */

function ReportFooter({ text }: { text: string }) {
  return (
    <motion.p variants={rise} className="absolute bottom-[3.25rem] left-[10rem] text-[1.125rem] text-cloud/45">
      {text}
    </motion.p>
  );
}

/** Eyebrow + headline, the opening of every report slide. */
export function Head({ eyebrow, headline, size = "text-[4rem]" }: { eyebrow: string; headline: string; size?: string }) {
  return (
    <>
      <Eyebrow>{eyebrow}</Eyebrow>
      <motion.h2 variants={rise} className={`headline mt-[1.5rem] ${size} text-cloud`}>
        {headline}
      </motion.h2>
    </>
  );
}

/** A report-style slide: deck margins, and a footer line (the report's, unless given). */
export function ReportSlide({ children, footer = reportFooter }: { children: React.ReactNode; footer?: string | false }) {
  return (
    <>
      <Frame className="pt-[8.5rem]! pb-[6.5rem]!">
        <div className="scrim w-full">{children}</div>
      </Frame>
      {footer && <ReportFooter text={footer} />}
    </>
  );
}

export const card = "rounded-[1.25rem] border border-cloud/15 bg-deep/60";
export const strongCard = "rounded-[1.25rem] border border-aqua/30 bg-anchor/70";

function NumberDot({ n, tone }: { n: number; tone: "navy" | "aqua" }) {
  return (
    <span
      className={`tabular inline-flex size-[4.25rem] shrink-0 items-center justify-center rounded-full text-[1.75rem] font-bold ${
        tone === "aqua" ? "bg-aqua text-deep" : "border border-aqua/40 bg-anchor text-cloud"
      }`}
    >
      {n}
    </span>
  );
}

/* ── agenda ──────────────────────────────────────────────────────────── */

export function AgendaSlide() {
  const half = Math.ceil(agenda.items.length / 2);
  const cols = [agenda.items.slice(0, half), agenda.items.slice(half)];
  return (
    <ReportSlide>
      <Head eyebrow={agenda.eyebrow} headline={agenda.headline} size="text-[5rem]" />
      <div className="mt-[3.5rem] grid grid-cols-2 gap-x-[6rem]">
        {cols.map((items, c) => (
          <motion.ol key={c} variants={stagger(0.07, 0.1 + c * 0.25)} className="flex flex-col gap-[1.5rem]">
            {items.map((item, i) => (
              <motion.li key={item} variants={rise} className="flex items-center gap-[2rem]">
                <NumberDot n={c * half + i + 1} tone={c === 0 ? "navy" : "aqua"} />
                <span className="text-[2.125rem] leading-[1.2] font-medium text-cloud">{item}</span>
              </motion.li>
            ))}
          </motion.ol>
        ))}
      </div>
    </ReportSlide>
  );
}

/* ── where we stand today ────────────────────────────────────────────── */

export function StandTodaySlide() {
  return (
    <ReportSlide>
      <Head eyebrow={standToday.eyebrow} headline={standToday.headline} />
      <motion.ul variants={stagger(0.08, 0.15)} className="mt-[3.5rem] grid grid-cols-3 gap-[2rem]">
        {standToday.tiles.map((t) => (
          <motion.li key={t.title} variants={rise} className={`${t.strong ? strongCard : card} px-[2.5rem] py-[2.5rem]`}>
            <div className="flex items-center gap-[1.5rem]">
              <IconBadge name={t.icon} />
              <h3 className="text-[2.5rem] leading-[1.1] font-extrabold tracking-headline text-cloud">{t.title}</h3>
            </div>
            <p className="mt-[1.75rem] text-[1.625rem] leading-[1.45] text-cloud/80">{t.body}</p>
          </motion.li>
        ))}
      </motion.ul>
    </ReportSlide>
  );
}

/* ── what a payment gateway is ───────────────────────────────────────── */

export function GatewaySlide() {
  return (
    <ReportSlide>
      <Head eyebrow={gateway.eyebrow} headline={gateway.headline} />
      <motion.p variants={rise} className="mt-[1.75rem] max-w-[100rem] text-[1.625rem] leading-[1.45] text-cloud/75">
        {gateway.lead}
      </motion.p>
      <div className="mt-[3.5rem]">
        <Steps steps={gateway.steps} numbered />
      </div>
      <motion.p variants={rise} className="mt-[3.5rem] rounded-[1.25rem] bg-anchor/70 px-[3rem] py-[1.75rem] text-[1.625rem] leading-[1.45] text-cloud">
        <span className="font-bold text-aqua">{gateway.licence.label}</span> {gateway.licence.body}
      </motion.p>
    </ReportSlide>
  );
}

/* ── who Mereb Pay is ────────────────────────────────────────────────── */

export function WhoWeAreSlide() {
  return (
    <ReportSlide>
      <Head eyebrow={whoWeAre.eyebrow} headline={whoWeAre.headline} />
      <div className="mt-[2.25rem] grid grid-cols-[1fr_44rem] gap-[4rem]">
        <motion.dl variants={stagger(0.06, 0.1)} className="overflow-hidden rounded-[1.25rem] border border-cloud/15">
          {whoWeAre.facts.map((f, i) => (
            <motion.div
              key={f.label}
              variants={rise}
              className={`grid grid-cols-[13rem_1fr] items-center gap-[2rem] px-[2rem] py-[1rem] ${i % 2 === 0 ? "bg-anchor/45" : "bg-deep/55"}`}
            >
              <dt className="text-[1.5rem] font-bold text-aqua">{f.label}</dt>
              <dd className="text-[1.5rem] leading-[1.35] text-cloud">{f.value}</dd>
            </motion.div>
          ))}
        </motion.dl>
        <div>
          <motion.h3 variants={rise} className="text-[2rem] font-bold tracking-headline text-cloud">
            {whoWeAre.productsTitle}
          </motion.h3>
          <motion.ul variants={stagger(0.06, 0.2)} className="mt-[1.5rem] flex flex-col gap-[0.875rem]">
            {whoWeAre.products.map((p) => (
              <motion.li key={p.label} variants={rise} className="flex items-center gap-[1.25rem]">
                <span className="inline-flex size-[3.5rem] shrink-0 items-center justify-center rounded-full border border-aqua/35 bg-deep/70 text-aqua">
                  <Icon name={p.icon} className="size-[1.75rem]" />
                </span>
                <span className="text-[1.625rem] leading-[1.3] text-cloud/90">{p.label}</span>
              </motion.li>
            ))}
          </motion.ul>
        </div>
      </div>
      <motion.p variants={rise} className={`${card} mt-[2rem] px-[3rem] py-[1.25rem] text-[1.5rem] leading-[1.45] text-cloud`}>
        {whoWeAre.band}
      </motion.p>
    </ReportSlide>
  );
}

/* ── our journey (two timeline slides) ───────────────────────────────── */

function Timeline({ entries }: { entries: TimelineEntry[] }) {
  return (
    <div className="relative mt-[2.5rem]">
      {/* the thread through the dots */}
      <motion.div
        variants={{ initial: { scaleY: 0 }, enter: { scaleY: 1, transition: { duration: 1.1, ease: [0.22, 1, 0.36, 1] } }, exit: { opacity: 0 } }}
        className="absolute top-[1rem] bottom-[1rem] left-[15.75rem] w-[2px] origin-top bg-aqua/40"
      />
      <motion.ol variants={stagger(0.12, 0.2)} className="relative flex flex-col gap-[1.5rem]">
        {entries.map((e) => (
          <motion.li key={e.when + e.title} variants={rise} className="grid grid-cols-[13rem_5.5rem_1fr] items-start">
            <span className="pt-[0.25rem] text-right text-[1.625rem] font-bold text-aqua">{e.when}</span>
            <span className="flex justify-center pt-[0.55rem]">
              <span className="size-[1.375rem] rounded-full border-[3px] border-aqua bg-deep" />
            </span>
            <div>
              <h3 className="text-[2rem] leading-[1.2] font-bold tracking-headline text-cloud">{e.title}</h3>
              <p className="mt-[0.5rem] text-[1.5rem] leading-[1.45] text-cloud/75">{e.body}</p>
            </div>
          </motion.li>
        ))}
      </motion.ol>
    </div>
  );
}

export function JourneyPart1Slide() {
  return (
    <ReportSlide>
      <Head eyebrow={journeyPart1.eyebrow} headline={journeyPart1.headline} />
      <Timeline entries={journeyPart1.entries} />
    </ReportSlide>
  );
}

export function JourneyPart2Slide() {
  return (
    <ReportSlide>
      <Head eyebrow={journeyPart2.eyebrow} headline={journeyPart2.headline} />
      <Timeline entries={journeyPart2.entries} />
    </ReportSlide>
  );
}

/* ── documents ───────────────────────────────────────────────────────── */

export function DocumentsSlide() {
  return (
    <ReportSlide>
      <Head eyebrow={documents.eyebrow} headline={documents.headline} />
      <motion.ul variants={stagger(0.1, 0.15)} className="mt-[2.5rem] grid grid-cols-3 gap-[2rem]">
        {documents.counts.map((c) => (
          <motion.li
            key={c.title}
            variants={rise}
            className={`rounded-[1.25rem] px-[2.5rem] py-[1.75rem] ${c.accent ? "bg-aqua text-deep" : `${strongCard} text-cloud`}`}
          >
            <div className="flex items-center gap-[1.75rem]">
              <span className="tabular text-[5rem] leading-none font-extrabold tracking-headline">{c.n}</span>
              <h3 className="text-[2.125rem] leading-[1.15] font-bold tracking-headline">{c.title}</h3>
            </div>
            <p className={`mt-[1.25rem] text-[1.5rem] leading-[1.45] ${c.accent ? "text-deep/80" : "text-cloud/80"}`}>{c.body}</p>
          </motion.li>
        ))}
      </motion.ul>
      <div className="mt-[2.25rem] grid grid-cols-2 gap-[4rem]">
        {documents.lists.map((l, i) => (
          <div key={l.title}>
            <motion.h3 variants={rise} className="text-[2rem] font-bold tracking-headline text-cloud">
              {l.title}
            </motion.h3>
            <motion.ul variants={stagger(0.07, 0.3 + i * 0.2)} className="mt-[1rem] flex flex-col gap-[0.625rem]">
              {l.items.map((it) => (
                <motion.li key={it} variants={rise} className="flex items-start gap-[1.25rem] text-[1.625rem] leading-[1.4] text-cloud/85">
                  <span className="mt-[0.75rem] size-[0.5rem] shrink-0 rounded-full bg-aqua" />
                  {it}
                </motion.li>
              ))}
            </motion.ul>
          </div>
        ))}
      </div>
    </ReportSlide>
  );
}

/* ── technology and partners ─────────────────────────────────────────── */

export function PartnersSlide() {
  const grid = "grid grid-cols-[1fr_1.35fr_1fr] items-center gap-[2rem] px-[2.25rem]";
  return (
    <ReportSlide>
      <Head eyebrow={partners.eyebrow} headline={partners.headline} />
      <div className="mt-[2rem] overflow-hidden rounded-[1.25rem] border border-cloud/15">
        <motion.div variants={rise} className={`${grid} bg-anchor py-[0.875rem] text-[1.5rem] font-bold text-cloud`}>
          <span>{partners.columns.partner}</span>
          <span>{partners.columns.role}</span>
          <span>{partners.columns.status}</span>
        </motion.div>
        <motion.ul variants={stagger(0.05, 0.15)}>
          {partners.rows.map((r, i) => (
            <motion.li key={r.partner} variants={rise} className={`${grid} py-[0.7rem] text-[1.5rem] ${i % 2 === 0 ? "bg-deep/55" : "bg-anchor/30"}`}>
              <span className="font-bold text-cloud">{r.partner}</span>
              <span className="text-cloud/80">{r.role}</span>
              <span className={`flex items-center gap-[0.875rem] font-bold ${r.done ? "text-done" : "text-pending"}`}>
                <span className={`size-[0.75rem] shrink-0 rounded-full ${r.done ? "bg-done" : "bg-pending"}`} />
                {r.status}
              </span>
            </motion.li>
          ))}
        </motion.ul>
      </div>
      <motion.p variants={rise} className="mt-[1.25rem] flex gap-[2.5rem] text-[1.375rem] text-cloud/70">
        <span className="flex items-center gap-[0.75rem]">
          <span className="size-[0.75rem] rounded-full bg-done" />
          {partners.legend.done}
        </span>
        <span className="flex items-center gap-[0.75rem]">
          <span className="size-[0.75rem] rounded-full bg-pending" />
          {partners.legend.pending}
        </span>
      </motion.p>
    </ReportSlide>
  );
}

/* ── people, office and governance ───────────────────────────────────── */

export function TeamReadySlide() {
  return (
    <ReportSlide>
      <Head eyebrow={teamReady.eyebrow} headline={teamReady.headline} />
      <motion.ul variants={stagger(0.1, 0.15)} className="mt-[2.75rem] grid grid-cols-2 gap-[1.75rem]">
        {teamReady.cards.map((c) => (
          <motion.li key={c.title} variants={rise} className={`${card} px-[3rem] py-[2.25rem]`}>
            <div className="flex items-center gap-[1.75rem]">
              <IconBadge name={c.icon} />
              <h3 className="text-[2.5rem] leading-[1.15] font-bold tracking-headline text-cloud">{c.title}</h3>
            </div>
            <p className="mt-[1.5rem] text-[1.625rem] leading-[1.5] text-cloud/80">{c.body}</p>
          </motion.li>
        ))}
      </motion.ul>
    </ReportSlide>
  );
}

/* ── challenges ──────────────────────────────────────────────────────── */

export function ChallengesSlide() {
  const grid = "grid grid-cols-[1fr_4.5rem_1fr] items-stretch gap-[1.5rem]";
  return (
    <ReportSlide>
      <Head eyebrow={challenges.eyebrow} headline={challenges.headline} />
      <motion.p variants={rise} className="mt-[1.5rem] text-[1.625rem] leading-[1.45] text-cloud/75">
        {challenges.lead}
      </motion.p>
      <motion.div variants={rise} className={`${grid} mt-[1.75rem] text-[1.75rem] font-bold`}>
        <span className="text-cloud">{challenges.columns.challenge}</span>
        <span />
        <span className="text-aqua">{challenges.columns.solved}</span>
      </motion.div>
      <motion.ul variants={stagger(0.09, 0.2)} className="mt-[1rem] flex flex-col gap-[0.75rem]">
        {challenges.rows.map((r) => (
          <motion.li key={r.challenge} variants={rise} className={grid}>
            <span className={`${card} flex items-center px-[2rem] py-[0.75rem] text-[1.5rem] leading-[1.35] text-cloud/85`}>{r.challenge}</span>
            <span className="flex items-center justify-center text-aqua">
              <Icon name="chevronRight" className="size-[3rem] [stroke-width:2.2]" />
            </span>
            <span className={`${strongCard} flex items-center px-[2rem] py-[0.75rem] text-[1.5rem] leading-[1.35] text-cloud`}>{r.solved}</span>
          </motion.li>
        ))}
      </motion.ul>
    </ReportSlide>
  );
}

/* ── soft launch and the pilot ───────────────────────────────────────── */

export function PilotSlide() {
  return (
    <ReportSlide>
      <Head eyebrow={pilot.eyebrow} headline={pilot.headline} />
      <div className="relative mt-[3.5rem]">
        <motion.div variants={drawX} className="absolute top-[4.6rem] right-[7rem] left-[7rem] h-[2px] origin-left bg-aqua/40" />
        <motion.ol
          variants={stagger(0.11, 0.2)}
          className="relative grid gap-[1.5rem]"
          style={{ gridTemplateColumns: `repeat(${pilot.stages.length}, minmax(0, 1fr))` }}
        >
          {pilot.stages.map((s) => (
            <motion.li key={s.title} variants={rise} className="flex flex-col items-center text-center">
              <span className="text-[1.625rem] font-bold text-aqua">{s.when}</span>
              <span
                className={`mt-[1.25rem] size-[2.25rem] rounded-full ${s.strong ? "bg-aqua" : "border-[3px] border-aqua bg-anchor"}`}
              />
              <div className={`mt-[2rem] w-full flex-1 px-[1.5rem] py-[2.25rem] ${s.strong ? strongCard : card}`}>
                <h3 className="text-[2rem] leading-[1.15] font-bold tracking-headline text-cloud">{s.title}</h3>
                <p className="mt-[1rem] text-[1.5rem] leading-[1.4] text-cloud/80">{s.body}</p>
              </div>
            </motion.li>
          ))}
        </motion.ol>
      </div>
      <motion.p variants={rise} className="mt-[3rem] border-l-2 border-aqua pl-[2rem] text-[1.625rem] leading-[1.45] text-cloud/85">
        {pilot.note}
      </motion.p>
    </ReportSlide>
  );
}

/* ── what we ask ─────────────────────────────────────────────────────── */

export function AsksSlide() {
  return (
    <ReportSlide>
      <Head eyebrow={asks.eyebrow} headline={asks.headline} size="text-[5rem]" />
      <motion.ol variants={stagger(0.1, 0.15)} className="mt-[3.25rem] flex flex-col gap-[2rem]">
        {asks.items.map((a, i) => (
          <motion.li key={a.title} variants={rise} className="flex items-center gap-[2.25rem]">
            <NumberDot n={i + 1} tone="aqua" />
            <div>
              <h3 className="text-[2.125rem] leading-[1.2] font-bold tracking-headline text-cloud">{a.title}</h3>
              <p className="mt-[0.375rem] text-[1.625rem] leading-[1.4] text-cloud/75">{a.body}</p>
            </div>
          </motion.li>
        ))}
      </motion.ol>
    </ReportSlide>
  );
}

/* ── thank you ───────────────────────────────────────────────────────── */

export function ThankYouSlide() {
  return (
    <Frame center>
      <div className="scrim flex flex-col items-center">
        <motion.div variants={rise}>
          <Logo variant="vertical" shared className="text-[8rem]" />
        </motion.div>
        <motion.div variants={rise} className="mt-[3.5rem] h-px w-[6rem] bg-aqua/70" />
        <motion.h2 variants={rise} className="headline mt-[3.5rem] text-[8rem] text-cloud">
          {thankYou.headline}
        </motion.h2>
        <motion.p variants={rise} className="mt-[2rem] text-[2.5rem] font-medium text-aqua">
          {thankYou.tagline}
        </motion.p>
        <motion.p variants={rise} className="mt-[4rem] flex items-center gap-[1.5rem] text-[1.625rem] text-cloud/80">
          {thankYou.contact.map((c, i) => (
            <span key={c} className="flex items-center gap-[1.5rem]">
              {i > 0 && <span className="text-cloud/35">|</span>}
              {c}
            </span>
          ))}
        </motion.p>
      </div>
    </Frame>
  );
}
