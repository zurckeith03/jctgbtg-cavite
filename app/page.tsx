'use client'

import { useState, useEffect, useCallback } from 'react'
import styles from './page.module.css'

type Branch = 'All Branches' | 'Imus' | 'Silang' | 'Mendez'

interface SundayService {
  id: number
  service_date: string
  sermon_title: string
  speaker: string
  branch: Branch
  youtube_link: string
  ppt_filename: string | null
  ppt_url: string | null
  created_at: string
}

interface BranchLineup {
  id: number
  lineup_date: string
  theme: string
  imus_worship_leader: string; imus_praise_worship: string; imus_speaker: string; imus_mc: string; imus_tech: string; imus_usher: string
  silang_worship_leader: string; silang_praise_worship: string; silang_speaker: string; silang_mc: string; silang_tech: string; silang_usher: string
  mendez_worship_leader: string; mendez_praise_worship: string; mendez_speaker: string; mendez_mc: string; mendez_tech: string; mendez_usher: string
  created_at: string
}

interface GBSSession {
  id: number
  session_date: string
  topic: string
  facilitator: string
  branch: Branch
  gbs_link: string
  notes: string
  ppt_filename: string | null
  ppt_url: string | null
  created_at: string
}

interface UploadedFile {
  id: number
  date: string
  title: string
  filename: string
  url: string
  type: 'Sunday Service' | 'GBS'
}

type ActiveTab = 'sunday' | 'lineup' | 'gbs' | 'files'

function fmtDate(d: string) {
  if (!d) return '—'
  const dt = new Date(d + 'T00:00:00')
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
}

