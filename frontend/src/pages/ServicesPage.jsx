import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, ShieldCheck, Sparkles, Wrench, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatINR } from '../utils/format';

const CATEGORIES = [
  { id: 'all', label: 'All Services' },
  { id: 'maintenance', label: 'Maintenance' },
  { id: 'detailing', label: 'Detailing' },
  { id: 'inspection', label: 'Inspection' },
  { id: 'ac', label: 'AC & Electrical' },
  { id: 'wheels', label: 'Tyres & Alignment' },
  { id: 'scrap', label: 'Scrap Pickup' },
];

export default function ServicesPage() {
  const { user, isAuthenticated } = useAuth();
  const { showToast } = useApp();
  const navigate = useNavigate();

  const [packages, setPackages] = useState([]);
  const [category, setCategory] = useState('all');
  const [loading, setLoading] = useState(true);
  const [selectedPkg, setSelectedPkg] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [booking, setBooking] = useState({
    vehicle_brand: '',
    vehicle_model: '',
    vehicle_year: 2022,
    registration_number: '',
    fuel_type: 'petrol',
    city: 'Ahmedabad',
    address: '',
    preferred_date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    time_slot: '10:00 AM - 12:00 PM',
    pickup_required: true,
    notes: '',
  });

  useEffect(() => {
    setLoading(true);
    api
      .getServicePackages({ category: category === 'all' ? '' : category })
      .then((data) => setPackages(Array.isArray(data) ? data : data?.results || []))
      .catch((err) => showToast(err.message, 'error'))
      .finally(() => setLoading(false));
  }, [category, showToast]);

  const openBooking = (pkg) => {
    if (!isAuthenticated) {
      showToast('Please sign in to book a workshop service', 'info');
      navigate('/login');
      return;
    }
    setBooking((prev) => ({
      ...prev,
      city: user?.city || prev.city,
      address: user?.address || prev.address,
    }));
    setSelectedPkg(pkg);
  };

  const submitBooking = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.createServiceBooking({
        package: selectedPkg.id,
        ...booking,
      });
      showToast(`Service booked! Code: ${res.booking_code}`, 'success');
      setSelectedPkg(null);
      navigate('/dashboard?tab=bookings');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">
            <Wrench size={13} /> Certified Workshop Network
          </span>
          <h1>Auto Services & Detailing</h1>
          <p>
            Genuine OEM parts, master technicians, transparent fixed pricing, and complimentary doorstep
            pickup & drop across Gujarat.
          </p>

          <div style={{ display: 'flex', gap: 8, marginTop: 22, flexWrap: 'wrap' }}>
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                className={`btn btn-sm ${category === c.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setCategory(c.id)}
              >
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="container section-sm" style={{ paddingBottom: 80 }}>
        {loading ? (
          <div className="grid-3">
            {[1, 2, 3].map((n) => <div key={n} className="skeleton" style={{ height: 420 }} />)}
          </div>
        ) : (
          <div className="grid-3">
            {packages.map((pkg) => (
              <div key={pkg.id} className="card card-hover" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                <div style={{ position: 'relative', height: 185, background: 'var(--surface-2)' }}>
                  <img src={pkg.image_url} alt={pkg.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex', gap: 6 }}>
                    <span className="badge badge-blue">{pkg.category_display}</span>
                    {pkg.is_popular && (
                      <span className="badge badge-gold">
                        <Sparkles size={10} /> Popular
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ padding: 22, display: 'flex', flexDirection: 'column', flex: 1, gap: 14 }}>
                  <div>
                    <h3 style={{ fontSize: 19, marginBottom: 6 }}>{pkg.name}</h3>
                    <p style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>{pkg.summary}</p>
                  </div>

                  <div style={{ display: 'flex', gap: 14, fontSize: 12, color: 'var(--text-muted)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Clock size={14} /> {pkg.duration_label}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <ShieldCheck size={14} color="var(--emerald)" /> {pkg.warranty_label}
                    </span>
                  </div>

                  <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12, display: 'flex', flexDirection: 'column', gap: 6, flex: 1 }}>
                    {(pkg.includes || []).slice(0, 5).map((inc) => (
                      <div key={inc} style={{ fontSize: 12.5, display: 'flex', alignItems: 'center', gap: 7, color: 'var(--text-secondary)' }}>
                        <CheckCircle2 size={14} color="var(--emerald)" style={{ flexShrink: 0 }} />
                        <span>{inc}</span>
                      </div>
                    ))}
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontSize: 22, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif' }}>
                        {Number(pkg.price) === 0 ? 'FREE' : formatINR(pkg.price)}
                      </div>
                      {pkg.original_price && Number(pkg.original_price) > Number(pkg.price) && (
                        <div style={{ fontSize: 12, color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                          {formatINR(pkg.original_price)}
                        </div>
                      )}
                    </div>
                    <button className="btn btn-primary btn-sm" onClick={() => openBooking(pkg)}>
                      <Calendar size={14} /> Book Slot
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {selectedPkg && (
        <div className="overlay" onClick={() => setSelectedPkg(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} style={{ padding: 28 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 18 }}>
              <div>
                <span className="eyebrow">Instant Booking</span>
                <h2 style={{ fontSize: 23 }}>{selectedPkg.name}</h2>
                <span style={{ fontSize: 13.5, color: 'var(--accent)', fontWeight: 700 }}>
                  {Number(selectedPkg.price) === 0 ? 'Complimentary Pickup' : formatINR(selectedPkg.price)} • {selectedPkg.duration_label}
                </span>
              </div>
              <button className="btn btn-secondary btn-icon" onClick={() => setSelectedPkg(null)}>
                <X size={17} />
              </button>
            </div>

            <form onSubmit={submitBooking} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="grid-2" style={{ gap: 12 }}>
                <div className="field">
                  <label>Car Brand *</label>
                  <input className="input" required placeholder="e.g. Hyundai" value={booking.vehicle_brand} onChange={(e) => setBooking({ ...booking, vehicle_brand: e.target.value })} />
                </div>
                <div className="field">
                  <label>Car Model *</label>
                  <input className="input" required placeholder="e.g. Creta" value={booking.vehicle_model} onChange={(e) => setBooking({ ...booking, vehicle_model: e.target.value })} />
                </div>
                <div className="field">
                  <label>Year</label>
                  <input className="input" type="number" value={booking.vehicle_year} onChange={(e) => setBooking({ ...booking, vehicle_year: e.target.value })} />
                </div>
                <div className="field">
                  <label>Registration No.</label>
                  <input className="input" placeholder="GJ-01-XX-1234" value={booking.registration_number} onChange={(e) => setBooking({ ...booking, registration_number: e.target.value })} />
                </div>
                <div className="field">
                  <label>Preferred Date *</label>
                  <input className="input" type="date" required value={booking.preferred_date} onChange={(e) => setBooking({ ...booking, preferred_date: e.target.value })} />
                </div>
                <div className="field">
                  <label>Time Slot</label>
                  <select className="select" value={booking.time_slot} onChange={(e) => setBooking({ ...booking, time_slot: e.target.value })}>
                    <option>09:00 AM - 11:00 AM</option>
                    <option>10:00 AM - 12:00 PM</option>
                    <option>01:00 PM - 03:00 PM</option>
                    <option>04:00 PM - 06:00 PM</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label>City *</label>
                <input className="input" required value={booking.city} onChange={(e) => setBooking({ ...booking, city: e.target.value })} />
              </div>

              <div className="field">
                <label>Pickup Address</label>
                <textarea className="textarea" rows={2} style={{ minHeight: 68 }} value={booking.address} onChange={(e) => setBooking({ ...booking, address: e.target.value })} />
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13.5, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={booking.pickup_required}
                  onChange={(e) => setBooking({ ...booking, pickup_required: e.target.checked })}
                />
                Include complimentary doorstep pickup & drop
              </label>

              <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
                {submitting ? 'Confirming...' : 'Confirm Service Booking'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
