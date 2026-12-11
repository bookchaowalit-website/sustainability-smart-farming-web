import Link from "next/link";
import { EmptyState, Reader, ReaderFoot, ReaderTop } from "@/components/reader-shell";

const SOURCE = "https://github.com/bookchaowalit-website/sustainability-smart-farming-web";
const NOTE = "Illustrative crop notes for a design demo, not agronomic advice. No sensor or weather feed is connected.";

export default function NotFound() {
  return (
    <Reader>
      <ReaderTop name="Field / Book" tagline="Seasonal crop notes" links={[{ href: "/", label: "Crops" }]} />
      <main id="main" className="rs-main">
        <EmptyState title="Page not found" action={<Link className="rs-button" href="/">Back to the crops</Link>}>
          This page does not exist.
        </EmptyState>
      </main>
      <ReaderFoot source={SOURCE} note={NOTE} />
    </Reader>
  );
}
