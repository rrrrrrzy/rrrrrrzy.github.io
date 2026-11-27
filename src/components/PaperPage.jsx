import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, Check, ChevronDown, Copy, FileText, Github, Menu, Moon, Play, Quote, Sun, X } from 'lucide-react';
import { FM_PAPER as paper } from '../data/fmGeometry';
import './PaperPage.css';

const media = '/fm-geometry/media/';
const figureSizes = {
    fm_field: [2000, 903],
    d3il_accel_branches: [1315, 860],
    denoise_step_sweep_prefix_curves: [1159, 1172],
};
const sections = [['overview', 'Overview'], ['demos', 'Demos'], ['method', 'Method'], ['results', 'Results'], ['localize', 'Per-arm'], ['citation', 'BibTeX']];
const armName = { left: 'Left arm', right: 'Right arm' };
const armSymbol = { left: 'ℓ', right: 'r' };
const familyOf = row => row.ours ? 'geometry' : row.kind.startsWith('Training') ? 'training' : 'resampling';
const familyLabel = { geometry: 'Geometry-based, cost-free (ours)', resampling: 'Resampling-based', training: 'Training-based' };

// Bold = best, underline = second best, ranked by value within a Table 2 column.
function ranksOf(values) {
    const distinct = [...new Set(values)].sort((a, b) => b - a);
    return { best: distinct[0], second: distinct[1] };
}
const columnRanks = paper.results[0].cells.map((_, i) => ranksOf(paper.results.map(row => row.cells[i][0])));
const averageRanks = ranksOf(paper.results.map(row => row.average));
const rankClass = (value, ranks) => value === ranks.best ? 'is-best' : value === ranks.second ? 'is-second' : undefined;

function SectionHeading({ number, eyebrow, title, children }) {
    return <header className="paper-section-heading">
        <div className="paper-eyebrow"><span>{number}</span> {eyebrow}</div>
        <h2>{title}</h2>
        {children && <p>{children}</p>}
    </header>;
}

function Figure({ name, alt, children, className = '' }) {
    return <figure className={`paper-figure ${className}`}>
        <a href={`${media}${name}.webp`} target="_blank" rel="noreferrer" aria-label={`Enlarge figure: ${alt}`}>
            <img src={`${media}${name}.webp`} alt={alt} width={figureSizes[name]?.[0]} height={figureSizes[name]?.[1]} loading="lazy" decoding="async" />
        </a>
        {children && <figcaption>{children}</figcaption>}
    </figure>;
}

// Width/height reserve the frame before the poster loads; every new recording is 1280×720.
const videoSizes = { 'real-failure': [1280, 960], 'real-success': [1280, 960] };

function Video({ file, label }) {
    const [width, height] = videoSizes[file] || [1280, 720];
    return <video key={file} controls muted playsInline preload="none" width={width} height={height} poster={`${media}${file}.jpg`} aria-label={label}>
        <source src={`${media}${file}.mp4`} type="video/mp4" />
        <a href={`${media}${file}.mp4`}>Download video</a>
    </video>;
}

function DemoCard({ demo, compact = false }) {
    return <article className={`paper-demo-card ${compact ? 'is-compact' : ''}`}>
        <div className="paper-demo-label"><span className={demo.failure ? 'signal-warning' : 'signal-success'} />{demo.tag}{demo.robot && <small className="paper-demo-robot">{demo.robot}</small>}</div>
        <Video file={demo.file} label={demo.title} />
        <div className="paper-demo-caption">{compact ? <h4>{demo.title}</h4> : <h3>{demo.title}</h3>}<p>{demo.description}</p></div>
    </article>;
}

