import { preload } from "react-dom";
import "./fonts.css";

// The font files are in public/fonts, their CSS in fonts.css. The classes set the --font-* variables.
// Field journal type: Alegreya (a humanist serif) for headings, Alegreya Sans for reading. The variables sit on
// <html>: the Reader shell tokens live on :root and read them from there (see globals.css).
export const serif = {
  variable: "ff-fb-serif",
  preload: ["/fonts/alegreya-latin.34d902fd.woff2"],
};

export const sans = {
  variable: "ff-fb-sans",
  preload: [
    "/fonts/alegreya-sans-400-latin.624ea7e8.woff2",
    "/fonts/alegreya-sans-700-latin.1a2f3006.woff2",
    "/fonts/alegreya-sans-500-latin.dedb7e4d.woff2",
  ],
};

/** Asks for the main files before the CSS is read. Call it in the layout with the fonts the page uses. */
export function preloadFonts(...fonts: { readonly preload: readonly string[] }[]) {
  for (const href of fonts.flatMap((font) => font.preload)) {
    preload(href, { as: "font", type: "font/woff2", crossOrigin: "anonymous" });
  }
}
