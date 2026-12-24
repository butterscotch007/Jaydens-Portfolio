import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig, type Plugin } from "vite"
import { projects } from "./src/data/projects"

const escape = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;")

/** Gives every project its own HTML file, so links work on static hosts like GitHub Pages. */
function projectPages(): Plugin {
  let dist = ""
  return {
    name: "project-pages",
    apply: "build",
    configResolved(config) {
      dist = resolve(config.root, config.build.outDir) + "/"
    },
    closeBundle() {
      const html = readFileSync(dist + "index.html", "utf8")
      writeFileSync(dist + "404.html", html)
      for (const p of projects) {
        mkdirSync(`${dist}projects/${p.slug}`, { recursive: true })
        writeFileSync(
          `${dist}projects/${p.slug}/index.html`,
          html
            .replace(/<title>.*?<\/title>/, () => `<title>${escape(p.title)} | Jayden Heng</title>`)
            .replace(/(<meta name="description" content=")[^"]*/, (_, a) => a + escape(p.summary)),
        )
      }
    },
  }
}

export default defineConfig({
  // Set BASE_PATH=/repo-name/ when hosting under a sub-path.
  base: process.env.BASE_PATH ?? "/",
  plugins: [react(), tailwindcss(), projectPages()],
  resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
})
