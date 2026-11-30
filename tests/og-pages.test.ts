import { describe, expect, it } from "vitest";
import { crops } from "@/lib/farming";
import { SITE_URL } from "@/lib/site";
import { socialCard } from "@/lib/social-card";

// SITE_URL can come from NEXT_PUBLIC_SITE_URL, so expect what the helper gives for that origin
// (the image card on the https production default; og.test.ts pins the helper itself).
const CARD = socialCard(String(SITE_URL));
import { generateMetadata } from "../app/crops/[id]/page";

describe("crop pages share their own card", () => {
  it("keeps the card image on every crop page, whose openGraph replaces the root one", async () => {
    for (const crop of crops) {
      const meta = await generateMetadata({ params: Promise.resolve({ id: crop.id }) });
      expect(meta.openGraph).toMatchObject({ url: `/crops/${crop.id}`, title: `${crop.name} | Field / Book`, ...CARD.openGraph });
      expect(meta.twitter).toMatchObject(CARD.twitter);
      expect(meta.twitter).not.toHaveProperty("title");
    }
  });
});
