import { useEffect } from "react"
import { Link, Outlet, useLocation } from "react-router"
import { linkedin } from "@/data/projects"

export function Layout() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: "instant" })
  }, [pathname, hash])

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="site-header wrap">
        <Link to="/" className="site-name">Jayden Heng</Link>
        <nav aria-label="Main">
          <Link to="/#projects">Projects</Link>
          <Link to="/#about">About</Link>
          <a href={linkedin}>LinkedIn</a>
        </nav>
      </header>
      <main id="main"><Outlet /></main>
    </>
  )
}
