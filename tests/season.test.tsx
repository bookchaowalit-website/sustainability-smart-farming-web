// @vitest-environment happy-dom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SeasonHero, SeasonHeroView, planCrop, seasonMessage } from "@/components/season";
import { crops } from "@/lib/farming";

const head = { eyebrow: "Fieldbook", title: "Work with the season.", lede: "Lede" };
const summer = crops.filter((crop) => crop.id !== "basil");

describe("season message and plan button target", () => {
  it("names the crops in season, or says when the next window opens", () => {
    expect(seasonMessage(crops, 11)).toBe("In season now: Thai basil.");
    expect(seasonMessage(crops, 6)).toBe("In season now: Okra, Thai basil and Morning glory.");
    expect(seasonMessage(summer, 11)).toBe("Nothing here is in season in December. Okra opens in May; use the time to prepare beds.");
    expect(seasonMessage([], 2)).toBe("Nothing here is in season in March.");
    expect(seasonMessage(crops, null)).toContain("Each bar marks");
  });

  it("opens the first crop in season, else the first crop", () => {
    expect(planCrop(crops, 11)?.id).toBe("basil");
    expect(planCrop(summer, 11)?.id).toBe("okra");
    expect(planCrop(crops, null)?.id).toBe("okra");
    expect(planCrop([], 1)).toBeUndefined();
  });
});

describe("SeasonHeroView", () => {
  it("in December highlights Thai basil, marks the month and links the button to its plan", () => {
    const html = renderToStaticMarkup(<SeasonHeroView crops={crops} month={11} head={head} />);
    expect(html).toContain("<h1>Work with the season.</h1>");
    expect(html).toContain("This month: December");
    expect(html).toContain('href="/crops/basil"');
    expect(html).toContain("See the Thai basil visit plan");
    expect(html.match(/In season</g)).toHaveLength(1);
    expect(html.match(/data-current="true"/g)).toHaveLength(4); // month letter + one cell per crop
    expect(html.match(/data-open="true"/g)).toHaveLength(4 + 12 + 5);
  });

  it("server render (no month yet) shows the plain calendar and the first crop's plan", () => {
    const html = renderToStaticMarkup(<SeasonHero crops={crops} head={head} />);
    expect(html).toContain("Planting windows");
    expect(html).toContain('href="/crops/okra"');
    expect(html).not.toContain("data-current");
    expect(html).not.toContain("In season<");
  });

  it("bands the month letters by season and names the bands and their months in a key", () => {
    const html = renderToStaticMarkup(<SeasonHeroView crops={crops} month={11} head={head} />);
    expect(html.match(/data-season="rainy"/g)).toHaveLength(5 * (1 + crops.length) + 1);
    expect(html).toContain('aria-label="Season bands"');
    for (const text of ["Cool: November to February", "Hot: March to May", "Rainy: June to October"]) expect(html).toContain(`>${text}</li>`);
  });

  it("with no crops renders no button", () => {
    expect(renderToStaticMarkup(<SeasonHeroView crops={[]} month={0} head={head} />)).not.toContain("rs-button");
  });
});

describe("SeasonHero in the browser", () => {
  afterEach(() => { vi.useRealTimers(); document.body.innerHTML = ""; });

  it("reads the reader's current month after it mounts (fixed date: 11 December 2026)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 11, 11, 9));
    (globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
    const host = document.createElement("div");
    document.body.append(host);
    const root = createRoot(host);
    await act(async () => root.render(<SeasonHero crops={crops} head={head} />));
    expect(host.querySelector("#fb-season-title")?.textContent).toBe("This month: December");
    expect(host.querySelector("a.rs-button")?.getAttribute("href")).toBe("/crops/basil");
    await act(async () => root.unmount());
  });
});
