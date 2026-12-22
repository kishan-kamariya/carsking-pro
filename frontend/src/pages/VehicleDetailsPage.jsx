import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Eye,
  Fuel,
  Gauge,
  GitCompare,
  Heart,
  MapPin,
  Phone,
  Settings2,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import VehicleCard from '../components/VehicleCard';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  calculateEMI,
  FALLBACK_CAR_IMAGE,
  formatINR,
  formatKM,
  titleCase,
  VEHICLE_TYPE_LABELS,
} from '../utils/format';

export default function VehicleDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { compareList, toggleCompare, showToast } = useApp();

  const [vehicle, setVehicle] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState('');

  // EMI calculator state
  const [downPercent, setDownPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(9.2);
  const [tenureYears, setTenureYears] = useState(5);

  // Inquiry form state
  const [inquiry, setInquiry] = useState({
    name: '',
    email: '',
    phone: '',
    inquiry_type: 'test_drive',
    preferred_date: '',
    offer_amount: '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getVehicle(id)
      .then((data) => {
        if (!active) return;
        setVehicle(data);
        setActiveImage(data.primary_image || data.image_url || FALLBACK_CAR_IMAGE);
        api.incrementView(id).catch(() => {});
        api
          .getVehicles({ vehicle_type: data.vehicle_type, status: 'available' })
          .then((res) => {
            if (!active) return;
            const list = (res?.results || res || []).filter((v) => v.id !== data.id);
            setSimilar(list.slice(0, 3));
          })
          .catch(() => {});
      })
      .catch(() => {
        showToast('Vehicle not found', 'error');
        navigate('/buy-cars');
      })
      .finally(() => active && setLoading(false));

    return () => {
      active = false;
    };
  }, [id, navigate, showToast]);

  useEffect(() => {
    if (user) {
      setInquiry((prev) => ({
        ...prev,
        name: prev.name || user.full_name || user.username,
        email: prev.email || user.email || '',
        phone: prev.phone || user.phone || '',
      }));
    }
  }, [user]);

  const emiData = useMemo(() => {
    const price = Number(vehicle?.price || 0);
    const downPayment = Math.round((price * downPercent) / 100);
    const loanAmount = Math.max(0, price - downPayment);
    const calc = calculateEMI(loanAmount, interestRate, tenureYears * 12);
    return { downPayment, loanAmount, ...calc };
  }, [vehicle, downPercent, interestRate, tenureYears]);

  if (loading || !vehicle) {
    return (
      <div className="container section-sm">
        <div className="skeleton" style={{ height: 480 }} />
      </div>
    );
  }

  const galleryImages = [
    vehicle.primary_image || vehicle.image_url || FALLBACK_CAR_IMAGE,
    ...(vehicle.images || []).map((img) => img.url).filter(Boolean),
  ];

  const isCompared = compareList.some((v) => v.id === vehicle.id);
  const typeMeta = VEHICLE_TYPE_LABELS[vehicle.vehicle_type] || { label: titleCase(vehicle.vehicle_type), badge: 'badge-neutral' };

  const handleFavorite = async () => {
    if (!isAuthenticated) {
      showToast('Sign in to save vehicles', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = await api.toggleFavorite(vehicle.id);
      setVehicle((prev) => ({ ...prev, is_favorited: res.favorited }));
      showToast(res.favorited ? 'Saved to wishlist' : 'Removed from wishlist', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    showToast('Listing link copied to clipboard', 'info');
  };

  const handleInquirySubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await api.createInquiry({
        vehicle: vehicle.id,
        name: inquiry.name,
        email: inquiry.email,
        phone: inquiry.phone,
        inquiry_type: inquiry.inquiry_type,
        preferred_date: inquiry.preferred_date || null,
        offer_amount: inquiry.offer_amount ? Number(inquiry.offer_amount) : null,
        message: inquiry.message,
      });
      showToast('Request sent! Our specialist will reach out shortly.', 'success');
      setInquiry((prev) => ({ ...prev, message: '', offer_amount: '', preferred_date: '' }));
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setSending(false);
    }
  };

  const chartData = [
    { name: 'Principal Loan', value: emiData.loanAmount, color: '#3b82f6' },
    { name: 'Total Interest', value: emiData.totalInterest, color: '#ff4d42' },
  ];

  return (
    <div className="container section-sm" style={{ paddingBottom: 80 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
        <Link to="/buy-cars" className="btn btn-secondary btn-sm">
          <ArrowLeft size={15} /> Back to Marketplace
        </Link>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className={`btn btn-sm ${vehicle.is_favorited ? 'btn-primary' : 'btn-secondary'}`} onClick={handleFavorite}>
            <Heart size={15} fill={vehicle.is_favorited ? 'currentColor' : 'none'} />
            {vehicle.is_favorited ? 'Saved' : 'Save'}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={() => toggleCompare(vehicle)}>
            <GitCompare size={15} /> {isCompared ? 'Compared' : 'Compare'}
          </button>
          <button className="btn btn-secondary btn-sm" onClick={handleShare}>
            <Share2 size={15} /> Share
          </button>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 0.85fr)', gap: 28, alignItems: 'start' }} className="market-layout">
        {/* LEFT COLUMN */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Gallery */}
          <div className="card" style={{ overflow: 'hidden', padding: 14 }}>
            <div style={{ position: 'relative', borderRadius: 14, overflow: 'hidden', aspectRatio: '16/10', background: 'var(--surface-2)' }}>
              <img
                src={activeImage}
                alt={vehicle.display_name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                onError={(e) => {
                  e.currentTarget.src = FALLBACK_CAR_IMAGE;
                }}
              />
              <div style={{ position: 'absolute', top: 14, left: 14, display: 'flex', gap: 8 }}>
                <span className={`badge ${typeMeta.badge}`}>{typeMeta.label}</span>
                {vehicle.is_verified && (
                  <span className="badge badge-emerald">
                    <ShieldCheck size={12} /> {vehicle.inspection_score}/100 Verified
                  </span>
                )}
              </div>
              <div className="vehicle-score-pill" style={{ left: 'auto', right: 14 }}>
                <Eye size={13} /> {vehicle.views_count} views
              </div>
            </div>

            {galleryImages.length > 1 && (
              <div style={{ display: 'flex', gap: 10, marginTop: 12, overflowX: 'auto' }}>
                {galleryImages.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(img)}
                    style={{
                      width: 110,
                      height: 70,
                      borderRadius: 10,
                      overflow: 'hidden',
                      border: activeImage === img ? '2px solid var(--accent)' : '2px solid transparent',
                      padding: 0,
                      cursor: 'pointer',
                      flexShrink: 0,
                    }}
                  >
                    <img src={img} alt="thumb" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Overview & Specs */}
          <div className="card" style={{ padding: 28 }}>
            <h2 style={{ fontSize: 22, marginBottom: 12 }}>Vehicle Overview</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: 15, lineHeight: 1.7, marginBottom: 24 }}>
              {vehicle.description}
            </p>

            <div className="grid-3" style={{ gap: 14 }}>
              {[
                { icon: Calendar, label: 'Year', val: vehicle.manufacturing_year },
                { icon: Gauge, label: 'Kilometers', val: formatKM(vehicle.kilometers_driven) },
                { icon: Fuel, label: 'Fuel', val: titleCase(vehicle.fuel_type) },
                { icon: Settings2, label: 'Transmission', val: titleCase(vehicle.transmission) },
                { icon: Users, label: 'Ownership', val: `${vehicle.owners_count} Owner` },
                { icon: MapPin, label: 'Registration', val: vehicle.registration_number || vehicle.city },
                { icon: ShieldCheck, label: 'Insurance', val: vehicle.insurance_type || 'Comprehensive' },
                { icon: Gauge, label: vehicle.fuel_type === 'electric' ? 'Range' : 'Mileage', val: `${vehicle.mileage_kmpl} ${vehicle.fuel_type === 'electric' ? 'km' : 'km/l'}` },
                { icon: Settings2, label: 'Body Type', val: titleCase(vehicle.body_type) },
              ].map((spec) => {
                const Icon = spec.icon;
                return (
                  <div key={spec.label} style={{ background: 'var(--surface-2)', padding: 14, borderRadius: 12, border: '1px solid var(--border)' }}>
                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 5, marginBottom: 4 }}>
                      <Icon size={13} /> {spec.label}
                    </div>
                    <strong style={{ fontSize: 14 }}>{spec.val}</strong>
                  </div>
                );
              })}
            </div>

            {vehicle.features?.length > 0 && (
              <div style={{ marginTop: 26 }}>
                <h3 style={{ fontSize: 17, marginBottom: 12 }}>Key Highlights & Features</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                  {vehicle.features.map((f) => (
                    <span key={f} className="badge badge-neutral" style={{ padding: '7px 12px', textTransform: 'none', fontSize: 12.5 }}>
                      <CheckCircle2 size={13} color="var(--emerald)" /> {f}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* EMI Calculator */}
          {vehicle.vehicle_type !== 'scrap' && (
            <div className="card" style={{ padding: 28 }}>
              <span className="eyebrow">Instant Finance Planner</span>
              <h2 style={{ fontSize: 22, marginBottom: 20 }}>Interactive EMI Calculator</h2>
              <div className="grid-2" style={{ gap: 24, alignItems: 'center' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div className="field">
                    <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Down Payment ({downPercent}%)</span>
                      <strong>{formatINR(emiData.downPayment)}</strong>
                    </label>
                    <input type="range" min={10} max={70} step={5} value={downPercent} onChange={(e) => setDownPercent(Number(e.target.value))} />
                  </div>
                  <div className="field">
                    <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Interest Rate (p.a.)</span>
                      <strong>{interestRate.toFixed(1)}%</strong>
                    </label>
                    <input type="range" min={7} max={15} step={0.1} value={interestRate} onChange={(e) => setInterestRate(Number(e.target.value))} />
                  </div>
                  <div className="field">
                    <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Loan Tenure</span>
                      <strong>{tenureYears} Years</strong>
                    </label>
                    <input type="range" min={1} max={7} step={1} value={tenureYears} onChange={(e) => setTenureYears(Number(e.target.value))} />
                  </div>
                </div>

                <div style={{ textAlign: 'center' }}>
                  <div style={{ width: '100%', height: 180 }}>
                    <ResponsiveContainer>
                      <PieChart>
                        <Pie data={chartData} innerRadius={52} outerRadius={78} dataKey="value" paddingAngle={3}>
                          {chartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip formatter={(val) => formatINR(val)} />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Estimated Monthly EMI</div>
                  <div style={{ fontSize: 30, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: 'var(--accent)' }}>
                    {formatINR(emiData.emi)}/mo
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginTop: 4 }}>
                    Loan: {formatINR(emiData.loanAmount, true)} • Interest: {formatINR(emiData.totalInterest, true)}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT STICKY SIDEBAR */}
        <aside style={{ position: 'sticky', top: 96, display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div className="card" style={{ padding: 26 }}>
            <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              {vehicle.brand}
            </div>
            <h1 style={{ fontSize: 28, marginTop: 4 }}>{vehicle.model}</h1>
            <div style={{ color: 'var(--text-secondary)', fontSize: 14, marginBottom: 16 }}>
              {vehicle.variant} • {vehicle.city}, {vehicle.state}
            </div>

            <div style={{ padding: '16px 0', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)', marginBottom: 18 }}>
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {vehicle.vehicle_type === 'scrap' ? 'Estimated Scrap Payout' : 'All-Inclusive Price'}
              </div>
              <div style={{ fontSize: 34, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: 'var(--text)' }}>
                {formatINR(vehicle.price, true)}
              </div>
              {vehicle.vehicle_type !== 'scrap' && (
                <div style={{ fontSize: 13, color: 'var(--emerald)', fontWeight: 600 }}>
                  EMI from {formatINR(emiData.emi)}/mo • Zero Hidden Fees
                </div>
              )}
            </div>

            {vehicle.seller_info && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderRadius: 12, background: 'var(--surface-2)', marginBottom: 18 }}>
                <div>
                  <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Listed By</div>
                  <div style={{ fontWeight: 700, fontSize: 14, display: 'flex', alignItems: 'center', gap: 5 }}>
                    {vehicle.seller_info.full_name}
                    {vehicle.seller_info.is_verified && <ShieldCheck size={14} color="var(--emerald)" />}
                  </div>
                </div>
                <span className="badge badge-neutral">{titleCase(vehicle.seller_info.role)}</span>
              </div>
            )}

            <form onSubmit={handleInquirySubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <h3 style={{ fontSize: 16 }}>
                {vehicle.vehicle_type === 'scrap' ? 'Schedule Free Scrap Pickup' : 'Book Test Drive / Send Offer'}
              </h3>

              <select
                className="select"
                value={inquiry.inquiry_type}
                onChange={(e) => setInquiry({ ...inquiry, inquiry_type: e.target.value })}
              >
                <option value="test_drive">Book a Test Drive</option>
                <option value="callback">Request Specialist Callback</option>
                <option value="offer">Make a Price Offer</option>
                <option value="scrap_pickup">Schedule Scrap Pickup</option>
              </select>

              <input className="input" placeholder="Your full name" required value={inquiry.name} onChange={(e) => setInquiry({ ...inquiry, name: e.target.value })} />
              <div className="grid-2" style={{ gap: 10 }}>
                <input className="input" type="email" placeholder="Email" required value={inquiry.email} onChange={(e) => setInquiry({ ...inquiry, email: e.target.value })} />
                <input className="input" placeholder="Phone number" required value={inquiry.phone} onChange={(e) => setInquiry({ ...inquiry, phone: e.target.value })} />
              </div>

              {inquiry.inquiry_type === 'offer' ? (
                <input className="input" type="number" placeholder="Your offer amount (₹)" value={inquiry.offer_amount} onChange={(e) => setInquiry({ ...inquiry, offer_amount: e.target.value })} />
              ) : (
                <input className="input" type="date" value={inquiry.preferred_date} onChange={(e) => setInquiry({ ...inquiry, preferred_date: e.target.value })} />
              )}

              <textarea
                className="textarea"
                rows={2}
                style={{ minHeight: 70 }}
                placeholder="Any preferred time or questions?"
                value={inquiry.message}
                onChange={(e) => setInquiry({ ...inquiry, message: e.target.value })}
              />

              <button type="submit" className="btn btn-primary btn-lg" disabled={sending}>
                <Phone size={16} />
                {sending ? 'Sending...' : 'Confirm Request'}
              </button>
            </form>
          </div>
        </aside>
      </div>

      {similar.length > 0 && (
        <section style={{ marginTop: 64 }}>
          <h2 style={{ fontSize: 26, marginBottom: 22 }}>Similar Vehicles You May Like</h2>
          <div className="grid-3">
            {similar.map((car) => (
              <VehicleCard key={car.id} vehicle={car} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
