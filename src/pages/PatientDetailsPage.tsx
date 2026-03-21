import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { CheckCircle2, Clock, PlusCircle, X } from 'lucide-react'
import { ErrorBanner } from '../shared/ui/ErrorBanner'
import { EmptyState } from '../shared/ui/EmptyState'
import { Skeleton } from '../shared/ui/Skeleton'
import { Badge } from '../shared/ui/Badge'
import { usePatientStore } from '../entities/patient/patient.store'
import type { Patient } from '../entities/patient/patient.types'
import { useDebouncedValue } from '../shared/hooks/useDebouncedValue'

const formatDate = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
    })
  } catch {
    return iso
  }
}

function getRiskBucket(risk: number) {
  if (risk >= 0.6) return 'high'
  if (risk >= 0.3) return 'moderate'
  return 'low'
}

function RiskBadge({ risk }: { risk: number }) {
  const bucket = getRiskBucket(risk)
  const label = bucket === 'high' ? 'High' : bucket === 'moderate' ? 'Moderate' : 'Low'
  const color = bucket === 'high' ? '#DC2626' : bucket === 'moderate' ? '#F59E0B' : '#16A34A'
  return (
    <span style={{ fontWeight: 800, color, letterSpacing: '-0.2px' }}>
      {label} <span style={{ fontWeight: 850, opacity: 0.85 }}>({Math.round(risk * 100)}%)</span>
    </span>
  )
}

function StatusBadge({ status }: { status: Patient['status'] }) {
  return <span className={`statusPill status_${status.replaceAll(' ', '_')}`}>{status}</span>
}

function getDepartment(condition: string) {
  const c = condition.toLowerCase()
  if (/(copd|asthma|pneumonia)/.test(c)) return 'Pulmonology'
  if (/(heart|cardio|atrial fibrillation|acute coronary|congestive)/.test(c)) return 'Cardiology'
  if (/(diabetes)/.test(c)) return 'Endocrinology'
  if (/(kidney|renal)/.test(c)) return 'Nephrology'
  return 'General Medicine'
}

function getAttendingDoctor(condition: string) {
  const department = getDepartment(condition)
  const c = condition.toLowerCase()

  if (department === 'Pulmonology') {
    return { name: c.includes('copd') ? 'Dr. Sarah Thompson' : 'Dr. Michael Rivera', specialty: department }
  }
  if (department === 'Cardiology') {
    return { name: 'Dr. Emily Carter', specialty: department }
  }
  if (department === 'Nephrology') {
    return { name: 'Dr. Daniel Kim', specialty: department }
  }
  if (department === 'Endocrinology') {
    return { name: 'Dr. Sophia Nguyen', specialty: department }
  }

  return { name: 'Dr. William Brooks', specialty: department }
}

function getCarePlanTasks(p: Patient) {
  const bucket = getRiskBucket(p.readmissionRisk)
  const department = getDepartment(p.condition).toLowerCase()

  const base = [
    { id: 't1', label: 'Monitor oxygen levels', done: p.status === 'Discharged', subtext: 'Due now for high-risk patients', tone: (bucket === 'high' ? 'bad' : 'warn') as 'bad' | 'warn' },
    { id: 't2', label: 'Administer steroids', done: bucket !== 'high' && !department.includes('pulmon'), subtext: 'Due soon', tone: 'warn' as const },
    { id: 't3', label: 'Add Task', done: false, subtext: 'Customize based on unit protocol', tone: 'good' as const },
  ]

  // Make pulmonary vs cardiology/nephrology tasks feel more relevant.
  if (department.includes('cardiology')) {
    return [
      { id: 't1', label: 'Monitor vitals', done: p.status === 'Discharged', subtext: 'Trend BP and HR', tone: (bucket === 'high' ? 'bad' : 'warn') as 'bad' | 'warn' },
      { id: 't2', label: 'Review anticoagulation', done: false, subtext: 'Check adherence & interactions', tone: 'warn' as const },
      { id: 't3', label: 'Add Task', done: false, subtext: 'Create follow-ups for discharge readiness', tone: 'good' as const },
    ]
  }
  if (department.includes('nephrology')) {
    return [
      { id: 't1', label: 'Track renal labs', done: p.status === 'Discharged', subtext: 'Monitor creatinine & electrolytes', tone: (bucket === 'high' ? 'bad' : 'warn') as 'bad' | 'warn' },
      { id: 't2', label: 'Review fluid plan', done: false, subtext: 'Due soon', tone: 'warn' as const },
      { id: 't3', label: 'Add Task', done: false, subtext: 'Add dialysis follow-up if needed', tone: 'good' as const },
    ]
  }

  return base
}

