/**
 * Prepares the portrait master in src/assets/portrait.jpg from an original
 * photo. Standard photo edits only, no generative or retouching steps, so
 * the face is exactly as photographed:
 *
 * 1. Square head-and-shoulders crop.
 * 2. A light warm grade: red up 3%, blue down 4%.
 * 3. A slight contrast lift around mid-grey, which also lifts the light
 *    wall towards the site's off-white.
 *
 * The output carries no EXIF or other metadata. Astro's image pipeline
 * makes the AVIF/WebP sizes from it at build time.
 *
 * Usage: node scripts/prepare-portrait.ts <original.jpg> [left top size]
 */
import sharp from "sharp";

const [input, left = "300", top = "0", size = "940"] = process.argv.slice(2);
if (!input) {
  console.error("Usage: node scripts/prepare-portrait.ts <original.jpg>");
  process.exit(1);
}

const CONTRAST = 1.06;
const WARMTH = [1.03, 1, 0.96] as const;
const offset = -128 * (CONTRAST - 1);

await sharp(input)
  .rotate() // honour camera orientation, then drop the tag
  .extract({
    left: Number(left),
    top: Number(top),
    width: Number(size),
    height: Number(size),
  })
  .resize(900, 900)
  .linear(
    WARMTH.map((w) => w * CONTRAST),
    [offset, offset, offset],
  )
  .toColorspace("srgb")
  .jpeg({ quality: 90, mozjpeg: true })
  .toFile("src/assets/portrait.jpg");

console.log("Wrote src/assets/portrait.jpg");
