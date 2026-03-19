import { memo, useEffect, useMemo, useState } from 'react'
import { ToggleSwitch } from '../shared/ui/ToggleSwitch'
import { ErrorBanner } from '../shared/ui/ErrorBanner'
import { EmptyState } from '../shared/ui/EmptyState'
import { Skeleton } from '../shared/ui/Skeleton'
import { usePatientStore } from '../entities/patient/patient.store'
import type { Patient } from '../entities/patient/patient.types'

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

function RiskLabel({ risk }: { risk: number }) {
  const label = risk >= 0.6 ? 'High' : risk >= 0.3 ? 'Moderate' : 'Low'
  const color =
    risk >= 0.6 ? 'rgba(220,38,38,0.85)' : risk >= 0.3 ? 'rgba(234,179,8,0.9)' : 'rgba(34,197,94,0.9)'
  return (
    <span style={{ fontWeight: 800, color }}>
      {label} ({Math.round(risk * 100)}%)
    </span>
  )
}

const PatientCard = memo(function PatientCard({ p }: { p: Patient }) {
  return (
    <div className="patientCard">
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'grid', gap: 2 }}>
          <div className="patientName">{p.name}</div>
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
          <div className="metaValue">{p.condition}</div>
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

const PatientRow = memo(function PatientRow({ p }: { p: Patient }) {
  return (
    <div className="patientRow">
      <div className="patientRowLeft">
        <div className="patientNameSm">{p.name}</div>
        <div style={{ fontSize: 12, color: 'var(--text)' }}>{p.mrn}</div>
      </div>
      <div className="patientRowCell">{p.condition}</div>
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
    const q = search.trim().toLowerCase()
    if (!q) return patients
    return patients.filter((p) => {
      return (
        p.name.toLowerCase().includes(q) ||
        p.mrn.toLowerCase().includes(q) ||
        p.condition.toLowerCase().includes(q) ||
        p.status.toLowerCase().includes(q)
      )
    })
  }, [patients, search])

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
        <div style={{ display: 'grid', gap: 6 }}>
          <div style={{ fontSize: 28, fontWeight: 900, letterSpacing: '-0.8px' }}>Patient Details</div>
          <div style={{ color: 'var(--text)', fontSize: 14 }}>
            View as grid or list with responsive layout and persisted preference.
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
          <ToggleSwitch
            checked={viewMode === 'list'}
            onChange={(checked) => setViewMode(checked ? 'list' : 'grid')}
            label={viewMode === 'grid' ? 'Grid' : 'List'}
          />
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
              <PatientCard key={p.id} p={p} />
            ))}
          </div>
        ) : (
          <div className="patientList" aria-label="Patients list view">
            {filtered.map((p) => (
              <PatientRow key={p.id} p={p} />
            ))}
          </div>
        )
      ) : null}
    </div>
  )
}