export default function Home() {
  const [tab, setTab] = useState<ActiveTab>('sunday')
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const [loading, setLoading] = useState(false)
  const [modal, setModal] = useState<BranchLineup | null>(null)

  // Data
  const [ssEntries, setSsEntries] = useState<SundayService[]>([])
  const [luEntries, setLuEntries] = useState<BranchLineup[]>([])
  const [gbsEntries, setGbsEntries] = useState<GBSSession[]>([])
  const [files, setFiles] = useState<UploadedFile[]>([])

  // Search
  const [ssQ, setSsQ] = useState('')
  const [luQ, setLuQ] = useState('')
  const [gbsQ, setGbsQ] = useState('')
  const [fileQ, setFileQ] = useState('')

  // Sunday Service form
  const [ssDate, setSsDate] = useState('')
  const [ssTitle, setSsTitle] = useState('')
  const [ssSpeaker, setSsSpeaker] = useState('')
  const [ssBranch, setSsBranch] = useState<Branch>('All Branches')
  const [ssYt, setSsYt] = useState('')
  const [ssFile, setSsFile] = useState<File | null>(null)

  // Lineup form
  const [luDate, setLuDate] = useState('')
  const [luTheme, setLuTheme] = useState('')
  const [lu, setLu] = useState<Record<string, string>>({})

  // GBS form
  const [gbsDate, setGbsDate] = useState('')
  const [gbsTopic, setGbsTopic] = useState('')
  const [gbsFac, setGbsFac] = useState('')
  const [gbsBranch, setGbsBranch] = useState<Branch>('All Branches')
  const [gbsLink, setGbsLink] = useState('')
  const [gbsNotes, setGbsNotes] = useState('')
  const [gbsFile, setGbsFile] = useState<File | null>(null)

  const showToast = (msg: string, type: 'success' | 'error' = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const fetchSS = useCallback(async (q = '') => {
    const res = await fetch(`/api/sunday-service?q=${encodeURIComponent(q)}`)
    const data = await res.json()
    setSsEntries(Array.isArray(data) ? data : [])
  }, [])

  const fetchLU = useCallback(async (q = '') => {
    const res = await fetch(`/api/lineup?q=${encodeURIComponent(q)}`)
    const data = await res.json()
    setLuEntries(Array.isArray(data) ? data : [])
  }, [])

  const fetchGBS = useCallback(async (q = '') => {
    const res = await fetch(`/api/gbs?q=${encodeURIComponent(q)}`)
    const data = await res.json()
    setGbsEntries(Array.isArray(data) ? data : [])
  }, [])

  const fetchFiles = useCallback(async () => {
    const res = await fetch('/api/files')
    const data = await res.json()
    setFiles(Array.isArray(data) ? data : [])
  }, [])

  useEffect(() => { fetchSS(); fetchLU(); fetchGBS(); fetchFiles() }, [fetchSS, fetchLU, fetchGBS, fetchFiles])

  useEffect(() => { const t = setTimeout(() => fetchSS(ssQ), 300); return () => clearTimeout(t) }, [ssQ, fetchSS])
  useEffect(() => { const t = setTimeout(() => fetchLU(luQ), 300); return () => clearTimeout(t) }, [luQ, fetchLU])
  useEffect(() => { const t = setTimeout(() => fetchGBS(gbsQ), 300); return () => clearTimeout(t) }, [gbsQ, fetchGBS])

  const luField = (key: string) => lu[key] || ''
  const setLuField = (key: string, val: string) => setLu(prev => ({ ...prev, [key]: val }))

  async function saveSSEntry() {
    if (!ssDate || !ssTitle || !ssYt) { showToast('Date, sermon title, and YouTube link are required.', 'error'); return }
    setLoading(true)
    const fd = new FormData()
    fd.append('service_date', ssDate)
    fd.append('sermon_title', ssTitle)
    fd.append('speaker', ssSpeaker)
    fd.append('branch', ssBranch)
    fd.append('youtube_link', ssYt)
    if (ssFile) fd.append('file', ssFile)
    const res = await fetch('/api/sunday-service', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.error) { showToast(data.error, 'error') } else {
      showToast('Sunday service entry saved.')
      setSsDate(''); setSsTitle(''); setSsSpeaker(''); setSsBranch('All Branches'); setSsYt(''); setSsFile(null)
      fetchSS(); fetchFiles()
    }
    setLoading(false)
  }

  async function saveLUEntry() {
    if (!luDate) { showToast('Lineup date is required.', 'error'); return }
    setLoading(true)
    const body = { lineup_date: luDate, theme: luTheme, ...Object.fromEntries(Object.entries(lu).map(([k, v]) => [k, v || null])) }
    const res = await fetch('/api/lineup', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const data = await res.json()
    if (data.error) { showToast(data.error, 'error') } else {
      showToast('Branch lineup saved.')
      setLuDate(''); setLuTheme(''); setLu({})
      fetchLU()
    }
    setLoading(false)
  }

  async function saveGBSEntry() {
    if (!gbsDate || !gbsTopic || !gbsLink) { showToast('Date, topic, and GBS link are required.', 'error'); return }
    setLoading(true)
    const fd = new FormData()
    fd.append('session_date', gbsDate)
    fd.append('topic', gbsTopic)
    fd.append('facilitator', gbsFac)
    fd.append('branch', gbsBranch)
    fd.append('gbs_link', gbsLink)
    fd.append('notes', gbsNotes)
    if (gbsFile) fd.append('file', gbsFile)
    const res = await fetch('/api/gbs', { method: 'POST', body: fd })
    const data = await res.json()
    if (data.error) { showToast(data.error, 'error') } else {
      showToast('GBS session saved.')
      setGbsDate(''); setGbsTopic(''); setGbsFac(''); setGbsBranch('All Branches'); setGbsLink(''); setGbsNotes(''); setGbsFile(null)
      fetchGBS(); fetchFiles()
    }
    setLoading(false)
  }

  async function deleteEntry(type: 'sunday-service' | 'lineup' | 'gbs', id: number) {
    if (!confirm('Remove this entry?')) return
    await fetch(`/api/${type}?id=${id}`, { method: 'DELETE' })
    showToast('Entry removed.')
    if (type === 'sunday-service') { fetchSS(); fetchFiles() }
    else if (type === 'lineup') fetchLU()
    else { fetchGBS(); fetchFiles() }
  }

  const branchRoles = [
    ['worship_leader', 'Worship Leader'],
    ['praise_worship', 'Praise & Worship'],
    ['speaker', 'Speaker'],
    ['mc', 'MC / Host'],
    ['tech', 'Tech / Media'],
    ['usher', 'Usher / Welcome'],
  ]

  const filteredFiles = files.filter(f =>
    !fileQ || (f.filename + f.title + f.type + f.date).toLowerCase().includes(fileQ.toLowerCase())
  )

  return (
    <div className={styles.page}>
      {/* Header */}
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <div className={styles.headerLogo}>✝</div>
          <div>
            <h1 className={styles.headerTitle}>JCTGBTG Cavite</h1>
            <p className={styles.headerSub}>Church Resource Management &bull; Imus &bull; Silang &bull; Mendez</p>
          </div>
          <div className={styles.headerStats}>
            <div className={styles.statPill}><span>{ssEntries.length}</span> Services</div>
            <div className={styles.statPill}><span>{luEntries.length}</span> Lineups</div>
            <div className={styles.statPill}><span>{gbsEntries.length}</span> GBS</div>
            <div className={styles.statPill}><span>{files.length}</span> Files</div>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        {/* Tabs */}
        <nav className={styles.tabs}>
          {(['sunday', 'lineup', 'gbs', 'files'] as ActiveTab[]).map(t => (
            <button key={t} className={`${styles.tab} ${tab === t ? styles.tabActive : ''}`} onClick={() => setTab(t)}>
              {t === 'sunday' && '⛪ Sunday Service'}
              {t === 'lineup' && '📋 Branch Lineup'}
              {t === 'gbs' && '📖 GBS'}
              {t === 'files' && '📁 Uploaded Files'}
            </button>
          ))}
        </nav>

        {/* SUNDAY SERVICE */}
        {tab === 'sunday' && (
          <div className={styles.panel}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}><span className={styles.badge} style={{ background: '#D6EAF8', color: '#1B4F72' }}>New Entry</span> Add Sunday Service</h2>
              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup}>
                  <label>Service Date <span className={styles.req}>*</span></label>
                  <input type="date" value={ssDate} onChange={e => setSsDate(e.target.value)} />
                </div>
                <div className={styles.fieldGroup}>
                  <label>Sermon Title <span className={styles.req}>*</span></label>
                  <input type="text" placeholder="e.g. Walking in Faith" value={ssTitle} onChange={e => setSsTitle(e.target.value)} />
                </div>
              </div>
              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup}>
                  <label>Speaker / Pastor</label>
                  <input type="text" placeholder="Pastor name" value={ssSpeaker} onChange={e => setSsSpeaker(e.target.value)} />
                </div>
                <div className={styles.fieldGroup}>
                  <label>Branch</label>
                  <select value={ssBranch} onChange={e => setSsBranch(e.target.value as Branch)}>
                    <option>All Branches</option>
                    <option>Imus</option><option>Silang</option><option>Mendez</option>
                  </select>
                </div>
              </div>
              <div className={styles.fieldGroup} style={{ marginBottom: '1rem' }}>
                <label>YouTube Link <span className={styles.req}>*</span></label>
                <input type="url" placeholder="https://youtube.com/watch?v=..." value={ssYt} onChange={e => setSsYt(e.target.value)} />
              </div>
              <div className={styles.fieldGroup}>
                <label>Upload Sunday Service PowerPoint (.pptx / .ppt)</label>
                <label className={styles.uploadZone}>
                  <div className={styles.uploadIcon}>📄</div>
                  <div className={styles.uploadText}>{ssFile ? ssFile.name : 'Click to select PowerPoint file'}</div>
                  <input type="file" accept=".ppt,.pptx" style={{ display: 'none' }} onChange={e => setSsFile(e.target.files?.[0] || null)} />
                </label>
              </div>
              <div className={styles.btnRow}>
                <button className={styles.btn} onClick={() => { setSsDate(''); setSsTitle(''); setSsSpeaker(''); setSsBranch('All Branches'); setSsYt(''); setSsFile(null) }}>Clear</button>
                <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveSSEntry} disabled={loading}>{loading ? 'Saving...' : 'Save Entry'}</button>
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>Sunday Service Records</h2>
                <input className={styles.searchBar} type="text" placeholder="Search by title, speaker, branch..." value={ssQ} onChange={e => setSsQ(e.target.value)} />
              </div>
              {ssEntries.length === 0 ? (
                <div className={styles.empty}>⛪ No Sunday service entries yet.</div>
              ) : ssEntries.map(e => (
                <div key={e.id} className={styles.entryItem}>
                  <div className={styles.entryMeta}>
                    <strong>{e.sermon_title}</strong>
                    <span>{fmtDate(e.service_date)}{e.speaker ? ` · ${e.speaker}` : ''}{e.branch ? ` · ${e.branch}` : ''}{e.ppt_filename ? ` · 📄 ${e.ppt_filename}` : ''}</span>
                  </div>
                  <div className={styles.entryActions}>
                    <span className={styles.badge} style={{ background: '#D6EAF8', color: '#1B4F72', fontSize: '11px' }}>{e.branch}</span>
                    {e.ppt_url && <a href={e.ppt_url} target="_blank" rel="noopener noreferrer"><button className={styles.btnSm}>⬇ PPT</button></a>}
                    <a href={e.youtube_link} target="_blank" rel="noopener noreferrer"><button className={styles.btnSm}>▶ Watch</button></a>
                    <button className={`${styles.btnSm} ${styles.btnDanger}`} onClick={() => deleteEntry('sunday-service', e.id)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* LINEUP */}
        {tab === 'lineup' && (
          <div className={styles.panel}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}><span className={styles.badge} style={{ background: '#D8F3DC', color: '#2D6A4F' }}>New Entry</span> Add Branch Lineup</h2>
              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup}>
                  <label>Sunday Date <span className={styles.req}>*</span></label>
                  <input type="date" value={luDate} onChange={e => setLuDate(e.target.value)} />
                </div>
                <div className={styles.fieldGroup}>
                  <label>Theme / Series</label>
                  <input type="text" placeholder="e.g. Living with Purpose" value={luTheme} onChange={e => setLuTheme(e.target.value)} />
                </div>
              </div>
              <div className={styles.divider} />
              <div className={styles.lineupGrid}>
                {(['imus', 'silang', 'mendez'] as const).map(branch => (
                  <div key={branch} className={styles.branchCard}>
                    <h3 className={styles.branchTitle}>📍 {branch.charAt(0).toUpperCase() + branch.slice(1)}</h3>
                    {branchRoles.map(([key, label]) => (
                      <div key={key} className={styles.roleRow}>
                        <label>{label}</label>
                        <input type="text" placeholder="Name" value={luField(`${branch}_${key}`)} onChange={e => setLuField(`${branch}_${key}`, e.target.value)} />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
              <div className={styles.btnRow}>
                <button className={styles.btn} onClick={() => { setLuDate(''); setLuTheme(''); setLu({}) }}>Clear</button>
                <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveLUEntry} disabled={loading}>{loading ? 'Saving...' : 'Save Lineup'}</button>
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>Saved Lineups</h2>
                <input className={styles.searchBar} type="text" placeholder="Search by theme, speaker..." value={luQ} onChange={e => setLuQ(e.target.value)} />
              </div>
              {luEntries.length === 0 ? (
                <div className={styles.empty}>📋 No lineups saved yet.</div>
              ) : luEntries.map(e => {
                const speakers = [e.imus_speaker && `Imus: ${e.imus_speaker}`, e.silang_speaker && `Silang: ${e.silang_speaker}`, e.mendez_speaker && `Mendez: ${e.mendez_speaker}`].filter(Boolean).join(' · ')
                return (
                  <div key={e.id} className={styles.entryItem}>
                    <div className={styles.entryMeta}>
                      <strong>{e.theme || `Lineup — ${fmtDate(e.lineup_date)}`}</strong>
                      <span>{fmtDate(e.lineup_date)}{speakers ? ` · ${speakers}` : ''}</span>
                    </div>
                    <div className={styles.entryActions}>
                      <button className={styles.btnSm} onClick={() => setModal(e)}>View All</button>
                      <button className={`${styles.btnSm} ${styles.btnDanger}`} onClick={() => deleteEntry('lineup', e.id)}>Remove</button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* GBS */}
        {tab === 'gbs' && (
          <div className={styles.panel}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}><span className={styles.badge} style={{ background: '#FFF3CD', color: '#7D4E00' }}>New Entry</span> Add GBS Session</h2>
              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup}>
                  <label>Session Date <span className={styles.req}>*</span></label>
                  <input type="date" value={gbsDate} onChange={e => setGbsDate(e.target.value)} />
                </div>
                <div className={styles.fieldGroup}>
                  <label>Topic / Title <span className={styles.req}>*</span></label>
                  <input type="text" placeholder="e.g. Foundations of Prayer" value={gbsTopic} onChange={e => setGbsTopic(e.target.value)} />
                </div>
              </div>
              <div className={styles.fieldRow}>
                <div className={styles.fieldGroup}>
                  <label>Facilitator</label>
                  <input type="text" placeholder="Name" value={gbsFac} onChange={e => setGbsFac(e.target.value)} />
                </div>
                <div className={styles.fieldGroup}>
                  <label>Branch</label>
                  <select value={gbsBranch} onChange={e => setGbsBranch(e.target.value as Branch)}>
                    <option>All Branches</option>
                    <option>Imus</option><option>Silang</option><option>Mendez</option>
                  </select>
                </div>
              </div>
              <div className={styles.fieldGroup} style={{ marginBottom: '1rem' }}>
                <label>GBS Link (Zoom / Google Meet / YouTube) <span className={styles.req}>*</span></label>
                <input type="url" placeholder="https://..." value={gbsLink} onChange={e => setGbsLink(e.target.value)} />
              </div>
              <div className={styles.fieldGroup} style={{ marginBottom: '1rem' }}>
                <label>Notes / Scripture Reference</label>
                <textarea placeholder="Optional notes..." value={gbsNotes} onChange={e => setGbsNotes(e.target.value)} rows={3} />
              </div>
              <div className={styles.fieldGroup}>
                <label>Upload GBS PowerPoint (.pptx / .ppt)</label>
                <label className={styles.uploadZone}>
                  <div className={styles.uploadIcon}>📄</div>
                  <div className={styles.uploadText}>{gbsFile ? gbsFile.name : 'Click to select PowerPoint file'}</div>
                  <input type="file" accept=".ppt,.pptx" style={{ display: 'none' }} onChange={e => setGbsFile(e.target.files?.[0] || null)} />
                </label>
              </div>
              <div className={styles.btnRow}>
                <button className={styles.btn} onClick={() => { setGbsDate(''); setGbsTopic(''); setGbsFac(''); setGbsBranch('All Branches'); setGbsLink(''); setGbsNotes(''); setGbsFile(null) }}>Clear</button>
                <button className={`${styles.btn} ${styles.btnPrimary}`} onClick={saveGBSEntry} disabled={loading}>{loading ? 'Saving...' : 'Save Session'}</button>
              </div>
            </div>

            <div className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 className={styles.cardTitle}>GBS Session Records</h2>
                <input className={styles.searchBar} type="text" placeholder="Search by topic, facilitator..." value={gbsQ} onChange={e => setGbsQ(e.target.value)} />
              </div>
              {gbsEntries.length === 0 ? (
                <div className={styles.empty}>📖 No GBS sessions yet.</div>
              ) : gbsEntries.map(e => (
                <div key={e.id} className={styles.entryItem}>
                  <div className={styles.entryMeta}>
                    <strong>{e.topic}</strong>
                    <span>{fmtDate(e.session_date)}{e.facilitator ? ` · ${e.facilitator}` : ''}{e.branch ? ` · ${e.branch}` : ''}{e.ppt_filename ? ` · 📄 ${e.ppt_filename}` : ''}</span>
                  </div>
                  <div className={styles.entryActions}>
                    <span className={styles.badge} style={{ background: '#FFF3CD', color: '#7D4E00', fontSize: '11px' }}>GBS</span>
                    {e.ppt_url && <a href={e.ppt_url} target="_blank" rel="noopener noreferrer"><button className={styles.btnSm}>⬇ PPT</button></a>}
                    <a href={e.gbs_link} target="_blank" rel="noopener noreferrer"><button className={styles.btnSm}>🔗 Join</button></a>
                    <button className={`${styles.btnSm} ${styles.btnDanger}`} onClick={() => deleteEntry('gbs', e.id)}>Remove</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FILES */}
        {tab === 'files' && (
          <div className={styles.panel}>
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>All Uploaded Files</h2>
              <input className={styles.searchBar} style={{ marginBottom: '1rem', width: '100%' }} type="text" placeholder="Search by filename, title, type..." value={fileQ} onChange={e => setFileQ(e.target.value)} />
              {filteredFiles.length === 0 ? (
                <div className={styles.empty}>📁 No files uploaded yet.</div>
              ) : (
                <table className={styles.filesTable}>
                  <thead>
                    <tr>
                      <th>File Name</th>
                      <th>Entry Title</th>
                      <th>Type</th>
                      <th>Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredFiles.map(f => (
                      <tr key={`${f.type}-${f.id}`}>
                        <td>📄 {f.filename}</td>
                        <td style={{ color: 'var(--text-secondary)' }}>{f.title}</td>
                        <td><span className={styles.badge} style={f.type === 'GBS' ? { background: '#FFF3CD', color: '#7D4E00' } : { background: '#D6EAF8', color: '#1B4F72' }}>{f.type}</span></td>
                        <td style={{ color: 'var(--text-secondary)' }}>{fmtDate(f.date)}</td>
                        <td><a href={f.url} target="_blank" rel="noopener noreferrer"><button className={styles.btnSm}>⬇ Download</button></a></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}
      </main>

      {/* Lineup Modal */}
      {modal && (
        <div className={styles.modalBg} onClick={e => { if (e.target === e.currentTarget) setModal(null) }}>
          <div className={styles.modal}>
            <div className={styles.modalHeader}>
              <div>
                <h2 className={styles.modalTitle}>{modal.theme || 'Branch Lineup'}</h2>
                <p className={styles.modalDate}>{fmtDate(modal.lineup_date)}</p>
              </div>
              <button className={styles.modalClose} onClick={() => setModal(null)}>✕</button>
            </div>
            {(['imus', 'silang', 'mendez'] as const).map(branch => (
              <div key={branch} className={styles.modalSection}>
                <h3 className={styles.modalBranch}>📍 {branch.charAt(0).toUpperCase() + branch.slice(1)}</h3>
                {branchRoles.map(([key, label]) => {
                  const val = (modal as unknown as Record<string, unknown>)[`${branch}_${key}`] as string
                  return (
                    <div key={key} className={styles.modalRow}>
                      <span className={styles.modalLabel}>{label}</span>
                      <span className={styles.modalVal}>{val || '—'}</span>
                    </div>
                  )
                })}
              </div>
            ))}
            <div className={styles.btnRow} style={{ marginTop: '1.5rem' }}>
              <button className={styles.btn} onClick={() => setModal(null)}>Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`${styles.toast} ${toast.type === 'error' ? styles.toastError : ''}`}>
          {toast.type === 'success' ? '✓' : '!'} {toast.msg}
        </div>
      )}
    </div>
  )
}
