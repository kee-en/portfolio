import { useEffect, useMemo, useRef, useState } from "react";
import "./App.scss";

const email = "kiendolorfo@gmail.com";

const skillGroupRules = [
  {
    label: "Backend",
    matches: ["php", "python", "codeigniter", "django", "django rest", "nodejs"],
  },
  {
    label: "Cloud & delivery",
    matches: ["azure", "aws", "docker", "kubernetes", "terraform", "github actions", "jenkins", "ansible", "podman", "git", "github"],
  },
  {
    label: "Data & systems",
    matches: ["mariadb/mysql", "postgresql", "linux", "redis", "grafana", "apache", "nginx", "bash", "ssh"],
  },
  {
    label: "Interfaces",
    matches: ["javascript", "jquery", "html5", "css3", "reactjs", "angularjs"],
  },
];

const projectOutcomes = {
  "Worky Philippines": "Job applications with candidate scoring and matching",
  "Alphera ERP": "Hiring and marine employee management in one workspace",
  "Samsung Free": "Curated entertainment across news, podcasts, TV and games",
  "Samsung Cloud": "Service monitoring and infrastructure security automation",
};

const projectEvidence = {
  "Worky Philippines": "Product scope: backend workflows, candidate scoring, and job matching",
  "Alphera ERP": "Product scope: hiring workflows and marine workforce records",
  "Samsung Free": "Platform scope: AWS delivery, Kubernetes operations, and release automation",
  "Samsung Cloud": "Platform scope: service monitoring, Grafana visibility, and infrastructure security",
};

function buildSkillGroups(skills = []) {
  const normalizedSkills = skills.map(skill => skill.name);
  const groups = skillGroupRules.map(group => {
    const items = normalizedSkills.filter(name => group.matches.includes(name.toLowerCase()));
    return { label: group.label, items };
  }).filter(group => group.items.length);

  return groups;
}

