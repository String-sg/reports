import Link from 'next/link'
import { ReportHeader } from '@/components/report-shell'
import { MeasurementDialog } from '@/components/measurement-dialog'
import { diagramsMetrics, shapesGamesCompleted } from '@/lib/data'
import {
  teachingAdoption, estimatedHoursSaved, estimatedMinutesSaved, timeSavingsContributions,
  currentProductSlugs, pastProductSlugs, overviewProject, overviewCredits, productMetric,
  pastReachDisplay, productReach, cumulativeReach, reviewedEvents, eventReachGroups,
  partnerOrganisations, formatReach,
} from '@/lib/reporting/overview'
import './overview.css'

const yearInReview = [
  { year: 2025, href: 'https://medium.com/string/it-happened-on-string-2025-09836fdef4b3' },
  { year: 2024, href: 'https://medium.com/string/it-happened-on-string-e7f0a5df81f3' },
]

function ProductRow({ slug }: { slug: string }) {
  const project = overviewProject(slug)
  let value = 'WIP', label = 'Metrics in progress', extra: string | undefined
  if (slug === 'primary-2-shapes-adventure') {
    value = shapesGamesCompleted ?? '—'
    label = 'completed games'; extra = shapesGamesCompleted ? 'Completed game records' : 'Metrics unavailable'
  } else if (slug === 'diagrams') {
    value = project.highlightStat.value
    label = 'exporter browsers'
    extra = diagramsMetrics.pngExports === null ? undefined : `${diagramsMetrics.pngExports.toLocaleString('en-SG')} PNG exports`
  } else if (slug === 'remarkscopilot' || slug === 'chergpt') {
    value = productMetric(slug, 'Total users') ?? '—'; label = 'users'
    if (slug === 'chergpt') extra = `${productMetric(slug, 'Forks')} forks`
  }
  return <Link className="product" href={`/${slug}`} aria-label={project.name}>
    <div className="row-name"><div><p className="name">{slug === 'primary-2-shapes-adventure' ? 'P2 Shapes' : project.name}</p><p className="sub">{project.tagline}</p>{overviewCredits[slug] && <p className="credit">{overviewCredits[slug]}</p>}</div></div>
    <div className="result"><strong>{value}</strong><p className="sub">{label} ↗</p>{extra && <p className="extra">{extra}</p>}</div>
  </Link>
}
function PastReach() {
  return <details className="category legacy-reach"><summary><span>Past products</span><strong>{pastReachDisplay} users</strong></summary><div className="group-body">
    {pastProductSlugs.map(slug => <div className="contribution" key={slug}><div className="contribution-label"><span>{overviewProject(slug).name}</span><strong>{productMetric(slug, 'Total users')}</strong></div></div>)}
  </div></details>
}
export default function ReportsIndexPage() {
  return <div className="report-overview">
    <ReportHeader theme="light" />
    <main className="wrap">
      <h1 className="sr-only">String Reports</h1>
      <div className="period-bar" aria-label="Reporting period"><span className="period">All time</span></div>
      <section className="outcomes" aria-label="All-time outcomes">
        <article className="outcome north-star" aria-labelledby="north-star-heading">
          <p className="eyebrow"><span className="star" aria-hidden="true">✳</span> North Star · Teaching &amp; learning</p>
          <h2 id="north-star-heading">Educators applying String products or concepts in teaching</h2>
          <div className="status"><p className="headline-value">{formatReach(teachingAdoption.value)}</p></div>
        </article>
        <article className="outcome savings" aria-labelledby="savings-heading">
          <p className="headline-value">{estimatedHoursSaved.toLocaleString('en-SG')}</p>
          <h2 id="savings-heading">Estimated educator hours saved across products</h2>
          <MeasurementDialog
            contributions={timeSavingsContributions}
            minutes={estimatedMinutesSaved}
            hours={estimatedHoursSaved}
          />
        </article>
      </section>
      <a className="year-in-review-jump" href="#year-in-review">Jump to year in review</a>
      <div className="content">
        <div className="report-sections">
          <section className="panel" aria-labelledby="products-heading">
            <div className="panel-head"><h2 id="products-heading">Products</h2><span>2026</span></div>
            {currentProductSlugs.map(slug => <ProductRow key={slug} slug={slug} />)}
            <details className="legacy-products"><summary><span>Past products</span><strong>{pastReachDisplay}<span>users</span></strong></summary>{pastProductSlugs.map(slug => <ProductRow key={slug} slug={slug} />)}</details>
          </section>
          <section className="panel" aria-labelledby="programs-heading"><div className="panel-head"><h2 id="programs-heading">Programs</h2><span>Community learning</span></div>
            <Link className="product" href="/events"><div><p className="name">Events</p><p className="sub">{reviewedEvents.events.length} community sessions</p></div><div className="result"><strong>{formatReach(reviewedEvents.participation, reviewedEvents.estimated)}</strong><p className="sub">participation ↗</p></div></Link>
          </section>
          <section className="panel" aria-labelledby="partners-heading"><div className="panel-head"><h2 id="partners-heading">Partnerships</h2></div><div className="product"><div><p className="name">Supporting organisations</p><p className="sub">Venue sponsorship and programme support</p></div><div className="result"><strong>{formatReach(partnerOrganisations.length)}</strong><p className="sub">organisations</p></div></div></section>
        </div>
        <aside className="panel breakdown" aria-labelledby="reach-heading">
          <p className="headline-value">{formatReach(cumulativeReach)}</p>
          <h2 id="reach-heading">Cumulative reach</h2>
          <p className="reach-note">People may appear in more than one group.</p>
          <details className="reach-group"><summary><span>Products</span><strong>{formatReach(productReach)}</strong></summary><div className="group-body"><PastReach /><div className="contribution"><div className="contribution-label"><span>Diagrams · historical</span><strong>{overviewProject('diagrams').teacherImpact}</strong></div></div></div></details>
          <details className="reach-group"><summary><span>Programs</span><strong>{formatReach(reviewedEvents.participation, reviewedEvents.estimated)}</strong></summary><div className="group-body">
            {eventReachGroups.map(group => <details className="category" key={group.name}><summary><span>{group.name}</span><strong>{formatReach(group.participation, group.estimated)}</strong></summary><ul className="event-links">{group.eventIds.map(id => {
              const event = reviewedEvents.events.find(event => event.id === id)!
              return <li key={id}><a href={event.url} target="_blank" rel="noopener noreferrer">{event.title}</a></li>
            })}</ul></details>)}
          </div></details>
          <details className="reach-group"><summary><span>Partnerships</span><strong>{formatReach(partnerOrganisations.length)}</strong></summary><div className="group-body"><p className="sub">Venue sponsorship and programme support</p><ul className="partner-list">{partnerOrganisations.map(name => <li key={name}>{name}</li>)}</ul></div></details>
        </aside>
      </div>
      <section className="panel year-in-review" aria-labelledby="year-in-review">
        <div className="panel-head">
          <h2 id="year-in-review" tabIndex={-1}>Year in review</h2>
          <p className="sub" id="year-in-review-link-note">Both articles open on Medium in a new tab.</p>
        </div>
        <ul role="list">
          {yearInReview.map(({ year, href }) => (
            <li key={year}>
              <a href={href} target="_blank" rel="noopener noreferrer" aria-describedby="year-in-review-link-note">
                Read the {year} year in review
              </a>
            </li>
          ))}
        </ul>
      </section>
      <nav className="report-links" aria-label="Reports pages"><Link href="/changelog">Changelog</Link></nav>
    </main>
  </div>
}