function MoreRealVideos() {
    const count = paper.demos.moreReal.reduce((n, group) => n + group.items.length, 0);
    return <details className="paper-more">
        <summary><span><Play size={15} /> More real-robot rollouts</span><small>{count} videos · bimanual π₀.₅</small><ChevronDown size={17} className="paper-more-chevron" /></summary>
        <div className="paper-more-body">{paper.demos.moreReal.map(group => <div className="paper-more-group" key={group.group}>
            <h3><span className={group.failure ? 'signal-warning' : 'signal-success'} />{group.group}</h3>
            <div className="paper-more-grid">{group.items.map(demo => <DemoCard key={demo.file} demo={demo} compact />)}</div>
        </div>)}</div>
    </details>;
}

function CorrelationEvidence() {
    const [dataset, setDataset] = useState('LIBERO');
    const rows = paper.correlations.filter(row => row.benchmark === dataset);
    return <div className="paper-empirical">
        <p className="paper-faithfulness-subtitle">One trajectory tracks the uncertainty measured by resampling.</p>
        <p className="paper-faithfulness-intro">{paper.faithfulness.empirical}</p>
        <div className="paper-faithfulness-stats"><div><strong>12 / 12</strong><span>Settings with positive rank correlation</span></div><div><strong>0.844</strong><span>Highest best-prefix Spearman ρ</span></div><div><strong>3 benchmarks</strong><span>D3IL · LIBERO · RoboCasa</span></div></div>
        <div className="paper-correlation-chart">
            <div className="paper-correlation-toolbar"><div className="paper-segmented" role="group" aria-label="Select uncertainty correlation benchmark">{['D3IL', 'LIBERO', 'RoboCasa'].map(name => <button key={name} aria-pressed={dataset === name} onClick={() => setDataset(name)}>{name}</button>)}</div><div className="paper-chart-legend"><span><i /> Full path</span><span><i /> Best prefix</span></div></div>
            <div className="paper-correlation-axis"><span>Spearman rank correlation ρ ↑</span><span>0 → 1</span></div>
            <div className="paper-correlation-rows" aria-live="polite" aria-atomic="true">{rows.map(row => <div className="paper-correlation-row" key={row.model}>
                <div className="paper-correlation-model"><strong>{row.model}</strong><span>{row.chunks.toLocaleString('en-US')} chunks · p*/T = {row.prefix}</span></div>
                <div className="paper-correlation-bars">{[['full', row.full, 'Full path'], ['best', row.best, 'Best prefix']].map(([kind, value, label]) => <div className={`paper-correlation-bar ${kind}`} key={kind} aria-label={`${row.model}, ${dataset}, ${label}: ${value.toFixed(3)}`}><div className="paper-bar-track" aria-hidden="true"><i style={{ width: `${value * 100}%` }} /></div><span aria-hidden="true">{value.toFixed(3)}</span></div>)}</div>
            </div>)}</div>
            <p className="paper-small">Table 1 · Pooled chunk-level correlation with resampled action divergence. Best prefix is the highest correlation over evaluated prefix lengths, not a separately held-out prefix choice. The 12 settings include four VLA architectures and a toy FM model.</p>
        </div>
    </div>;
}

function Leaderboard() {
    const rows = [...paper.results].sort((a, b) => b.average - a.average);
    return <div className="paper-leaderboard">
        <div className="paper-leaderboard-head">
            <div><span className="paper-eyebrow">AVERAGE TPR · ALL NINE SETTINGS</span><h3>The free geometric scores rank first and second.</h3></div>
            <div className="paper-chart-legend paper-leaderboard-legend"><span className="ours"><i /> Geometry · ours, free</span><span><i /> Resampling or training</span></div>
        </div>
        <div className="paper-correlation-axis"><span>Mean TPR at target FPR 0.10 ↑</span><span>0 → 1</span></div>
        <ol className="paper-leaderboard-rows">{rows.map((row, i) => <li key={row.name} className={row.ours ? 'is-ours' : ''} title={`${row.name}: average TPR ${row.average.toFixed(2)} over nine settings · ${row.cost}`}>
            <span className="paper-leaderboard-rank">{i + 1}</span>
            <div className="paper-leaderboard-name"><strong>{row.name}</strong><span>{row.cost}</span></div>
            <div className="paper-bar-track" aria-hidden="true"><i style={{ width: `${row.average * 100}%` }} /></div>
            <span className="paper-leaderboard-value">{row.average.toFixed(2)}</span>
        </li>)}</ol>
    </div>;
}

