"use client";

import Link from "next/link";
import { useSyncExternalStore, type ReactNode } from "react";
import { ReaderHead } from "@/components/reader-shell";
import { MONTHS, SEASONS, cropsInSeason, nextSeason, seasonOf, windowMonths, type Crop } from "@/lib/farming";

const noSubscription = () => () => {};

/**
 * The reader's month (0 = January) in the browser, or null while the page renders on the server. The page is
 * static, so a month read at build time would go stale; the server copy shows the plain calendar instead.
 */
export function useMonth(): number | null {
  return useSyncExternalStore(noSubscription, () => new Date().getMonth(), () => null);
}

function names(list: Crop[]): string {
  const all = list.map((crop) => crop.name);
  return all.length < 2 ? all.join("") : `${all.slice(0, -1).join(", ")} and ${all[all.length - 1]}`;
}

/** What the "This month" panel says: the crops in season now, or when the next window opens. */
export function seasonMessage(crops: Crop[], month: number | null): string {
  if (month === null) return "Each bar marks the months a crop can go in.";
  const now = cropsInSeason(crops, month);
  if (now.length > 0) return `In season now: ${names(now)}.`;
  const next = nextSeason(crops, month);
  return next
    ? `Nothing here is in season in ${MONTHS[month]}. ${names(next.crops)} opens in ${MONTHS[next.month]}; use the time to prepare beds.`
    : `Nothing here is in season in ${MONTHS[month]}.`;
}

/** The crop the hero button opens: the first one in season, else the first crop. */
export function planCrop(crops: Crop[], month: number | null): Crop | undefined {
  return (month === null ? undefined : cropsInSeason(crops, month)[0]) ?? crops[0];
}

type HeadProps = { eyebrow: ReactNode; title: ReactNode; lede: ReactNode };

/** The home hero: page head with the plan button on the left, the season calendar on the right (stacked on phones). */
export function SeasonHeroView({ crops, month, head }: { crops: Crop[]; month: number | null; head: HeadProps }) {
  const target = planCrop(crops, month);
  const now = month === null ? [] : cropsInSeason(crops, month);
  return (
    <div className="fb-hero">
      <ReaderHead {...head}>
        {target ? (
          <Link className="rs-button fb-cta" href={`/crops/${target.id}`}>
            See the {target.name} visit plan<span aria-hidden="true">→</span>
          </Link>
        ) : null}
      </ReaderHead>
      <section className="fb-season" aria-labelledby="fb-season-title">
        <h2 id="fb-season-title">{month === null ? "Planting windows" : `This month: ${MONTHS[month]}`}</h2>
        <p className="fb-season-now">{seasonMessage(crops, month)}</p>
        <div className="fb-cal-months" aria-hidden="true">
          {MONTHS.map((name, index) => <span key={name} data-season={seasonOf(index)} data-current={index === month || undefined}>{name[0]}</span>)}
        </div>
        <ul className="fb-cal" role="list">
          {crops.map((crop) => {
            const open = windowMonths(crop.window);
            const inSeason = now.includes(crop);
            return (
              <li key={crop.id} data-now={inSeason || undefined}>
                <p className="fb-cal-label">
                  <span className="fb-cal-name">{crop.name}</span>
                  <span className="fb-cal-window">{crop.window}</span>
                  {inSeason ? <span className="fb-cal-badge">In season</span> : null}
                </p>
                <div className="fb-cal-bar" aria-hidden="true">
                  {MONTHS.map((name, index) => (
                    <span key={name} data-season={seasonOf(index)} data-open={open.includes(index) || undefined} data-current={index === month || undefined} />
                  ))}
                </div>
              </li>
            );
          })}
        </ul>
        {/* The month letters above sit on the season bands; this key names them and their months, so colour is not the only cue. */}
        <ul className="fb-cal-seasons" aria-label="Season bands">
          {SEASONS.map((season) => <li key={season.id} data-season={season.id}>{`${season.label}: ${season.months}`}</li>)}
        </ul>
      </section>
    </div>
  );
}

/** The live hero: the server renders the plain calendar, the browser marks the reader's current month. */
export function SeasonHero({ crops, head }: { crops: Crop[]; head: HeadProps }) {
  return <SeasonHeroView crops={crops} month={useMonth()} head={head} />;
}