function getMedications(p: Patient) {
  const c = p.condition.toLowerCase()
  if (c.includes('copd') || c.includes('asthma')) {
    return [
      { id: 'm1', name: 'Sulfate 2.5mg', sub: 'Oral • Scheduled', tone: 'warn' as const },
      { id: 'm2', name: 'Inhaler - Nasonex', sub: 'Inhaled • Daily', tone: 'good' as const },
      { id: 'm3', name: 'XIII. Losartan 50mg', sub: 'Oral • Nightly', tone: 'good' as const },
    ]
  }
  if (c.includes('diabetes')) {
    return [
      { id: 'm1', name: 'Metformin 500mg', sub: 'Oral • Twice daily', tone: 'good' as const },
      { id: 'm2', name: 'Glargine 10u', sub: 'SubQ • At bedtime', tone: 'warn' as const },
    ]
  }
  if (c.includes('kidney') || c.includes('renal')) {
    return [
      { id: 'm1', name: 'Erythropoietin', sub: 'Injection • Weekly', tone: 'warn' as const },
      { id: 'm2', name: 'Vitamin D supplement', sub: 'Oral • Daily', tone: 'good' as const },
    ]
  }
  // Default (keeps UI populated even with sparse patient data).
  return [
    { id: 'm1', name: 'Inhaler - Nasonex', sub: 'Inhaled • Daily', tone: 'good' as const },
    { id: 'm2', name: 'Amlodipine 5mg', sub: 'Oral • Morning', tone: 'warn' as const },
    { id: 'm3', name: 'Losartan 50mg', sub: 'Oral • Nightly', tone: 'good' as const },
  ]
}

function highlight(text: string, query: string) {
  const q = query.trim()
  if (!q) return text
  const lower = text.toLowerCase()
  const qLower = q.toLowerCase()
  const idx = lower.indexOf(qLower)
  if (idx < 0) return text

  const before = text.slice(0, idx)
  const mid = text.slice(idx, idx + q.length)
  const after = text.slice(idx + q.length)

  return (
    <>
      {before}
      <span className="mark">{mid}</span>
      {after}
    </>
  )
}

const PatientCard = memo(function PatientCard({
  p,
  query,
  onOpen,
}: {
  p: Patient
  query: string
  onOpen: (p: Patient) => void
}) {
  return (
    <div
      className="patientCard patientClickable"
      role="button"
      tabIndex={0}
      aria-label={`Open patient ${p.name} details`}
      onClick={() => onOpen(p)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onOpen(p)
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'grid', gap: 2 }}>
          <div className="patientName">{highlight(p.name, query)}</div>
          <div style={{ fontSize: 12, color: 'var(--text)' }}>
            {p.gender} • DOB {formatDate(p.dob)}
          </div>
        </div>
        <StatusBadge status={p.status} />
      </div>

      <div className="patientMeta">
        <div>
          <div className="metaKey">Condition</div>
          <div className="metaValue">{highlight(p.condition, query)}</div>
        </div>
        <div>
          <div className="metaKey">Last Visit</div>
          <div className="metaValue">{formatDate(p.lastVisit)}</div>
        </div>
        <div>
          <div className="metaKey">Bed</div>
          <div className="metaValue">{p.bed ?? '—'}</div>
        </div>
        <div>
          <div className="metaKey">Treatment</div>
          <div className="metaValue">{p.treatmentTimeDays} days</div>
        </div>
        <div>
          <div className="metaKey">Readmission Risk</div>
          <div className="metaValue">
            <RiskBadge risk={p.readmissionRisk} />
          </div>
        </div>
      </div>
    </div>
  )
})