function ResultsTable() {
    const [benchmarkId, setBenchmarkId] = useState('libero');
    const index = paper.benchmarks.findIndex(group => group.id === benchmarkId);
    const benchmark = paper.benchmarks[index];
    const offset = paper.benchmarks.slice(0, index).reduce((n, group) => n + group.columns.length, 0);
    const real = benchmark.id === 'real';
    const span = benchmark.columns.length + 2;
    const rows = paper.results.flatMap((row, i) => {
        const family = familyOf(row);
        const header = i === 0 || familyOf(paper.results[i - 1]) !== family
            ? [<tr className="paper-family-row" key={family}><th scope="colgroup" colSpan={span}>{familyLabel[family]}</th></tr>] : [];
        return [...header, <tr key={row.name} className={row.ours ? 'paper-row-ours' : ''}>
            <th scope="row">{row.name}<span>{row.kind}</span></th>
            {benchmark.columns.map((column, j) => {
                const [tpr, std, lead] = row.cells[offset + j];
                return <td key={column.model}><span className={rankClass(tpr, columnRanks[offset + j])}>{tpr.toFixed(2)}</span><small>±{std.toFixed(2).slice(1)}</small>{lead != null && <em>lead {lead}</em>}</td>;
            })}
            <td className="paper-average-cell"><span className={rankClass(row.average, averageRanks)}>{row.average.toFixed(2)}</span></td>
        </tr>];
    });
    return <>
        <div className="paper-table-toolbar"><div className="paper-segmented" role="group" aria-label="Select benchmark">{paper.benchmarks.map(group => <button key={group.id} aria-pressed={benchmarkId === group.id} onClick={() => setBenchmarkId(group.id)}>{group.label}</button>)}</div><span>TPR ± std ↑{real ? '' : ' · median detection lead in chunks'} · target FPR 0.10</span></div>
        <div className="paper-table-scroll" tabIndex={0} role="region" aria-label="Failure detection results, scroll horizontally on small screens">
            <table className={real ? 'is-single' : ''}>
                <caption>{benchmark.name} · mean over {real ? 10 : 5} random repeats (Table 2)</caption>
                <thead><tr><th scope="col">Detector</th>{benchmark.columns.map(column => <th key={column.model} scope="col">{column.model}<span>{column.note}</span></th>)}<th scope="col" className="paper-average-cell">Average<span>9 settings</span></th></tr></thead>
                <tbody>{rows}</tbody>
            </table>
        </div>
    </>;
}

function ArmTimeline({ item }) {
    const pct = t => `${(t / item.duration) * 100}%`;
    const ticks = [0, 10, 20, 30, 40].filter(t => t < item.duration * .85);
    return <div className="paper-arm-timeline" role="img" aria-label={`Rollout ${item.rollout}: ${item.covered} wrist camera covered from ${item.cover[0]} to ${item.cover[1]} seconds. Left-arm alarm at ${item.alarms.left} seconds, right-arm alarm at ${item.alarms.right} seconds.`}>
        {['left', 'right'].map(arm => <div className={`paper-arm-row ${arm}`} key={arm}>
            <span className="paper-arm-name">{armName[arm]}{item.covered === arm && <em>covered</em>}</span>
            <div className="paper-arm-track">
                <i className="paper-arm-cover" style={{ left: pct(item.cover[0]), width: pct(item.cover[1] - item.cover[0]) }} title={`${item.covered} wrist camera covered, ${item.cover[0].toFixed(1)}–${item.cover[1].toFixed(1)} s`} />
                <b className="paper-arm-alarm" style={{ left: pct(item.alarms[arm]) }} title={`${armName[arm]} CUSUM alarm at ${item.alarms[arm].toFixed(2)} s`} />
            </div>
            <span className="paper-arm-time">{item.alarms[arm].toFixed(1)} s</span>
        </div>)}
        <div className="paper-arm-axis"><span />{<div>{ticks.map(t => <span key={t} style={{ left: pct(t) }}>{t}</span>)}<span style={{ left: '100%' }}>{Math.round(item.duration)} s</span></div>}<span /></div>
    </div>;
}

