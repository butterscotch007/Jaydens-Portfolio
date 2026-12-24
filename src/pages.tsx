import { useEffect, type CSSProperties } from "react"
import { Link, useParams } from "react-router"
import { BoardCompare } from "@/components/BoardCompare"
import { ControllerModel } from "@/components/ControllerModel"
import ElectricBorder from "@/components/ElectricBorder"
import { Lens } from "@/components/lens"
import { photoSize, Picture } from "@/components/Picture"
import { ReactionGame } from "@/components/ReactionGame"
import { about, linkedin, projects, smallBuilds, type Photo, type Project } from "@/data/projects"

function useTitle(title: string) {
  useEffect(() => {
    document.title = title
  }, [title])
}

const Ruler = () => (
  <div className="ruler" aria-hidden="true">
    {Array.from({ length: 60 }, (_, i) => <span key={i}>{i}</span>)}
  </div>
)

function Entry({ project, eager }: { project: Project; eager?: boolean }) {
  return (
    <article className={`entry entry-${project.slug}`}>
      <Link to={`/projects/${project.slug}`}>
        <Picture {...project.cover} eager={eager} />
        <div>
          <h3>{project.title}</h3>
          <p>{project.summary}</p>
        </div>
      </Link>
    </article>
  )
}

export function Home() {
  useTitle("Jayden Heng | Engineering projects")
  return (
    <>
      <section className="hero">
        <Ruler />
        <div className="wrap hero-grid">
          <div className="hero-text">
            <h1>I design circuits and build what they go into.</h1>
            <p>Third-year Electrical and Electronics Engineering student at NTU, specialising in Robotics and Advanced Automation.</p>
            <a className="button" href="#projects">See the projects</a>
          </div>
          <div className="hero-board">
            <BoardCompare eager />
            <p className="note">
              A brake safety board for NTU's electric race car, designed with Tan Zi Bo. Drag to compare the design with the real thing.
            </p>
          </div>
        </div>
      </section>

      <section id="projects" className="wrap projects">
        <h2>Projects</h2>
        <div className="entries">
          {projects.map((p) => <Entry key={p.slug} project={p} />)}
        </div>
        <h2 className="small-heading">Mini builds</h2>
        <ul className="small-builds">
          {smallBuilds.map((b) => (
            <li key={b.id}><Picture id={b.id} alt={b.alt} /><span>{b.caption}</span></li>
          ))}
        </ul>
      </section>

      <section id="about" className="paper about">
        <div className="wrap">
          <h2>About me</h2>
          <div className="prose">
            {about.map((t) => <p key={t}>{t}</p>)}
            <a className="button" href={linkedin}>Connect on LinkedIn</a>
          </div>
        </div>
      </section>
    </>
  )
}

/** Photos keep their shape: each row's columns are weighted by aspect ratio so heights line up. */
function PhotoRows({ photos, thirds }: { photos: Photo[]; thirds?: boolean }) {
  return (
    <div className={thirds ? "photo-rows photo-thirds" : "photo-rows"}>
      {photos.map((p) => {
        const [w, h] = photoSize(p.id)
        const image = <Picture id={p.id} alt={p.alt} />
        return (
          <figure key={p.id} className={p.wide ? "photo-wide" : undefined} style={{ "--ratio": w / h, "--max": `${w * 1.25}px` } as CSSProperties}>
            {p.id === "tsac-render" ? (
              <Lens zoomFactor={1.9} lensSize={190} ariaLabel="Board render, hover to magnify">{image}</Lens>
            ) : image}
            {p.caption && <figcaption>{p.caption}</figcaption>}
          </figure>
        )
      })}
    </div>
  )
}

export function ProjectPage() {
  const { slug } = useParams()
  const index = projects.findIndex((p) => p.slug === slug)
  const project = projects[index]
  useTitle(project ? `${project.title} | Jayden Heng` : "Page not found | Jayden Heng")
  if (!project) return <NotFound />
  const next = projects[(index + 1) % projects.length]

  return (
    <article key={project.slug}>
      <header className="project-head">
        <Ruler />
        <div className="wrap project-head-grid">
          <div>
            <h1>{project.title}</h1>
            <p className="lede">{project.summary}</p>
            {project.context && <p className="note">{project.context}</p>}
          </div>
          <Picture {...project.cover} eager />
        </div>
      </header>

      <div className="paper">
        {project.sections.map((s) => (
          <section key={s.heading} className="wrap project-section">
            <h2>{s.heading}</h2>
            {s.text && <div className="prose">{s.text.map((t) => <p key={t}>{t}</p>)}</div>}
            {s.feature === "boards" && <div className="mat-panel"><BoardCompare /></div>}
            {s.feature === "controller" && <ControllerModel />}
            {s.feature === "game" && <ReactionGame />}
            {s.feature === "arc" && (
              <figure className="mat-panel arc-panel">
                <ElectricBorder color="#a78bfa" borderRadius={4} speed={0.7}>
                  <Picture id="tesla-04" alt="A violet arc jumping from the metal top of the coil to a wire above it" />
                </ElectricBorder>
                <figcaption>An arc jumping from the coil to a wire above it</figcaption>
              </figure>
            )}
            {s.photos && <PhotoRows photos={s.photos} thirds={s.thirds} />}
          </section>
        ))}
      </div>

      <nav className="wrap next" aria-label="Next project">
        <Link to={`/projects/${next.slug}`}>
          <Picture id={next.cover.id} alt="" />
          <span>Next project<strong>{next.title}</strong></span>
        </Link>
        <Link to="/#projects">All projects</Link>
      </nav>
    </article>
  )
}

export function NotFound() {
  useTitle("Page not found | Jayden Heng")
  return (
    <section className="wrap missing">
      <h1>This page doesn't exist.</h1>
      <p>The link may be old or mistyped.</p>
      <Link className="button" to="/#projects">See all projects</Link>
    </section>
  )
}
