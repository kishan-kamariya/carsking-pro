import React from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, GitCompare, Trash2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { FALLBACK_CAR_IMAGE, formatINR, formatKM, titleCase } from '../utils/format';

export default function CompareModal() {
  const {
    compareList,
    compareOpen,
    setCompareOpen,
    removeFromCompare,
    clearCompare,
  } = useApp();

  if (compareList.length === 0) return null;

  const minPrice = Math.min(...compareList.map((v) => Number(v.price)));
  const minKm = Math.min(...compareList.map((v) => Number(v.kilometers_driven)));
  const maxYear = Math.max(...compareList.map((v) => Number(v.manufacturing_year)));
  const maxScore = Math.max(...compareList.map((v) => Number(v.inspection_score || 0)));

  const rows = [
    {
      label: 'Price',
      render: (v) => (
        <span style={{ fontWeight: 700, color: Number(v.price) === minPrice ? 'var(--emerald)' : 'inherit' }}>
          {formatINR(v.price, true)} {Number(v.price) === minPrice && compareList.length > 1 && '★'}
        </span>
      ),
    },
    {
      label: 'Est. Monthly EMI',
      render: (v) => (v.estimated_emi > 0 ? `${formatINR(v.estimated_emi)}/mo` : '—'),
    },
    {
      label: 'Year',
      render: (v) => (
        <span style={{ fontWeight: Number(v.manufacturing_year) === maxYear ? 700 : 400 }}>
          {v.manufacturing_year}
        </span>
      ),
    },
    {
      label: 'Kilometers',
      render: (v) => (
        <span style={{ color: Number(v.kilometers_driven) === minKm ? 'var(--emerald)' : 'inherit', fontWeight: 600 }}>
          {formatKM(v.kilometers_driven)}
        </span>
      ),
    },
    { label: 'Fuel Type', render: (v) => titleCase(v.fuel_type) },
    { label: 'Transmission', render: (v) => titleCase(v.transmission) },
    { label: 'Body Type', render: (v) => titleCase(v.body_type) },
    { label: 'Engine / Range', render: (v) => (v.fuel_type === 'electric' ? `${v.mileage_kmpl} km range` : `${v.engine_cc} cc`) },
    { label: 'Owners', render: (v) => `${v.owners_count} Owner${v.owners_count > 1 ? 's' : ''}` },
    { label: 'Seating', render: (v) => `${v.seating_capacity} Seats` },
    { label: 'City', render: (v) => v.city },
    {
      label: 'Inspection Score',
      render: (v) => (
        <span style={{ color: Number(v.inspection_score) === maxScore ? 'var(--emerald)' : 'inherit', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 5 }}>
          <CheckCircle2 size={14} /> {v.inspection_score}/100
        </span>
      ),
    },
  ];

  return (
    <>
      {!compareOpen && (
        <div className="compare-bar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <GitCompare size={18} color="var(--accent)" />
            <strong style={{ fontSize: 14 }}>Compare ({compareList.length}/3)</strong>
          </div>

          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {compareList.map((v) => (
              <span
                key={v.id}
                className="badge badge-neutral"
                style={{ textTransform: 'none', fontSize: 12, padding: '6px 10px', gap: 6 }}
              >
                {v.brand} {v.model}
                <button
                  onClick={() => removeFromCompare(v.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', color: 'var(--text-muted)' }}
                >
                  <X size={13} />
                </button>
              </span>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={() => setCompareOpen(true)}>
              Compare Now
            </button>
            <button className="btn btn-ghost btn-sm" onClick={clearCompare} title="Clear">
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      )}

      {compareOpen && (
        <div className="overlay" onClick={() => setCompareOpen(false)}>
          <div className="modal modal-xl" onClick={(e) => e.stopPropagation()} style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 22 }}>
              <div>
                <span className="eyebrow">Side-by-Side Matrix</span>
                <h2 style={{ fontSize: 26 }}>Vehicle Comparison</h2>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-secondary btn-sm" onClick={clearCompare}>
                  Clear All
                </button>
                <button className="btn btn-secondary btn-icon" onClick={() => setCompareOpen(false)}>
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ minWidth: 150 }}>Specification</th>
                    {compareList.map((v) => (
                      <th key={v.id} style={{ minWidth: 220, textTransform: 'none' }}>
                        <div style={{ position: 'relative', borderRadius: 12, overflow: 'hidden', marginBottom: 10, height: 120 }}>
                          <img
                            src={v.primary_image || v.image_url || FALLBACK_CAR_IMAGE}
                            alt={v.model}
                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                          />
                          <button
                            onClick={() => removeFromCompare(v.id)}
                            className="vehicle-fav-btn"
                            style={{ position: 'absolute', top: 6, right: 6, width: 28, height: 28 }}
                          >
                            <X size={13} />
                          </button>
                        </div>
                        <div style={{ fontSize: 15, fontWeight: 700, color: 'var(--text)' }}>
                          {v.brand} {v.model}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>
                          {v.variant}
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.label}>
                      <td style={{ color: 'var(--text-muted)', fontWeight: 600 }}>{row.label}</td>
                      {compareList.map((v) => (
                        <td key={v.id}>{row.render(v)}</td>
                      ))}
                    </tr>
                  ))}
                  <tr>
                    <td />
                    {compareList.map((v) => (
                      <td key={v.id}>
                        <Link
                          to={`/vehicles/${v.id}`}
                          className="btn btn-primary btn-sm"
                          style={{ width: '100%' }}
                          onClick={() => setCompareOpen(false)}
                        >
                          View Full Report
                        </Link>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
