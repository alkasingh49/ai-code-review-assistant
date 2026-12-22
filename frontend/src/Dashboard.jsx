import { useEffect, useState } from 'react'
import {
  Activity, AlertCircle, Bell, Bug,
  CheckCircle2, ChevronDown, CircleHelp, Code2, FileCode2,
  GitBranch, GitPullRequest, LayoutDashboard, Lock, LogOut,
  Search, Settings, Shield, Sparkles, Terminal, X
} from 'lucide-react'
import './App.css'
import { reviewGitHubPR } from './services/reviews'
import SecurityAnalysis from './SecurityAnalysis'
import CodeExplorer from './CodeExplorer'
import SettingsPage from './Settings'
import HelpSupport from './HelpSupport'
import CodeReviewStudio from './CodeReviewStudio'

function Dashboard({ user, onLogout, onUserUpdate }) {
  const displayName = user?.full_name?.trim()
    || user?.email?.split('@')[0]
    || 'there'

  const initials = displayName
    .trim()
    .split(/\\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0].toUpperCase())
    .join('') || 'U'

  const [currentHour, setCurrentHour] = useState(null)

  useEffect(() => {
    const updateCurrentHour = () => setCurrentHour(new Date().getHours())

    updateCurrentHour()
    const timer = setInterval(updateCurrentHour, 60000)
    return () => clearInterval(timer)
  }, [])

  const greeting = currentHour === null
    ? 'Hello'
    : currentHour < 12
      ? 'Good morning'
      : currentHour < 17
        ? 'Good afternoon'
        : 'Good evening'

  const [activeNav, setActiveNav] = useState('Overview')
  const [search, setSearch] = useState('')
  const [searchError, setSearchError] = useState('')
  const [showNotifications, setShowNotifications] = useState(false)
  const [showActions, setShowActions] = useState(false)
  const [showNotice, setShowNotice] = useState(true)
  const [showWorkspaceMenu, setShowWorkspaceMenu] = useState(false)
  const [owner, setOwner] = useState('')
  const [repo, setRepo] = useState('')
  const [pullNumber, setPullNumber] = useState('')
  const [reviewLoading, setReviewLoading] = useState(false)
  const [reviewError, setReviewError] = useState('')
  const [reviewResult, setReviewResult] = useState(null)
  const [pythonReviewResult, setPythonReviewResult] = useState(null)
  const [findingSearch, setFindingSearch] = useState('')
  const [severityFilter, setSeverityFilter] = useState('all')

  const handleSearch = (event) => {
    if (event.key !== 'Enter') return

    const query = search.trim().toLowerCase()
    if (!query) return
    setSearchError('')
    setSearchError('')

    const keywords = [
      { page: 'Overview', words: ['overview', 'dashboard', 'home'] },
      { page: 'Code Review', words: ['review', 'code review', 'pull request', 'pr'] },
      { page: 'Security Analysis', words: ['security', 'secure', 'vulnerability', 'vulnerabilities'] },
      { page: 'Code Explorer', words: ['explorer', 'repository', 'repo', 'code'] },
      { page: 'Settings', words: ['settings', 'profile', 'account', 'name', 'email'] },
      { page: 'Help & Support', words: ['help', 'support', 'guide', 'documentation'] },
    ]

    const match = keywords.find(item =>
      item.words.some(word => query === word || query.includes(word))
    )

    if (match) {
      setActiveNav(match.page)
      setSearch('')
    } else {
      setSearchError('No matching page found. Try: review, security, explorer, settings or help.')
    }
  }

  const exportReview = () => {
    if (!reviewResult) return
    const blob = new Blob(
      [JSON.stringify(reviewResult, null, 2)],
      { type: 'application/json' }
    )
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'reviewiq-review-results.json'
    link.click()
    URL.revokeObjectURL(url)
    setShowActions(false)
  }

  const handleGitHubReview = async (event) => {
    event.preventDefault()
    setReviewError('')
    setReviewResult(null)

    if (!owner.trim() || !repo.trim() || !pullNumber || Number(pullNumber) < 1) {
      setReviewError('Please enter a valid owner, repository and PR number.')
      return
    }

    setReviewLoading(true)

    try {
      const result = await reviewGitHubPR(owner.trim(), repo.trim(), pullNumber)
      setReviewResult(result)
    } catch (error) {
      setReviewError(
        error.response?.data?.detail || 'Unable to review this pull request. Please check the repository and try again.'
      )
    } finally {
      setReviewLoading(false)
    }
  }

  const githubFindings = (reviewResult?.files || []).flatMap((file) =>
    (file.findings || []).map((finding, index) => ({
      ...finding,
      file: file.filename,
      id: `github-${file.filename}-${index}`,
      source: 'GitHub PR',
    }))
  )

  const pythonFindings = (pythonReviewResult?.findings || []).map((finding, index) => ({
    ...finding,
    rule: finding.rule_id,
    file: finding.filename || pythonReviewResult.filename || 'Python Source Editor',
    id: `python-${finding.filename || pythonReviewResult.filename || 'editor'}-${index}`,
  }))

  const liveFindings = [...githubFindings, ...pythonFindings]
  const hasAnyReview = Boolean(reviewResult || pythonReviewResult)

  const filteredFindings = liveFindings.filter((item) => {
    const query = findingSearch.trim().toLowerCase()
    const matchesSearch = [
      item.message,
      item.title,
      item.file,
      item.rule,
    ].some(value => String(value || '').toLowerCase().includes(query))

    const severity = String(item.severity || 'Info').toLowerCase()
    const matchesSeverity =
      severityFilter === 'all' || severity === severityFilter

    return matchesSearch && matchesSeverity
  })

  const navigation = [
    { label: 'Overview', icon: LayoutDashboard },
    { label: 'Code Review', icon: GitPullRequest },
    { label: 'Security Analysis', icon: Shield },
    { label: 'Code Explorer', icon: Code2 },
  ]

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Code2 size={21} /></div>
          <div>
            <h1>Review<span>IQ</span></h1>
            <p>AI CODE INTELLIGENCE</p>
          </div>
        </div>

        <div className="workspace-label">WORKSPACE</div>
        <div className="workspace-menu">
          <button
            type="button"
            className="workspace-switch"
            aria-expanded={showWorkspaceMenu}
            aria-label="Toggle workspace details"
            onClick={() => setShowWorkspaceMenu(value => !value)}
          >
            <div className="workspace-avatar">{initials}</div>
            <div className="workspace-info">
              <strong>{displayName}'s workspace</strong>
              <span>Personal workspace</span>
            </div>
            <ChevronDown
              size={15}
              className={showWorkspaceMenu ? 'workspace-chevron-open' : ''}
            />
          </button>

          {showWorkspaceMenu && (
            <div className="workspace-dropdown">
              <strong>Personal workspace</strong>
              <span>{user.email || 'Your account'}</span>
              <div className="workspace-dropdown-status">
                <span className="live-dot" />
                Active workspace
              </div>
            </div>
          )}
        </div>

        <div className="nav-label">MENU</div>
        <nav className="navigation">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${activeNav === label ? 'active' : ''}`}
              onClick={() => setActiveNav(label)}
            >
              <Icon size={18} />
              <span>{label}</span>
              {label === 'Security Analysis' && <span className="nav-dot" />}
            </button>
          ))}
        </nav>

        <div className="nav-label tools-label">PREFERENCES</div>
        <nav className="navigation">
          <button className="nav-item" onClick={() => setActiveNav('Settings')}>
            <Settings size={18} /><span>Settings</span>
          </button>
          <button className="nav-item" onClick={() => setActiveNav('Help & Support')}>
            <CircleHelp size={18} /><span>Help & Support</span>
          </button>
        </nav>

        <div className="sidebar-bottom">
          <div className="upgrade-card">
            <div className="upgrade-icon"><Sparkles size={17} /></div>
            <strong>Code with confidence</strong>
            <p>Catch issues before they reach production.</p>
          </div>
          <div className="profile">
            <div className="profile-avatar">{initials}</div>
            <div className="profile-info"><strong>{displayName}</strong><span>{user.email}</span></div>
            <button className="profile-logout" onClick={onLogout} aria-label="Log out" title="Log out"><LogOut size={17} /></button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumbs"><span>Workspace</span><span>/</span><strong>{activeNav}</strong></div>
          <div className="topbar-actions">
            <div className="search-container">
              <div className="search-box">
                <Search size={16} />
                <input value={search} onChange={e => { setSearch(e.target.value); setSearchError("") }} onKeyDown={handleSearch} aria-label="Search dashboard pages and press Enter" placeholder="Search pages, press Enter..." />
                <kbd>⌘ K</kbd>
              </div>
              {searchError && <p className="search-error" role="alert">{searchError}</p>}
            </div>
            <div className="dashboard-popover-wrap">
              <button className="icon-button" aria-label="Notifications" aria-expanded={showNotifications} onClick={() => { setShowNotifications(!showNotifications); setShowActions(false) }}>
                <Bell size={18} />
                {reviewResult && <i />}
              </button>
              {showNotifications && (
                <div className="dashboard-popover">
                  <strong>Notifications</strong>
                  <p>{reviewResult ? 'Your latest GitHub PR review has completed.' : 'No notifications yet. Run a GitHub PR review to see updates here.'}</p>
                  <button onClick={() => setShowNotifications(false)}>Close</button>
                </div>
              )}
            </div>
            <div className="top-avatar">{initials}</div>
          </div>
        </header>

        {activeNav === 'Code Review' ? (
          <CodeReviewStudio onReviewComplete={setPythonReviewResult} />
        ) : activeNav === 'Security Analysis' ? (
          <SecurityAnalysis />
        ) : activeNav === 'Code Explorer' ? (
          <CodeExplorer />
        ) : activeNav === 'Settings' ? (
          <SettingsPage user={user} onLogout={onLogout} onUserUpdate={onUserUpdate} />
        ) : activeNav === 'Help & Support' ? (
          <HelpSupport />
        ) : (
        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="live-dot" /> YOUR DEVELOPMENT WORKSPACE</div>
              <h2>{greeting}, {displayName} <span className="wave">✦</span></h2>
              <p>Here's your code quality overview. Let's build something reliable.</p>
            </div>
            <div className="date-chip"><Activity size={15} /> Live workspace preview</div>
          </section>

          {showNotice && (
            <div className="preview-notice">
              <div className="notice-icon"><Sparkles size={17} /></div>
              <div><strong>Session workspace</strong><span>Metrics and findings update from GitHub PR reviews and Python source analysis.</span></div>
              <button onClick={() => setShowNotice(false)} aria-label="Dismiss"><X size={17} /></button>
            </div>
          )}

          <section className="section-heading">
            <div><h3>Code quality overview</h3><p>Your codebase at a glance</p></div>
            <span className="period-select">Current session <Activity size={14} /></span>
          </section>

          <section className="stats-grid">
            <article className="stat-card">
              <div className="stat-top"><span>PRs reviewed</span><div className="stat-icon purple"><GitPullRequest size={19} /></div></div>
              <div className="stat-value">{reviewResult ? 1 : 0}</div>
              <div className="stat-foot"><GitPullRequest size={14} /> Current session</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Findings detected</span><div className="stat-icon orange"><Bug size={19} /></div></div>
              <div className="stat-value">{liveFindings.length}</div>
              <div className="stat-foot neutral"><AlertCircle size={14} /> All current reviews</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Files reviewed</span><div className="stat-icon red"><FileCode2 size={19} /></div></div>
              <div className="stat-value">{(reviewResult?.total_files ?? 0) + (pythonReviewResult?.fileCount || (pythonReviewResult ? 1 : 0))}</div>
              <div className="stat-foot neutral"><Lock size={14} /> PR + Python editor</div>
            </article>
            <article className="stat-card">
              <div className="stat-top"><span>Review status</span><div className="stat-icon green"><CheckCircle2 size={19} /></div></div>
              <div className="stat-value">{hasAnyReview ? 'Done' : '—'}</div>
              <div className="stat-foot success"><CheckCircle2 size={14} /> {hasAnyReview ? 'Analysis completed' : 'Awaiting a review'}</div>
            </article>
          </section>

          <section className="content-grid">
            <article className="panel review-panel">
              <div className="panel-heading">
                <div><div className="panel-title-icon"><GitPullRequest size={17} /></div><div><h3>Start a code review</h3><p>Inspect a GitHub pull request with AI</p></div></div>
                <span className="beta-tag">CORE FEATURE</span>
              </div>
              <div className="github-connect">
                <div className="github-logo"><GitBranch size={21} /></div>
                <div><strong>GitHub Pull Request Review</strong><span>Analyze changed Python files for issues</span></div>
                <span className="connected-tag"><span /> GitHub configured</span>
              </div>
              <label className="field-label">Repository owner</label>
              <div className="input-wrap"><span className="input-prefix">github.com /</span><input placeholder="e.g. octocat" value={owner} onChange={(e) => setOwner(e.target.value)} /></div>
              <label className="field-label">Repository name</label>
              <div className="input-wrap"><FileCode2 size={16} /><input placeholder="e.g. hello-world" value={repo} onChange={(e) => setRepo(e.target.value)} /></div>
              <label className="field-label">Pull request number</label>
              <div className="input-wrap"><GitPullRequest size={16} /><input type="number" min="1" placeholder="e.g. 42" value={pullNumber} onChange={(e) => setPullNumber(e.target.value)} /></div>
              <button className="review-button" type="button" onClick={handleGitHubReview} disabled={reviewLoading}><Sparkles size={17} /> {reviewLoading ? 'Reviewing PR...' : 'Run PR review'}</button>
              <p className="form-hint"><Lock size={12} /> Protected API access · JWT authentication required</p>
              {reviewError && (
                <p className="review-error" role="alert">{reviewError}</p>
              )}

            </article>


            {reviewResult && (
              <article className="panel review-results-panel">
                <div className="panel-heading">
                  <div>
                    <div className="panel-title-icon"><CheckCircle2 size={17} /></div>
                    <div>
                      <h3>PR review results</h3>
                      <p>{reviewResult.title}</p>
                    </div>
                  </div>
                  <a href={reviewResult.url} target="_blank" rel="noreferrer">Open on GitHub</a>
                </div>
                <div className="review-result-summary">
                  <div><strong>{reviewResult.total_files}</strong><span>Files reviewed</span></div>
                  <div><strong>{reviewResult.total_findings}</strong><span>Findings detected</span></div>
                </div>
                {reviewResult.files?.map((file) => (
                  <div className="review-file-result" key={file.filename}>
                    <div className="review-file-heading">
                      <strong>{file.filename}</strong>
                      <span>{file.total_findings} findings · {file.status}</span>
                    </div>
                    {file.findings?.length ? file.findings.map((finding, index) => (
                      <div className="review-finding" key={`${file.filename}-${index}`}>
                        <strong>{finding.severity || 'Finding'} · {finding.rule || 'Code review'}</strong>
                        <p>{finding.message || finding.title || 'No description provided.'}</p>
                        {finding.line != null && <span>Line {finding.line}</span>}
                      </div>
                    )) : <p>No findings for this file.</p>}
                  </div>
                ))}
              </article>
            )}

            <article className="panel activity-panel">
              <div className="panel-heading">
                <div><div className="panel-title-icon cyan"><Terminal size={17} /></div><div><h3>Review activity</h3><p>Recent workspace activity</p></div></div>
                <div className="dashboard-popover-wrap">
                  <button className="more-button" aria-label="Review activity actions" aria-expanded={showActions} onClick={() => { setShowActions(!showActions); setShowNotifications(false) }}>•••</button>
                  {showActions && (
                    <div className="dashboard-popover dashboard-actions">
                      <strong>Review actions</strong>
                      <button onClick={exportReview} disabled={!reviewResult}>Export review as JSON</button>
                      <button onClick={() => { setReviewResult(null); setReviewError(''); setShowActions(false) }} disabled={!reviewResult}>Clear current review</button>
                    </div>
                  )}
                </div>
              </div>
              {reviewResult ? (
                <div className="activity-summary">
                  <div className="activity-summary-icon"><CheckCircle2 size={21} /></div>
                  <div className="activity-summary-content">
                    <strong>{reviewResult.title || 'GitHub PR review completed'}</strong>
                    <p>{reviewResult.total_files ?? 0} files reviewed · {reviewResult.total_findings ?? 0} findings detected</p>
                    {reviewResult.url && <a href={reviewResult.url} target="_blank" rel="noreferrer">View pull request</a>}
                  </div>
                  <span className="activity-complete">Completed</span>
                </div>
              ) : reviewLoading ? (
                <div className="activity-empty">
                  <div className="empty-illustration"><Activity size={27} /></div>
                  <strong>Review in progress</strong>
                  <p>Fetching pull request changes and analyzing code.</p>
                </div>
              ) : (
                <div className="activity-empty">
                  <div className="empty-illustration"><GitBranch size={27} /></div>
                  <strong>Ready for your first review</strong>
                  <p>Connect a GitHub pull request to see review activity here.</p>
                </div>
              )}
              <div className="activity-footer">
                <span><span className="live-dot" /> Workspace status</span>
                <b>{reviewResult ? 'Review completed' : reviewLoading ? 'Review in progress' : 'Ready for integration'}</b>
              </div>
            </article>
          </section>

          <section className="panel findings-panel">
            <div className="findings-heading">
              <div>
                <h3>Code review findings</h3>
                <p>
                  {hasAnyReview
                    ? 'Findings from your GitHub PR and Python source reviews'
                    : 'Run a GitHub PR review or Python source analysis to see findings'}
                </p>
              </div>
            </div>

            {hasAnyReview && (
              <div className="findings-toolbar">
                <div className="findings-search">
                  <Search size={16} />
                  <input
                    type="text"
                    value={findingSearch}
                    onChange={(e) => setFindingSearch(e.target.value)}
                    placeholder="Search findings, files or rules..."
                    aria-label="Search code review findings"
                  />
                  {findingSearch && (
                    <button
                      type="button"
                      onClick={() => setFindingSearch('')}
                      aria-label="Clear findings search"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <select
                  value={severityFilter}
                  onChange={(e) => setSeverityFilter(e.target.value)}
                  aria-label="Filter findings by severity"
                >
                  <option value="all">All severities</option>
                  <option value="high">High</option>
                  <option value="medium">Medium</option>
                  <option value="low">Low</option>
                  <option value="info">Info</option>
                </select>

                <span className="findings-count">
                  {filteredFindings.length} of {liveFindings.length} findings
                </span>
              </div>
            )}

            {hasAnyReview ? (
              (() => {
                return filteredFindings.length ? (
                  <div className="findings-table">
                    <div className="table-head">
                      <span>FINDING</span><span>FILE</span><span>RULE</span><span>SEVERITY</span>
                    </div>
                    {filteredFindings.map((item) => {
                      const severity = String(item.severity || 'Info').toLowerCase()
                      return (
                        <div className="finding-row" key={item.id}>
                          <div className="finding-name">
                            <span className={`severity-dot ${severity}`} />
                            <div>
                              <strong>{item.message || item.title || 'Code finding'}</strong>
                              <small>{item.line != null ? `Line ${item.line}` : 'Line not specified'}</small>
                            </div>
                          </div>
                          <span className="file-name">{item.file}</span>
                          <code>{item.rule || 'N/A'}</code>
                          <span className={`severity-pill ${severity}`}>{item.severity || 'Info'}</span>
                        </div>
                      )
                    })}
                  </div>
                ) : (
                  <div className="activity-empty">
                    <div className="empty-illustration"><Search size={27} /></div>
                    <strong>{liveFindings.length ? 'No matching findings' : 'No findings detected'}</strong>
                    <p>
                      {liveFindings.length
                        ? 'Try a different search term or severity filter.'
                        : 'The reviewed files did not produce any code review findings.'}
                    </p>
                  </div>
                )
              })()
            ) : (
              <div className="activity-empty">
                <div className="empty-illustration"><GitBranch size={27} /></div>
                <strong>No review results yet</strong>
                <p>Your findings will appear here after a GitHub PR review or Python source analysis.</p>
              </div>
            )}

            <div className="table-footer">
              <span>{hasAnyReview ? 'Live GitHub PR + Python review data' : 'Waiting for first review'}</span>
              <span>Powered by AST · Bandit · AI</span>
            </div>
          </section>

          <footer className="page-footer"><span>ReviewIQ <span>·</span> AI Code Review Assistant</span><span>Built for developers who care about quality.</span></footer>
        </div>
        )}
      </main>
    </div>
  )
}

export default Dashboard