function assetUrl(path) {
  return new URL(path.replace(/^\//, ""), document.baseURI).href;
}

function responsiveImageSources(imagePath) {
  if (!/\.jpg$/i.test(imagePath)) {
    return undefined;
  }
  const basePath = imagePath.replace(/\.jpg$/i, "");
  return [
      `${assetUrl(`${basePath}-800w.jpg`)} 800w`,
      `${assetUrl(`${basePath}-1200w.jpg`)} 1200w`,
      `${assetUrl(imagePath)} 1600w`,
  ].join(", ");
}

function Arrow({ diagonal = false }) {
  return <span aria-hidden="true">{diagonal ? "↗" : "→"}</span>;
}

function projectImageAlt(projectTitle, imagePath, imageIndex) {
  const fileName = imagePath.toLowerCase();
  const descriptions = {
    "workyhome": "home and job discovery",
    "workylist": "job listings",
    "workylogin": "sign-in",
    "workysignup": "registration",
    "alpheraform": "employee details",
    "alpherafront": "employee management dashboard",
    "samsungfreeapp": "Samsung Free content center",
    "samsungcloud": "cloud monitoring dashboard",
  };
  const key = Object.keys(descriptions).find(name => fileName.includes(name));
  return `${projectTitle} — ${key ? descriptions[key] : `interface view ${imageIndex + 1}`}`;
}

function App() {
  const [sharedData, setSharedData] = useState(null);
  const [resumeData, setResumeData] = useState(null);
  const [expandedProject, setExpandedProject] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loadError, setLoadError] = useState("");
  const menuButtonRef = useRef(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const closeMenu = event => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    window.addEventListener("keydown", closeMenu);
    return () => window.removeEventListener("keydown", closeMenu);
  }, [menuOpen]);

  useEffect(() => {
    const updateBackToTop = () => {
      setShowBackToTop(window.scrollY >= window.innerHeight);
    };

    updateBackToTop();
    window.addEventListener("scroll", updateBackToTop, { passive: true });
    return () => window.removeEventListener("scroll", updateBackToTop);
  }, []);

  useEffect(() => {
    setLoadError("");
    setIsLoading(true);
    const controller = new AbortController();
    const loadJson = async path => {
      const response = await fetch(assetUrl(path), { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`Unable to load ${path} (${response.status})`);
      }
      return response.json();
    };

    Promise.allSettled([
      loadJson("portfolio_shared_data.json"),
      loadJson("res_primaryLanguage.json"),
    ])
      .then(([sharedResult, resumeResult]) => {
        if (sharedResult.status === "fulfilled") {
          setSharedData(sharedResult.value);
          document.title = `${sharedResult.value.basic_info.name} — DevOps, Software & AI Engineer`;
        }

        if (resumeResult.status === "fulfilled") {
          setResumeData(resumeResult.value);
        }

        const errors = [sharedResult, resumeResult]
          .filter(result => result.status === "rejected")
          .map(result => result.reason.message);

        if (errors.length) {
          setLoadError(errors.join(" "));
        }
        setIsLoading(false);
      });
    return () => controller.abort();
  }, [loadAttempt]);

  const profile = sharedData?.basic_info ?? {};
  const resume = resumeData?.basic_info ?? {};
  const projects = resumeData?.projects ?? [];
  const experience = resumeData?.experience ?? [];
  const image = assetUrl(`images/${profile.image || "ProfilePic.jpg"}`);
  const siteName = profile.name || "Kien Dolorfo";
  const description = resume.description || "DevOps, Software and AI Engineer building reliable cloud systems and useful products.";
  const sameAs = profile.social?.map(item => item.url) ?? [];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: siteName,
    url: window.location.href,
    image,
    jobTitle: "DevOps, Software and AI Engineer",
    description,
    sameAs,
  };

  const currentRole = useMemo(
    () => experience.find(item => item.years?.toLowerCase().includes("present")),
    [experience]
  );
  const skillGroups = useMemo(
    () => buildSkillGroups(sharedData?.skills?.icons),
    [sharedData]
  );

  return (
    <>
      <title>{siteName} — DevOps, Software & AI Engineer</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={`${siteName} — DevOps, Software & AI Engineer`} />
      <meta property="og:description" content={description} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={window.location.href} />
      <meta property="og:image" content={image} />
      <link rel="canonical" href={window.location.href} />
      <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>

      <a className="skip-link" href="#main">Skip to content</a>

      <nav className="site-nav" aria-label="Primary navigation">
        <a className="wordmark" href="#top" onClick={() => setMenuOpen(false)}>
          KD<span>.</span>
        </a>
        <button
          className="menu-button"
          type="button"
          ref={menuButtonRef}
          aria-expanded={menuOpen}
          aria-controls="nav-links"
          onClick={() => setMenuOpen(value => !value)}
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
        <div id="nav-links" className={`nav-links ${menuOpen ? "is-open" : ""}`}>
          <a href="#work" onClick={() => setMenuOpen(false)}>Work</a>
          <a href="#stack" onClick={() => setMenuOpen(false)}>Stack</a>
          <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
          <a href="#experience" onClick={() => setMenuOpen(false)}>Experience</a>
          <a
            className="nav-contact"
            href={`mailto:${email}`}
            onClick={() => setMenuOpen(false)}
          >
            Start a conversation <Arrow diagonal />
          </a>
        </div>
      </nav>

      <main id="main" tabIndex={-1}>
        <section className="hero" id="top">
          <div className="hero-copy">
            <p className="status-line"><span /> Open to full-time and contract · Software, cloud, and DevOps</p>
            <h1>Kien<br />Dolorfo</h1>
            <p className="hero-role">DevOps, Software &amp; AI Engineer</p>
            <p className="hero-intro">
              I build and operate reliable software—from APIs and databases
              to cloud automation, observability, and delivery systems.
            </p>
            <div className="hero-actions">
              <a className="button button-dark" href="#work">Explore selected work <Arrow /></a>
              <a
                className="text-link"
                href={assetUrl("Kien-Dolorfo-Resume-Updated.pdf")}
                download
                aria-label="Download Kien Dolorfo resume"
              >
                Download resume <Arrow diagonal />
              </a>
              <a
                className="text-link"
                href={`mailto:${email}`}
                aria-label={`Email Kien Dolorfo at ${email}`}
              >
                Email me <Arrow diagonal />
              </a>
            </div>
          </div>

          <div className="hero-visual" aria-label="Profile and current status">
            <div className="portrait-frame">
              <img
                src={image}
                alt="Kien Dolorfo"
                width="646"
                height="800"
                decoding="async"
                fetchPriority="high"
              />
              <span className="portrait-mark">ENGINEERING<br />FOR THE LONG RUN</span>
            </div>
            <div className="deploy-log">
              <div className="deploy-log-head">
                <span>working-status.log</span>
                <span className="live-indicator">CURRENT</span>
              </div>
              <p><span>01</span> build reliable systems</p>
              <p><span>02</span> automate the repeatable</p>
              <p><span>03</span> observe what matters</p>
              <p className="deploy-success"><span>ROLE</span> {currentRole?.company || "Macquarie Cloud Services"} / current</p>
            </div>
          </div>
        </section>

        <div className="portfolio-data-state">
          {loadError ? (
            <div className="load-error" role="alert">
              <strong>Portfolio data could not be loaded.</strong>
              <span>{loadError}</span>
              <button type="button" onClick={() => setLoadAttempt(attempt => attempt + 1)}>
                Try loading again
              </button>
            </div>
          ) : null}
          {isLoading ? (
            <div className="load-status" role="status" aria-live="polite">
              Loading portfolio details…
            </div>
          ) : null}
        </div>

        <section className="about section-rule" id="about">
          <div className="section-heading">
            <span className="section-index">About / 001</span>
            <h2>Engineering that connects<br />code to operations.</h2>
          </div>
          <div className="about-grid">
            <div className="about-statement">
              <p>{description}</p>
            </div>
            <div className="about-notes">
              <div>
                <span>Now</span>
                <p>Azure automation and software engineering at Macquarie Cloud Services.</p>
              </div>
              <div>
                <span>Previously</span>
                <p>Cloud operations and DevOps at Samsung R&amp;D Philippines.</p>
              </div>
              <div>
                <span>Working style</span>
                <p>Pragmatic, observable, maintainable, and designed for the people on call after launch.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="work section-rule" id="work">
          <div className="section-heading section-heading-split">
            <div>
              <span className="section-index">Selected work / 002</span>
              <h2>From feature requests<br />to running infrastructure.</h2>
            </div>
            <p>Four projects spanning product development, cloud platforms, monitoring, and automation.</p>
          </div>

          <div className="project-list">
            {projects.map((project, index) => {
              const isExpanded = expandedProject === index;
              return (
                <article className={`project ${isExpanded ? "is-expanded" : ""}`} key={project.title}>
                  <h3 className="project-heading">
                    <button
                      className="project-summary"
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={`project-${index}`}
                      onClick={() => setExpandedProject(isExpanded ? null : index)}
                    >
                      <span className="project-number">{String(index + 1).padStart(2, "0")}</span>
                      <span className="project-heading-copy">
                        <span className="project-title">{project.title}</span>
                        <span className="project-outcome">
                          {projectOutcomes[project.title] || project.description}
                        </span>
                      </span>
                      <span className="project-year">{project.startDate}</span>
                      <span className="project-toggle" aria-hidden="true">{isExpanded ? "−" : "+"}</span>
                    </button>
                  </h3>
                  <div className="project-detail" id={`project-${index}`} hidden={!isExpanded}>
                    <div
                      className="project-media"
                      role="region"
                      aria-label={`${project.title} screenshots; use arrow keys to scroll`}
                      tabIndex={0}
                    >
                      {project.images?.map((imagePath, imageIndex) => (
                        <img
                          key={imagePath}
                          src={assetUrl(imagePath)}
                          srcSet={responsiveImageSources(imagePath)}
                          sizes="(max-width: 680px) 88vw, (max-width: 900px) 72vw, 720px"
                          alt={projectImageAlt(project.title, imagePath, imageIndex)}
                          loading="lazy"
                          width="1600"
                          height="900"
                          decoding="async"
                        />
                      ))}
                    </div>
                    <div className="project-copy">
                      <p>{project.description}</p>
                      <p className="project-evidence">
                        {projectEvidence[project.title] || "Product scope: product delivery and platform operations"}
                      </p>
                      <div className="project-tags">
                        {project.technologies?.map(technology => (
                          <span key={technology.name}>{technology.name}</span>
                        ))}
                      </div>
                      {project.url ? (
                        <a href={project.url} target="_blank" rel="noreferrer">
                          Visit project <Arrow diagonal />
                        </a>
                      ) : <span className="private-project">Private client platform</span>}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="stack section-rule" id="stack">
          <div className="section-heading section-heading-split">
            <div>
              <span className="section-index">Stack inventory / 003</span>
              <h2>Tools are choices.<br />Outcomes are the point.</h2>
            </div>
            <p>I work across the product and platform boundary, choosing technology to fit the operating environment.</p>
          </div>
          <div className="stack-table">
            {skillGroups.map(group => (
              <div className="stack-row" key={group.label}>
                <h3>{group.label}</h3>
                <div>{group.items.map(item => <span key={item}>{item}</span>)}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="experience section-rule" id="experience">
          <div className="section-heading">
            <span className="section-index">Experience / 004</span>
            <h2>A career built across<br />the software lifecycle.</h2>
          </div>
          <div className="experience-list">
            {[...experience].reverse().map((role, index) => (
              <article className="experience-row" key={`${role.company}-${role.years}`}>
                <div className="experience-time">
                  <span>{role.years}</span>
                  {index === 0 ? <span className="now-label">CURRENT</span> : null}
                </div>
                <div>
                  <h3>{role.title}</h3>
                  <p>{role.company}</p>
                </div>
                <div className="experience-tech">
                  {[...new Set([...(role.mainTech ?? []), ...(role.technologies ?? [])])].map(item => (
                    <span key={item}>{item}</span>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="contact">
          <p>Have a system to build, automate, or untangle?</p>
          <h2>Let’s ship something<br />that holds up.</h2>
          <a
            className="contact-link"
            href={`mailto:${email}`}
            aria-label={`Email Kien Dolorfo at ${email}`}
          >
            {email} <Arrow diagonal />
          </a>
          <a
            className="contact-link contact-social-link"
            href="https://www.linkedin.com/in/kien-dolorfo/"
            target="_blank"
            rel="noreferrer"
          >
            LinkedIn <Arrow diagonal />
          </a>
        </section>
      </main>

      {showBackToTop ? (
        <a className="back-to-top" href="#top" aria-label="Back to top">
          <span aria-hidden="true">↑</span>
        </a>
      ) : null}

      <footer className="site-footer">
        <span>© {new Date().getFullYear()} {siteName}</span>
        <div>
          {profile.social?.map(item => (
            <a key={item.name} href={item.url} target="_blank" rel="noreferrer">
              {item.name}
            </a>
          ))}
          <a href="#top">Back to top ↑</a>
        </div>
      </footer>
    </>
  );
}

export default App;
