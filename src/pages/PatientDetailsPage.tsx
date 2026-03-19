import { memo, useEffect, useMemo, useState } from 'react'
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

function RiskLabel({ risk }: { risk: number }) {
  const bucket = getRiskBucket(risk)
  const label = bucket === 'high' ? 'High' : bucket === 'moderate' ? 'Moderate' : 'Low'
  const color = bucket === 'high' ? 'rgba(220,38,38,0.85)' : bucket === 'moderate' ? 'rgba(234,179,8,0.9)' : 'rgba(34,197,94,0.9)'
  return (
    <span style={{ fontWeight: 800, color }}>
      {label} ({Math.round(risk * 100)}%)
    </span>
  )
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
        <div className={`statusPill status_${p.status.replaceAll(' ', '_')}`}>
          {p.status}
        </div>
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
            <RiskLabel risk={p.readmissionRisk} />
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
        <div className={`statusPill status_${p.status.replaceAll(' ', '_')}`}>{p.status}</div>
      </div>
      <div className="patientRowCell">
        <RiskLabel risk={p.readmissionRisk} />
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

  const [loading, setLoading] = useState(true)
  const [uiError, setUiError] = useState<string | null>(null)
  const debouncedSearch = useDebouncedValue(search, 250)
  const [statusFilter, setStatusFilter] = useState<'all' | Patient['status']>('all')
  const [riskFilter, setRiskFilter] = useState<'all' | 'high' | 'moderate' | 'low'>('all')

  const [selected, setSelected] = useState<Patient | null>(null)
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const simulate = params.get('error')
    if (simulate === 'patients') {
      setUiError('Simulated patient module error (demo).')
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

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false)
        setSelected(null)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'grid', gap: 6 }}>
          <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.8px' }}>Patient Details</div>
          <div style={{ color: 'var(--text)', fontSize: 14 }}>
            View as grid or list with responsive layout and persisted preference.
          </div>
        </div>

        <div className="segmented" role="tablist" aria-label="Patient view mode">
          <button
            type="button"
            className={`segBtn ${viewMode === 'grid' ? 'active' : ''}`}
            onClick={() => setViewMode('grid')}
            aria-pressed={viewMode === 'grid'}
          >
            Grid
          </button>
          <button
            type="button"
            className={`segBtn ${viewMode === 'list' ? 'active' : ''}`}
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
          >
            List
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gap: 10 }}>
        <label className="field">
          <div className="fieldLabel">Search patients</div>
          <input
            className="input"
            value={search}
            placeholder="Search by name, MRN, condition, or status..."
            onChange={(e) => setSearch(e.target.value)}
          />
        </label>

        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <label className="field" style={{ flex: '1 1 200px' }}>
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

          <label className="field" style={{ flex: '1 1 200px' }}>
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
                onOpen={(p) => {
                  setSelected(p)
                  setDrawerOpen(true)
                }}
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
                onOpen={(p) => {
                  setSelected(p)
                  setDrawerOpen(true)
                }}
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
            setDrawerOpen(false)
            setSelected(null)
          }}
        >
          <div
            className="drawer"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'flex-start' }}>
              <div>
                <div className="drawerTitle">{selected.name}</div>
                <div style={{ color: 'var(--text)', fontSize: 13, fontWeight: 750, marginTop: 4 }}>
                  {selected.gender} • DOB {formatDate(selected.dob)} • MRN {selected.mrn}
                </div>
              </div>
              <button
                type="button"
                className="btn btnSecondary drawerClose"
                onClick={() => {
                  setDrawerOpen(false)
                  setSelected(null)
                }}
                aria-label="Close patient details"
              >
                Close
              </button>
            </div>

            <div style={{ display: 'grid', gap: 12, overflow: 'auto', paddingRight: 6 }}>
              <div className="drawerSection">
                <div style={{ fontWeight: 950, color: 'var(--text-h)' }}>Clinical Summary</div>
                <div style={{ display: 'grid', gap: 10, marginTop: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ color: 'var(--text)', fontWeight: 800 }}>Condition</div>
                    <div style={{ color: 'var(--text-h)', fontWeight: 850 }}>{selected.condition}</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ color: 'var(--text)', fontWeight: 800 }}>Status</div>
                    <div className={`statusPill status_${selected.status.replaceAll(' ', '_')}`}>{selected.status}</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ color: 'var(--text)', fontWeight: 800 }}>Bed</div>
                    <div style={{ color: 'var(--text-h)', fontWeight: 850 }}>{selected.bed ?? '—'}</div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ color: 'var(--text)', fontWeight: 800 }}>Last Visit</div>
                    <div style={{ color: 'var(--text-h)', fontWeight: 850 }}>{formatDate(selected.lastVisit)}</div>
                  </div>
                </div>
              </div>

              <div className="drawerSection">
                <div style={{ fontWeight: 950, color: 'var(--text-h)' }}>Readmission Risk</div>
                <div style={{ marginTop: 10, display: 'grid', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ color: 'var(--text)', fontWeight: 800 }}>Risk bucket</div>
                    <Badge
                      tone={
                        selected.readmissionRisk >= 0.6
                          ? 'bad'
                          : selected.readmissionRisk >= 0.3
                            ? 'warn'
                            : 'good'
                      }
                    >
                      {getRiskBucket(selected.readmissionRisk).toUpperCase()}
                    </Badge>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
                    <div style={{ color: 'var(--text)', fontWeight: 800 }}>Risk score</div>
                    <div style={{ color: 'var(--text-h)', fontWeight: 900 }}>
                      {Math.round(selected.readmissionRisk * 100)}%
                    </div>
                  </div>
                  <div style={{ color: 'var(--text)', fontSize: 13, fontWeight: 700 }}>
                    Treatment time: {selected.treatmentTimeDays} days. Use this risk segmentation to route care plans faster.
                  </div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center' }}>
              <div style={{ color: 'var(--text)', fontSize: 13, fontWeight: 700 }}>
                Tip: Press <b style={{ color: 'var(--text-h)' }}>Esc</b> to close.
              </div>
              <button
                type="button"
                className="btn btnPrimary"
                onClick={() => {
                  setDrawerOpen(false)
                  setSelected(null)
                }}
              >
                Done
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  )
}