const PatientRow = memo(function PatientRow({
  p,
  query,
  onOpen,
}: {
  p: Patient
  query: string
  onOpen: (p: Patient) => void
}) {
  return (
    <div
      className="patientRow patientClickable"
      role="button"
      tabIndex={0}
      aria-label={`Open patient ${p.name} details`}
      onClick={() => onOpen(p)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onOpen(p)
      }}
    >
      <div className="patientRowLeft">
        <div className="patientNameSm">{highlight(p.name, query)}</div>
        <div style={{ fontSize: 12, color: 'var(--text)' }}>{p.mrn}</div>
      </div>
      <div className="patientRowCell">{highlight(p.condition, query)}</div>
      <div className="patientRowCell">
        <StatusBadge status={p.status} />
      </div>
      <div className="patientRowCell">
        <RiskBadge risk={p.readmissionRisk} />
      </div>
    </div>
  )
})

export default function PatientDetailsPage() {
  const patients = usePatientStore((s) => s.patients)
  const viewMode = usePatientStore((s) => s.viewMode)
  const search = usePatientStore((s) => s.search)
  const setViewMode = usePatientStore((s) => s.setViewMode)
  const setSearch = usePatientStore((s) => s.setSearch)
  const selectedPatient = usePatientStore((s) => s.selectedPatient)
  const isDrawerOpen = usePatientStore((s) => s.isDrawerOpen)
  const openPatientDrawer = usePatientStore((s) => s.openPatientDrawer)
  const closePatientDrawer = usePatientStore((s) => s.closePatientDrawer)
  const setPatientStatus = usePatientStore((s) => s.setPatientStatus)

  const [searchParams, setSearchParams] = useSearchParams()

  // Local alias to reduce JSX churn (drawer logic lives here).
  const selected = selectedPatient
  const drawerOpen = isDrawerOpen

  const [loading, setLoading] = useState(true)
  const [uiError, setUiError] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search, 250)
  const [statusFilter, setStatusFilter] = useState<'all' | Patient['status']>('all')
  const [riskFilter, setRiskFilter] = useState<'all' | 'high' | 'moderate' | 'low'>('all')

  const [activeTab, setActiveTab] = useState<'overview' | 'timeline' | 'notes'>('overview')
  const [notesDraft, setNotesDraft] = useState('')
  const [dischargeOpen, setDischargeOpen] = useState(false)
  const [dischargeNote, setDischargeNote] = useState('')
  const drawerScrollRef = useRef<HTMLDivElement | null>(null)
  /** Last patientId we opened from the URL — avoids reopening when close clears store before query updates. */
  const urlPatientSyncedRef = useRef<string | null>(null)

  const handleClosePatientDrawer = useCallback(() => {
    setDischargeOpen(false)
    // Clear query first (then close store) so we rarely hit a stale ?patientId= + closed drawer.
    if (searchParams.get('patientId')) {
      const next = new URLSearchParams(searchParams)
      next.delete('patientId')
      setSearchParams(next, { replace: true })
    }
    closePatientDrawer()
  }, [closePatientDrawer, searchParams, setSearchParams])

  const handleOpenPatient = useCallback(
    (p: Patient) => {
      openPatientDrawer(p)
      setActiveTab('overview')
      setNotesDraft('')
      setDischargeOpen(false)
      setDischargeNote('')
      const next = new URLSearchParams(searchParams)
      next.set('patientId', p.id)
      setSearchParams(next, { replace: true })
    },
    [openPatientDrawer, searchParams, setSearchParams],
  )

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const simulate = params.get('error')
    if (simulate === 'patients') {
      window.setTimeout(() => {
        setUiError('Simulated patient module error (demo).')
      }, 0)
    }

    const t = window.setTimeout(() => setLoading(false), 550)
    return () => window.clearTimeout(t)
  }, [])

  const filtered = useMemo(() => {
    const q = debouncedSearch.trim().toLowerCase()

    return patients.filter((p) => {
      if (statusFilter !== 'all' && p.status !== statusFilter) return false

      const bucket = getRiskBucket(p.readmissionRisk)
      if (riskFilter !== 'all' && bucket !== riskFilter) return false

      if (!q) return true

      return (
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.condition.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q)
      )
    })
  }, [patients, debouncedSearch, statusFilter, riskFilter])

  const patientIdFromUrl = searchParams.get('patientId')

  useEffect(() => {
    if (loading) return

    if (!patientIdFromUrl) {
      urlPatientSyncedRef.current = null
      return
    }

    const p = patients.find((x) => x.id === patientIdFromUrl)
    if (!p) return

    if (selectedPatient?.id === patientIdFromUrl && isDrawerOpen) {
      urlPatientSyncedRef.current = patientIdFromUrl
      return
    }

    // Stale frame: drawer was closed but ?patientId= still present — do not reopen.
    if (!isDrawerOpen && !selectedPatient && urlPatientSyncedRef.current === patientIdFromUrl) {
      return
    }

    openPatientDrawer(p)
    setActiveTab('overview')
    urlPatientSyncedRef.current = patientIdFromUrl
  }, [
    patientIdFromUrl,
    loading,
    patients,
    openPatientDrawer,
    selectedPatient,
    isDrawerOpen,
  ])

  useEffect(() => {
    if (!isDrawerOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleClosePatientDrawer()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isDrawerOpen, handleClosePatientDrawer])

  useEffect(() => {
    if (!isDrawerOpen) return
    // Keep tabs stable when switching content to avoid "jumping".
    drawerScrollRef.current?.scrollTo({ top: 0 })
  }, [activeTab, isDrawerOpen])

  // Hide page scrollbar / block background scroll while drawer is open (only drawer should scroll).
  useEffect(() => {
    if (!drawerOpen) return
    const html = document.documentElement
    const body = document.body
    const prevHtmlOverflow = html.style.overflow
    const prevBodyOverflow = body.style.overflow
    html.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    return () => {
      html.style.overflow = prevHtmlOverflow
      body.style.overflow = prevBodyOverflow
    }
  }, [drawerOpen])

  return (
    <div className="patientsPage">
      <div className="patientsHeader">
        <div className="patientsHeaderLeft">
          <div className="patientsTitle">Patients</div>
          <div className="patientsSubtitle">Search, filter, and open a patient drawer for care workflow actions.</div>
        </div>

        <div className="patientsSegmented" role="tablist" aria-label="Patients view mode">
          <button
            type="button"
            className={`patientsSegBtn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
            aria-pressed={viewMode === 'grid'}
          >
            Grid
          </button>
          <button
            type="button"
            className={`patientsSegBtn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
          >
            List
          </button>
        </div>
      </div>

      <div className="patientsControls">
        <label className="field patientsSearchField">
          <div className="fieldLabel">Search patients</div>
          <input
            className="input"
            value={search}
            placeholder="Search by name, MRN, condition, or status..."
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        <div className="patientsFiltersRow">
          <label className="field patientsFilterField">
            <div className="fieldLabel">Status</div>
            <select
              className="select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | Patient['status'])}
              aria-label="Filter by patient status"
            >
              <option value="all">All</option>
              <option value="Admitted">Admitted</option>
              <option value="In Review">In Review</option>
              <option value="Discharged">Discharged</option>
            </select>
          </label>

          <label className="field patientsFilterField">
            <div className="fieldLabel">Risk</div>
            <select
              className="select"
              value={riskFilter}
              onChange={(e) => setRiskFilter(e.target.value as 'all' | 'high' | 'moderate' | 'low')}
              aria-label="Filter by readmission risk"
            >
              <option value="all">All</option>
              <option value="high">High</option>
              <option value="moderate">Moderate</option>
              <option value="low">Low</option>
            </select>
          </label>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'grid', gap: 12 }}>
          <Skeleton height={150} />
          <Skeleton height={150} />
          <Skeleton height={150} />
        </div>
      ) : null}

      {!loading && uiError ? <ErrorBanner message={uiError} /> : null}

      {!loading && filtered.length === 0 ? (
        <EmptyState
          title="No matching patients"
          description="Try a different search term or switch the view mode."
        />
      ) : null}

      {!loading && filtered.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="patientGrid" aria-label="Patients grid view">
            {filtered.map((p) => (
              <PatientCard
                key={p.id}
                p={p}
                query={debouncedSearch}
                onOpen={handleOpenPatient}
              />
            ))}
          </div>
        ) : (
          <div className="patientList" aria-label="Patients list view">
            <div className="patientListHeader" role="row">
              <div className="patientRowCellHeader">Patient</div>
              <div className="patientRowCellHeader">Condition</div>
              <div className="patientRowCellHeader">Status</div>
              <div className="patientRowCellHeader">Risk</div>
            </div>
            {filtered.map((p) => (
              <PatientRow
                key={p.id}
                p={p}
                query={debouncedSearch}
                onOpen={handleOpenPatient}
              />
            ))}
          </div>
        )
      ) : null}

      {drawerOpen && selected ? (
        <div
          className="drawerOverlay"
          role="dialog"
          aria-modal="true"
          aria-label={`Patient details for ${selected.name}`}
          onClick={() => {
            handleClosePatientDrawer()
          }}
        >
          <div
            className="drawer"
            onClick={(e) => e.stopPropagation()}
          >
              <div className="patientsDrawerHeader">
                <div className="patientsDrawerHeaderLeft">
                  <div
                    className="patientsDrawerAvatar"
                    aria-hidden="true"
                  >
                    {selected.name.trim().charAt(0).toUpperCase()}
                  </div>

                  <div>
                    <div className="drawerTitle">{selected.name}</div>
                    <div className="patientsDrawerSubtitle">
                      {selected.gender} • DOB {formatDate(selected.dob)} • MRN {selected.mrn}
                    </div>
                  </div>
                </div>

                <div className="patientsDrawerHeaderRight">
                  <StatusBadge status={selected.status} />
                  <button
                    type="button"
                    className="patientsDrawerCloseBtn"
                    onClick={() => {
                      handleClosePatientDrawer()
                    }}
                    aria-label="Close patient details"
                  >
                    <X size={18} />
                  </button>
                </div>
              </div>

            <div className="patientsDrawerTabs" role="tablist" aria-label="Patient details tabs">
              <button
                type="button"
                className={`patientsDrawerTab ${activeTab === 'overview' ? 'active' : ''}`}
                role="tab"
                aria-selected={activeTab === 'overview'}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button
                type="button"
                className={`patientsDrawerTab ${activeTab === 'timeline' ? 'active' : ''}`}
                role="tab"
                aria-selected={activeTab === 'timeline'}
                onClick={() => setActiveTab('timeline')}
              >
                Timeline
              </button>
              <button
                type="button"
                className={`patientsDrawerTab ${activeTab === 'notes' ? 'active' : ''}`}
                role="tab"
                aria-selected={activeTab === 'notes'}
                onClick={() => setActiveTab('notes')}
              >
                Notes
              </button>
            </div>

            <div
              ref={drawerScrollRef}
              className="patientsDrawerScroll"
              style={{ display: 'grid', gap: 12, paddingRight: 6 }}
            >
              {activeTab === 'overview' ? (
                <div style={{ display: 'grid', gap: 12 }}>
                  <div className="drawerSection">
                    <div style={{ fontWeight: 800, color: 'var(--text-h)' }}>Overview</div>

                    {(() => {
                      const department = getDepartment(selected.condition)
                      const attending = getAttendingDoctor(selected.condition)

                      return (
                        <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, minWidth: 0 }}>
                            <div style={{ color: 'var(--text)', fontWeight: 650 }}>Condition</div>
                            <div
                              style={{
                                color: 'var(--text-h)',
                                fontWeight: 700,
                                minWidth: 0,
                                overflowWrap: 'anywhere',
                              }}
                            >
                              {selected.condition}
                            </div>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, minWidth: 0 }}>
                            <div style={{ color: 'var(--text)', fontWeight: 650 }}>Department</div>
                            <div
                              style={{
                                color: 'var(--text-h)',
                                fontWeight: 700,
                                minWidth: 0,
                                overflowWrap: 'anywhere',
                              }}
                            >
                              {department}
                            </div>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start', minWidth: 0 }}>
                            <div style={{ color: 'var(--text)', fontWeight: 650 }}>Doctor</div>
                            <div style={{ display: 'grid', justifyItems: 'end', gap: 2, minWidth: 0 }}>
                              <div
                                style={{
                                  color: 'var(--text-h)',
                                  fontWeight: 700,
                                  textAlign: 'right',
                                  minWidth: 0,
                                  overflowWrap: 'anywhere',
                                }}
                              >
                                {attending.name}
                              </div>
                              <div style={{ color: 'var(--text)', fontSize: 12, fontWeight: 650 }}>{attending.specialty}</div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, minWidth: 0 }}>
                            <div style={{ color: 'var(--text)', fontWeight: 650 }}>Last Visit</div>
                            <div style={{ display: 'grid', justifyItems: 'end', gap: 6 }}>
                              <div style={{ color: 'var(--text-h)', fontWeight: 700 }}>{formatDate(selected.lastVisit)}</div>
                            </div>
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, minWidth: 0 }}>
                            <div style={{ color: 'var(--text)', fontWeight: 650 }}>Risk</div>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', minWidth: 0 }}>
                              <RiskBadge risk={selected.readmissionRisk} />
                            </div>
                          </div>
                        </div>
                      )
                    })()}
                  </div>

                  <div className="twoColGrid">
                    <div className="drawerSection">
                      <div
                        style={{
                          fontWeight: 800,
                          color: 'var(--text-h)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          gap: 12,
                          alignItems: 'center',
                        }}
                      >
                        <span>Care Plan</span>
                        <span
                          style={{
                            color: selected.status === 'Discharged' ? 'rgba(22,163,74,1)' : 'var(--text)',
                            whiteSpace: 'nowrap',
                            flexShrink: 0,
                          }}
                        >
                          {selected.status === 'Discharged' ? 'Completed' : 'Pending'}
                        </span>
                      </div>
                      <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>
                        {getCarePlanTasks(selected).map((t) => {
                          const isCompleted = t.done
                          const isAddTask = t.id === 't3'
                          const iconColor = isCompleted
                            ? '#16A34A'
                            : t.tone === 'bad'
                              ? '#DC2626'
                              : t.tone === 'warn'
                                ? '#F59E0B'
                                : '#7C3AED'

                          const IconComp = isAddTask ? PlusCircle : isCompleted ? CheckCircle2 : Clock
                          const statusText = isCompleted ? 'Completed' : 'Pending'

                          return (
                            <div
                              key={t.id}
                              style={{
                                display: 'flex',
                                gap: 10,
                                alignItems: 'flex-start',
                              }}
                            >
                              <div style={{ color: iconColor, marginTop: 2 }}>
                                <IconComp size={18} />
                              </div>
                              <div style={{ display: 'grid', gap: 2, minWidth: 0 }}>
                                <div style={{ color: 'var(--text-h)', fontWeight: 800 }}>{t.label}</div>
                                <div style={{ color: 'var(--text)', fontWeight: 650, fontSize: 13 }}>{t.subtext}</div>
                              </div>
                              <div style={{ marginLeft: 'auto', paddingTop: 2 }}>
                                <span
                                  style={{
                                    fontWeight: 800,
                                    color: iconColor,
                                    whiteSpace: 'nowrap',
                                    flexShrink: 0,
                                  }}
                                >
                                  {statusText}
                                </span>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </div>

                    <div className="drawerSection">
                      <div style={{ fontWeight: 800, color: 'var(--text-h)' }}>Medications</div>
                      <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>
                        {getMedications(selected).map((m) => (
                          <div key={m.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
                            <div style={{ display: 'grid', gap: 2 }}>
                              <div style={{ color: 'var(--text-h)', fontWeight: 800 }}>{m.name}</div>
                              <div style={{ color: 'var(--text)', fontWeight: 650, fontSize: 13 }}>{m.sub}</div>
                            </div>
                            <Badge tone={m.tone}>Active</Badge>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="patientsDrawerActionRow">
                    <button
                      type="button"
                      className="btn btnSuccess"
                      disabled={selected.status === 'Discharged'}
                      onClick={() => setDischargeOpen(true)}
                    >
                      Discharge
                    </button>
                  </div>
                </div>
              ) : null}

              {activeTab === 'timeline' ? (
                <div style={{ display: 'grid', gap: 12 }}>
                  <div className="drawerSection">
                    <div style={{ fontWeight: 800, color: 'var(--text-h)' }}>Timeline</div>
                    <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>
                      {(() => {
                        const lastVisit = new Date(selected.lastVisit)
                        const admission = new Date(lastVisit.getTime() - selected.treatmentTimeDays * 24 * 60 * 60 * 1000)
                        const nextReview = new Date(lastVisit.getTime() + 3 * 24 * 60 * 60 * 1000)
                        const department = getDepartment(selected.condition)

                        const items = [
                          {
                            id: 'tl1',
                            when: formatDate(admission.toISOString()),
                            title: 'Admitted',
                            detail: `Assigned to ${department}`,
                          },
                          {
                            id: 'tl2',
                            when: formatDate(selected.lastVisit),
                            title: 'Clinical review',
                            detail: `Readmission risk ${Math.round(selected.readmissionRisk * 100)}%`,
                          },
                          {
                            id: 'tl3',
                            when: formatDate(nextReview.toISOString()),
                            title: 'Next checkpoint',
                            detail: 'Care plan follow-up',
                          },
                        ]

                        return items.map((it) => (
                          <div
                            key={it.id}
                            style={{
                              border: '1px solid rgba(0,0,0,0.05)',
                              borderRadius: 14,
                              background: 'rgba(0,0,0,0.01)',
                              padding: 12,
                              display: 'grid',
                              gap: 4,
                            }}
                          >
                            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'baseline' }}>
                              <div style={{ color: 'var(--text-h)', fontWeight: 800 }}>{it.title}</div>
                              <div style={{ color: 'var(--text)', fontWeight: 700, fontSize: 12 }}>{it.when}</div>
                            </div>
                            <div style={{ color: 'var(--text)', fontWeight: 650, fontSize: 13 }}>{it.detail}</div>
                          </div>
                        ))
                      })()}
                    </div>
                  </div>
                </div>
              ) : null}

              {activeTab === 'notes' ? (
                <div style={{ display: 'grid', gap: 12 }}>
                  <div className="drawerSection">
                    <div style={{ fontWeight: 800, color: 'var(--text-h)' }}>Notes</div>
                    <div style={{ marginTop: 10, display: 'grid', gap: 10 }}>
                      <textarea
                        className="textarea"
                        value={notesDraft}
                        onChange={(e) => setNotesDraft(e.target.value)}
                        placeholder="Add clinical notes, discharge criteria, and follow-up instructions..."
                        aria-label="Patient notes"
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
                        <button type="button" className="btn btnSecondary" onClick={() => setNotesDraft('')}>
                          Clear
                        </button>
                        <button
                          type="button"
                          className="btn btnPrimary"
                          onClick={() => {
                            // UI-only demo behavior.
                            setNotesDraft((v) => v.trim().length ? v : 'Saved: (demo note)')
                          }}
                        >
                          Save
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ) : null}
            </div>

            {dischargeOpen ? (
              <div
                className="modalOverlay"
                role="dialog"
                aria-modal="true"
                aria-label="Confirm discharge"
                onClick={() => setDischargeOpen(false)}
              >
                <div className="modalCard" onClick={(e) => e.stopPropagation()}>
                  <div>
                    <div className="modalTitle">Confirm Discharge</div>
                    <div style={{ color: 'var(--text)', fontWeight: 650, fontSize: 13, marginTop: 4 }}>
                      Add discharge note (optional)
                    </div>
                  </div>

                  <textarea
                    className="textarea"
                    value={dischargeNote}
                    onChange={(e) => setDischargeNote(e.target.value)}
                    placeholder="Enter discharge note..."
                    aria-label="Discharge note"
                  />

                  <div className="modalActions">
                    <button type="button" className="btn btnSecondary" onClick={() => setDischargeOpen(false)}>
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="btn btnSuccess"
                      onClick={() => {
                        if (selected) setPatientStatus(selected.id, 'Discharged')
                        setDischargeOpen(false)
                      }}
                    >
                      Confirm
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  )
}

