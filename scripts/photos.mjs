/**
 * npm run photos
 * npm run photos -- "Folder name"   (only pictures inside that folder)
 * Turns every picture in originals/ into a web-ready src/photos/<name>.webp and
 * records its size in src/data/photos.json. Originals are never changed.
 * Location and camera details are removed from the web copies.
 */
import { readdir, readFile, stat, writeFile } from "node:fs/promises"
import { basename, dirname, extname, join } from "node:path"
import { fileURLToPath } from "node:url"
import sharp from "sharp"

const root = fileURLToPath(new URL("..", import.meta.url))
const sizesFile = join(root, "src/data/photos.json")
const readable = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif", ".tif", ".tiff"])
// These two are lined up with each other for the slider, so a plain photo can't replace them.
const locked = new Set(["bspd-render", "bspd-built"])

const sizes = JSON.parse(await readFile(sizesFile, "utf8"))
const only = process.argv[2]?.toLowerCase()
// CAD files can sit beside the pictures; they are not photos.
const ignored = new Set([".step", ".stp", ".stl"])
// Some of the team's renders show people's phone numbers, so this folder is never converted.
const kept = new Set(["renders for slide deck"])
const files = (await readdir(join(root, "originals"), { recursive: true, withFileTypes: true }))
  .filter((f) => f.isFile() && !f.name.startsWith(".") && !["Thumbs.db", "desktop.ini"].includes(f.name))
  .map((f) => join(f.parentPath, f.name))
  .filter((f) => !ignored.has(extname(f).toLowerCase()))
  .filter((f) => !dirname(f).toLowerCase().split(/[\\/]/).some((folder) => kept.has(folder)))
  .filter((f) => !only || dirname(f).slice(root.length).toLowerCase().split(/[\\/]/).includes(only))

const problems = []
const seen = new Map()
let made = 0

for (const file of files) {
  const ext = extname(file).toLowerCase()
  const short = file.slice(root.length)
  const id = basename(file, extname(file)).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
  if (!readable.has(ext)) {
    problems.push(`${short}: can't read ${ext || "this file"}. Save it as a JPG or PNG first.`)
    continue
  }
  if (!id) {
    problems.push(`${short}: give it a name with letters or numbers.`)
    continue
  }
  if (locked.has(id)) {
    problems.push(`${short}: "${id}" is lined up for the slider and needs doing by hand.`)
    continue
  }
  if (seen.has(id)) {
    problems.push(`${short}: has the same name as ${seen.get(id)}. Rename one of them.`)
    continue
  }
  seen.set(id, short)

  const out = join(root, "src/photos", `${id}.webp`)
  const [source, existing] = await Promise.all([stat(file), stat(out).catch(() => null)])
  // Copying a file keeps its old "modified" date, so also look at when it arrived here.
  const changed = Math.max(source.mtimeMs, source.birthtimeMs)
  if (existing && sizes[id] && existing.mtimeMs > changed) continue

  try {
    const info = await sharp(file)
      .rotate()
      .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 84 })
      .toFile(out)
    const replaced = id in sizes
    sizes[id] = [info.width, info.height]
    made++
    console.log(`${replaced ? "Replaced" : "Added"} "${id}" (${info.width} x ${info.height}) from ${short}`)
  } catch (error) {
    problems.push(`${short}: ${error.message}`)
  }
}

const sorted = Object.fromEntries(Object.entries(sizes).sort(([a], [b]) => a.localeCompare(b)))
await writeFile(sizesFile, JSON.stringify(sorted, null, 1) + "\n")
console.log(made ? `Done: ${made} photo(s) ready.` : "No new photos to prepare.")
if (problems.length) {
  console.error("\nSkipped:\n" + problems.map((p) => `- ${p}`).join("\n"))
  process.exitCode = 1
}