function PerArmCase({ item, label }) {
    return <article className="paper-perarm-card">
        <div className="paper-demo-label"><span className={`paper-arm-dot ${item.covered}`} />({label}) {item.title}<small className="paper-demo-robot">Rollout {item.rollout}</small></div>
        <Video file={item.file} label={`Per-arm accel and CUSUM: ${item.title.toLowerCase()}`} />
        <div className="paper-perarm-body">
            <ArmTimeline item={item} />
            <div className="paper-arm-legend" aria-hidden="true"><span><i className="cover" /> Camera covered</span><span><i className="alarm" /> Per-arm CUSUM alarm</span></div>
            <dl className="paper-perarm-stats">{['left', 'right'].map(arm => <div key={arm} className={item.covered === arm ? 'is-covered' : ''}>
                <dt><i className={`paper-arm-swatch ${arm}`} />accel<sup>({armSymbol[arm]})</sup></dt>
                <dd>{item.accel[arm][0].toFixed(3)} <span>→</span> <strong>{item.accel[arm][1].toFixed(3)}</strong></dd>
            </div>)}</dl>
            <p className="paper-small paper-perarm-stat-note">Mean per-chunk accel, before → during the cover.</p>
            <p>{item.description}</p>
        </div>
    </article>;
}

export default function PaperPage({ isDark, toggleTheme }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const [active, setActive] = useState('overview');
    const [demoGroup, setDemoGroup] = useState('real');
    const [copyStatus, setCopyStatus] = useState('');

    useEffect(() => {
        const observer = new IntersectionObserver(entries => {
            entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); });
        }, { rootMargin: '-15% 0px -65% 0px' });
        sections.forEach(([id]) => { const section = document.getElementById(id); if (section) observer.observe(section); });
        return () => observer.disconnect();
    }, []);

    const copyCitation = async () => {
        try { await navigator.clipboard.writeText(paper.bibtex); setCopyStatus('Copied'); }
        catch { setCopyStatus('Select the citation below to copy.'); }
    };

    return <div className={isDark ? 'dark' : ''}>
        <div className="paper-page">
            <a className="paper-skip" href="#overview">Skip to content</a>
            <div className="paper-stripe" aria-hidden="true"><i /><i /><i /><i /></div>
            <nav className="paper-nav" aria-label="Project navigation">
                <div className="paper-container paper-nav-inner">
                    <a href="#top" className="paper-wordmark">FM<span>/</span>GEOMETRY</a>
                    <div className={`paper-nav-links ${menuOpen ? 'is-open' : ''}`}>
                        {sections.map(([id, label]) => <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined} onClick={() => setMenuOpen(false)}>{label}</a>)}
                    </div>
                    <div className="paper-nav-actions">
                        <a href="/blog/" className="paper-owner" aria-label="Back to Ziyang Rao’s blog"><ArrowLeft size={13} /> ZIYANG RAO</a>
                        <button onClick={toggleTheme} className="paper-icon-button" aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}>{isDark ? <Moon size={17} /> : <Sun size={17} />}</button>
                        <button className="paper-icon-button paper-menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle project navigation" aria-expanded={menuOpen}>{menuOpen ? <X size={20} /> : <Menu size={20} />}</button>
                    </div>
                </div>
            </nav>

            <main id="top">
                <header className="paper-hero paper-container">
                    <div className="paper-eyebrow"><span className="paper-status-dot" /> FLOW MATCHING · UNCERTAINTY · ROBOTICS <span className="paper-preprint">ARXIV 2026</span></div>
                    <h1>The Geometric Nature of<br /><span>Flow Matching Uncertainty</span></h1>
                    <p className="paper-subtitle">{paper.subtitle}</p>
                    <div className="paper-authors">{paper.authors.map(author => <span key={author.name}>
                        {author.href ? <a href={author.href}>{author.name}</a> : author.name}<sup>{author.affiliations}{author.corresponding ? '*' : ''}</sup>
                    </span>)}</div>
                    <div className="paper-affiliations">{paper.affiliations.map((name, i) => <span key={name}><sup>{i + 1}</sup>{name}</span>)}</div>
                    <p className="paper-corresponding">* Corresponding authors</p>
                    <div className="paper-resource-links">
                        <a className="paper-button paper-button-primary" href={paper.paper} target="_blank" rel="noreferrer"><FileText size={17} /> Read the paper <ArrowRight size={15} /></a>
                        <a className="paper-button" href={paper.code} target="_blank" rel="noreferrer"><Github size={17} /> Code</a>
                        <a className="paper-button" href="#demos"><Play size={17} /> Video</a>
                        <a className="paper-button" href="#citation"><Quote size={17} /> BibTeX</a>
                    </div>
                    <figure className="paper-epigraph">
                        <blockquote><p>There is a goal, but no way; what we call the way is hesitation.</p></blockquote>
                        <figcaption>— Franz Kafka, <cite>The Zürau Aphorisms</cite></figcaption>
                    </figure>
                </header>

                <section id="overview" className="paper-container paper-overview">
                    <div className="paper-lead-panel">
                        <div className="paper-lead-copy"><div className="paper-eyebrow">THE IDEA IN ONE SENTENCE</div>
                            <h2>The path to an action<br />reveals its uncertainty.</h2>
                            <p>Estimate <strong>flow matching uncertainty</strong> with <strong>denoising acceleration</strong> from the trajectory your policy already computes. A cost-free signal for online failure detection in <strong>vision-language-action (VLA) models</strong>, without extra model evaluations, training, or resampling.</p>
                            <a href="#method" className="paper-text-link">Explore the geometry <ArrowDown size={15} /></a>
                        </div>
                        <figure><img src={`${media}teaser.webp`} alt="Flow matching uncertainty: a confident field contracts to one endpoint, while uncertainty deforms the denoising trajectories." width="2000" height="1141" fetchpriority="high" /><figcaption>From a certain flow to an uncertain field.</figcaption></figure>
                    </div>
                    <div className="paper-contributions paper-overview-contributions">{paper.contributions.map((item, i) => <article key={item.title}><span className="paper-card-number">0{i + 1}</span><h3>{item.title}</h3><p>{item.text}</p></article>)}</div>
                </section>

                <section id="demos" className="paper-container paper-film">
                    <span id="film" className="paper-anchor" />
                    <div className="paper-film-heading"><span className="paper-eyebrow">WATCH IT IN ACTION</span><span>Simulation & real hardware</span></div>
                    <h2>Online VLA failure detection at zero cost.</h2>
                    <p className="paper-film-description">From simulation to physical robots: the denoising trajectory supplies the score, and CUSUM tracks sustained deviations.</p>
                    <div className="paper-segmented paper-demo-switch" role="group" aria-label="Select demonstration environment"><button aria-pressed={demoGroup === 'real'} onClick={() => setDemoGroup('real')}>Real hardware</button><button aria-pressed={demoGroup === 'simulation'} onClick={() => setDemoGroup('simulation')}>Simulation</button></div>
                    <div className="paper-demo-grid">{paper.demos[demoGroup].map(demo => <DemoCard key={demo.file} demo={demo} />)}</div>
                    {demoGroup === 'real' && <>
                        <p className="paper-small paper-demo-note">Bimanual overlays: three camera views, accel per action chunk, and CUSUM / h, which raises the alarm on crossing 1. The overlay threshold is calibrated in-sample on the session’s 19 successful rollouts (target FPR 0.1); Table 2 uses repeated held-out calibration.</p>
                        <MoreRealVideos />
                    </>}
                </section>

                <section id="method" className="paper-section paper-section-tint">
                    <div className="paper-container">
                        <SectionHeading number="01" eyebrow="THE METHOD" title="Denoising acceleration for flow matching uncertainty.">Grounded in flow geometry. Validated against resampled uncertainty. A single denoising path supplies both the signal and the evidence.</SectionHeading>
                        <Figure name="fm_field" alt="Flow fields under certainty, aleatoric uncertainty, and epistemic uncertainty, with toy and robotic examples">A single target produces a straight path; multiple plausible actions produce branches; unfamiliar inputs can scatter endpoints and bend the path. Figure 2 of the paper.</Figure>
                        <div className="paper-equation-panel">
                            <div><span className="paper-eyebrow">DENOISING ACCELERATION</span><div className="paper-equation" aria-label="accel p equals p times the sum of norms of consecutive velocity differences divided by the sum of velocity norms"><i>accel</i><sub>p</sub><span>=</span><span className="paper-fraction"><span>p ∑<sub>t=1</sub><sup>p−1</sup> ‖v<sub>t</sub> − v<sub>t−1</sub>‖</span><span>∑<sub>t=0</sub><sup>p−1</sup> ‖v<sub>t</sub>‖</span></span></div></div>
                            <p>Velocity variation, normalized by mean speed. Here <i>p</i> is the denoising prefix length. The proxy requires no training; the failure detector’s threshold is calibrated on successful rollouts.</p>
                        </div>
                        <section className="paper-faithfulness" aria-labelledby="faithfulness-title">
                            <h3 id="faithfulness-title">Theoretical and Empirical Faithfulness</h3>
                            <p className="paper-faithfulness-subtitle">Grounded in flow geometry and validated against resampled uncertainty.</p>
                            <p className="paper-faithfulness-intro">Path acceleration tracks changes in the posterior mean the denoiser is chasing, connecting a single trajectory to posterior covariance. The paper establishes two properties that make accel a faithful uncertainty proxy.</p>
                            <div className="paper-theory-grid">
                                <article><span className="paper-eyebrow">ZERO BASELINE</span><h4>Zero uncertainty. Zero acceleration.</h4><div className="paper-theory-equation" aria-label="Zero posterior covariance implies zero acceleration">Σ = 0 <span>⇒</span> accel<sub>p</sub> = 0</div><p>{paper.faithfulness.zeroBaseline}</p></article>
                                <article><span className="paper-eyebrow">LOCAL MONOTONICITY</span><h4>More uncertainty. A larger expected signal.</h4><div className="paper-theory-equation" aria-label="Expected acceleration is approximately kappa times posterior variance, with positive kappa">E[accel<sub>τ</sub>] ≈ κ(τ) σ²</div><p>{paper.faithfulness.monotonicity}</p></article>
                            </div>
                            <p className="paper-small paper-theory-scope">{paper.faithfulness.scope} <a href={`${paper.paper}#page=4`} target="_blank" rel="noreferrer">Theory and proofs ↗</a></p>
                            <CorrelationEvidence />
                        </section>
                        <div className="paper-evidence-grid"><div><div className="paper-eyebrow">FROM GEOMETRY TO UNCERTAINTY</div><h3>When the path bends,<br />the action distribution spreads.</h3><p>On D3IL, darker trajectory segments have higher accel. At those decision points, resampled action chunks fan out more widely, linking the single-path signal to posterior spread.</p></div><Figure name="d3il_accel_branches" alt="D3IL trajectory colored by acceleration, with gray resampled action branches" /></div>
                    </div>
                </section>

                <section id="results" className="paper-container paper-section">
                    <SectionHeading number="02" eyebrow="EXPERIMENTS" title="A free signal, first on average.">Nine settings: four flow-based VLAs on LIBERO-all and RoboCasa Atomic-Seen, plus π₀.₅ on a real bimanual robot. Every detector feeds the same calibrated CUSUM monitor at a target false-alarm rate of 0.10.</SectionHeading>
                    <div className="paper-result-summary">
                        <div><strong>0.69</strong><span>Average TPR · accel, first of nine detectors</span></div>
                        <div><strong>0.94</strong><span>TPR · accel on the real bimanual robot</span></div>
                        <div><strong>0.64</strong><span>Average TPR · SAFE, a probe trained on labeled rollouts</span></div>
                        <p>accel matches or outperforms resampling- and training-based detectors under a realistic deployment budget, while reading only the denoising path the policy already computes.</p>
                    </div>
                    <Leaderboard />
                    <ResultsTable />
                    <p className="paper-small paper-table-note"><b>Bold</b>: best; <u>underline</u>: second best per column. Lead is the median number of re-planning steps between the alarm and the end of the failing episode. Simulation budgets: K = 32 resamples per decision; fitted detectors use 32 successful rollouts (SAFE: 16 successful + 16 failed); calibration on M = 50 held-out successes. Real robot: K = 16, 5 fit successes (SAFE: 3 + 3), M = 8; its failures are induced on purpose, so its success rate is not comparable and no lead is reported. *GR00T-N1.7 is severely undertrained on LIBERO-all.</p>
                    <div className="paper-insights">
                        <article><span className="paper-eyebrow">STABLE ACROSS SETTINGS</span><h3>No collapse.</h3><p>Every winning baseline degenerates somewhere: STAC drops to 0.06 on π₀.₅ × RoboCasa, where the policy executes its entire chunk before re-planning. accel and Straightness never severely collapse.</p></article>
                        <article><span className="paper-eyebrow">STABLE ACROSS REPEATS</span><h3>±0.01–0.03.</h3><p>Under deployable budgets, the free scores keep their TPR standard deviation at 0.01–0.03 in simulation. Trained probes such as SAFE vary by up to ±0.09, and ±0.19 on the real robot.</p></article>
                        <article><span className="paper-eyebrow">EARLY WARNING</span><h3>17–34 chunks ahead.</h3><p>The geometric scores raise alarms 17 to 34 action chunks before the failure timeout, 46% to 65% of the maximum episode length.</p></article>
                    </div>
                    <details className="paper-details"><summary>How much of the denoising path should we read?</summary><div className="paper-prefix-grid"><Figure name="denoise_step_sweep_prefix_curves" alt="Rank correlation peaks at an interior denoising prefix across step counts" /><div><h3>A prefix can be more informative than the full path.</h3><p>Truncating the end of the denoising trajectory often improves the correlation between accel and resampled action spread. The detector uses the second-to-last prefix over the executed action window.</p><a className="paper-text-link" href={paper.paper} target="_blank" rel="noreferrer">Read the analysis <ArrowRight size={14} /></a></div></div></details>
                    <div className="paper-limitations"><span className="paper-eyebrow">WHAT THE SIGNAL CAN MISS</span><h3>Confidence is not a guarantee of correctness.</h3><p>Accel can miss a confidently wrong action, such as a misinterpreted instruction, or precision errors whose geometric changes are too small to distinguish from noise. It reads uncertainty in the FM head, not every possible cause of task failure. It also degrades with undertrained models, whose FM fields are noisy and irregular.</p></div>
                </section>

                <section id="localize" className="paper-section paper-section-tint">
                    <div className="paper-container">
                        <SectionHeading number="03" eyebrow="CASE STUDY · A PER-ARM READ" title="Where is the uncertainty?">As a scalar, accel says that a chunk cannot be trusted. Read per action block, the same denoising pass also says which part of it cannot be trusted.</SectionHeading>
                        <div className="paper-perarm-intro">
                            <div className="paper-action-blocks" role="img" aria-label="The 16-dimensional bimanual action splits into two 8-dimensional blocks of seven joints and a gripper, one per arm, giving accel of the left arm and accel of the right arm.">
                                <span className="paper-eyebrow">ONE ACTION CHUNK · 16-D</span>
                                <div className="paper-action-row">{['left', 'right'].map(arm => <div className={`paper-action-block ${arm}`} key={arm}>
                                    <div className="paper-action-cells">{Array.from({ length: 8 }, (_, i) => <i key={i} className={i === 7 ? 'gripper' : undefined} />)}</div>
                                    <span>{armName[arm]} · 7 joints + gripper</span>
                                    <strong>accel<sup>({armSymbol[arm]})</sup></strong>
                                    <small>own CUSUM threshold</small>
                                </div>)}</div>
                            </div>
                            <p>On the bimanual robot, the action space separates into two 8-D blocks. Summing the velocity changes within each block gives two per-arm reads, accel<sup>(ℓ)</sup> and accel<sup>(r)</sup>, from the very same denoising pass, each with its own CUSUM threshold. Covering one wrist camera mid-rollout is a clean test: only one arm loses its close-up evidence.</p>
                        </div>
                        <div className="paper-perarm-grid">{paper.perArm.map((item, i) => <PerArmCase key={item.file} item={item} label={'ab'[i]} />)}</div>
                        <div className="paper-perarm-why">
                            <span className="paper-eyebrow">WHY IT LOCALIZES</span>
                            <h3>The bend lives in the block whose covariance grew.</h3>
                            <p>Removing one arm’s close-up view widens the conditional distribution of that arm’s action coordinates, while the other arm keeps its evidence. The off-template excess is therefore carried by the covered arm’s block, and the other block stays close to its template. The localization is a direct read of the block structure of the FM posterior, and the cheapest one available.</p>
                        </div>
                        <p className="paper-small paper-perarm-note">Two further wrist-occlusion rollouts from the real-robot session. Figure 5 of the paper shows two others, in which the covered arm’s CUSUM crosses η 1.2 s and 0.2 s after the cover. Cover intervals are read from the wrist-camera stream. In the videos, red is the left arm, blue the right arm and grey both arms combined; per-arm thresholds are calibrated in-sample on the session’s 19 successful rollouts (target FPR 0.1).</p>
                    </div>
                </section>

                <section id="citation" className="paper-container paper-section">
                    <SectionHeading number="04" eyebrow="BUILD ON THIS WORK" title="Code & citation.">Explore the implementation, reproduce the experiments, or cite the paper.</SectionHeading>
                    <p className="paper-small paper-publication-title">Preprint title: <a href={paper.abstractUrl} target="_blank" rel="noreferrer">{paper.citationTitle}</a>. arXiv:{paper.arxivId}.</p>
                    <a className="paper-repo-link" href={paper.code} target="_blank" rel="noreferrer"><Github size={25} /><div><strong>rrrrrrzy / fm-geometry</strong><span>Reference implementation · experiment pipeline · reproduction guide</span></div><ArrowRight size={20} /></a>
                    <div className="paper-citation"><div className="paper-citation-toolbar"><span>BIBTEX</span><button onClick={copyCitation}>{copyStatus === 'Copied' ? <Check size={14} /> : <Copy size={14} />}{copyStatus === 'Copied' ? 'Copied' : 'Copy citation'}</button></div><pre><code>{paper.bibtex}</code></pre><span className="paper-copy-status" role="status">{copyStatus}</span></div>
                </section>
            </main>
            <footer className="paper-footer paper-container"><a className="paper-wordmark" href="#top">FM<span>/</span>GEOMETRY</a><p>{paper.title} · 2026</p><a href="/"><ArrowLeft size={14} /> Ziyang Rao’s homepage</a></footer>
        </div>
    </div>;
}
