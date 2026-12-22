import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  Fuel,
  Gauge,
  GitCompare,
  Heart,
  MapPin,
  Settings2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  FALLBACK_CAR_IMAGE,
  formatINR,
  formatKM,
  titleCase,
  VEHICLE_TYPE_LABELS,
} from '../utils/format';

export default function VehicleCard({ vehicle, view = 'grid', onFavoriteToggle }) {
  const { compareList, toggleCompare } = useApp();
  const isCompared = compareList.some((v) => v.id === vehicle.id);
  const typeMeta = VEHICLE_TYPE_LABELS[vehicle.vehicle_type] || {
    label: titleCase(vehicle.vehicle_type),
    badge: 'badge-neutral',
  };

  const imgSrc = vehicle.primary_image || vehicle.image_url || FALLBACK_CAR_IMAGE;

  return (
    <article className={`card card-hover vehicle-card${view === 'list' ? ' vehicle-card-list' : ''}`}>
      <div className="vehicle-card-media">
        <Link to={`/vehicles/${vehicle.id}`} style={{ display: 'block', width: '100%', height: '100%' }}>
          <img
            src={imgSrc}
            alt={`${vehicle.brand} ${vehicle.model}`}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.src = FALLBACK_CAR_IMAGE;
            }}
          />
        </Link>

        <div className="vehicle-card-overlay-top">
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            <span className={`badge ${typeMeta.badge}`}>{typeMeta.label}</span>
            {vehicle.is_featured && (
              <span className="badge badge-gold">
                <Sparkles size={10} /> Featured
              </span>
            )}
          </div>

          {onFavoriteToggle && (
            <button
              className={`vehicle-fav-btn${vehicle.is_favorited ? ' active' : ''}`}
              onClick={() => onFavoriteToggle(vehicle)}
              title={vehicle.is_favorited ? 'Remove from saved' : 'Save vehicle'}
              aria-label="Toggle favorite"
            >
              <Heart size={16} fill={vehicle.is_favorited ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        {vehicle.is_verified && vehicle.vehicle_type !== 'scrap' && (
          <div className="vehicle-score-pill">
            <ShieldCheck size={13} color="var(--emerald)" />
            <span>{vehicle.inspection_score}/100 Verified</span>
          </div>
        )}
      </div>

      <div className="vehicle-card-body">
        <div>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 8,
              marginBottom: 4,
              fontSize: 12,
              color: 'var(--text-muted)',
            }}
          >
            <span style={{ color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              {vehicle.brand}
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <MapPin size={12} /> {vehicle.city}
            </span>
          </div>

          <Link to={`/vehicles/${vehicle.id}`}>
            <h3 className="vehicle-card-title">
              {vehicle.model} {vehicle.variant && <span style={{ color: 'var(--text-secondary)', fontWeight: 500, fontSize: 15 }}>• {vehicle.variant}</span>}
            </h3>
          </Link>
        </div>

        <div className="vehicle-card-specs">
          <span className="vehicle-spec-item">
            <Calendar size={14} color="var(--text-muted)" /> {vehicle.manufacturing_year}
          </span>
          <span className="vehicle-spec-item">
            <Gauge size={14} color="var(--text-muted)" /> {formatKM(vehicle.kilometers_driven)}
          </span>
          <span className="vehicle-spec-item">
            <Fuel size={14} color="var(--text-muted)" /> {titleCase(vehicle.fuel_type)}
          </span>
          <span className="vehicle-spec-item">
            <Settings2 size={14} color="var(--text-muted)" /> {titleCase(vehicle.transmission)}
          </span>
        </div>

        <div className="vehicle-card-price-row">
          <div>
            <div className="vehicle-price">{formatINR(vehicle.price, true)}</div>
            {vehicle.estimated_emi > 0 ? (
              <div className="vehicle-emi">EMI from {formatINR(vehicle.estimated_emi)}/mo</div>
            ) : (
              <div style={{ fontSize: 11.5, color: 'var(--gold)', fontWeight: 600 }}>
                Instant Scrap Quote
              </div>
            )}
          </div>

          <Link to={`/vehicles/${vehicle.id}`} className="btn btn-primary btn-sm">
            Details <ArrowUpRight size={14} />
          </Link>
        </div>

        <button
          className={`btn btn-sm ${isCompared ? 'btn-outline' : 'btn-secondary'}`}
          style={{
            width: '100%',
            borderColor: isCompared ? 'var(--emerald)' : undefined,
            color: isCompared ? 'var(--emerald)' : undefined,
          }}
          onClick={() => toggleCompare(vehicle)}
        >
          <GitCompare size={14} />
          {isCompared ? 'Added to Compare' : 'Compare Vehicle'}
        </button>
      </div>
    </article>
  );
}
