import path from "node:path";
import { Font } from "@react-pdf/renderer";

// Noto Sans Arabic was tried first but its glyph-substitution table triggers a
// crash ("Cannot read properties of undefined (reading 'id')") in
// @react-pdf/textkit's bidi glyph-reordering step for specific Arabic letter
// sequences (e.g. "قال", "إلى", "تاريخ الإصدار") — a narrow upstream bug in
// this font/library combination. Cairo renders the same content without issue.
Font.register({
  family: "Cairo",
  fonts: [
    { src: path.join(process.cwd(), "public/fonts/Cairo-Regular.ttf") },
    {
      src: path.join(process.cwd(), "public/fonts/Cairo-Bold.ttf"),
      fontWeight: "bold",
    },
  ],
});

export const RTL_FONT_FAMILY = "Cairo";
export const LTR_FONT_FAMILY = "Helvetica";
