import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Award,
  Calculator,
  Car,
  CheckCircle2,
  Gauge,
  Recycle,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  TrendingUp,
  Wrench,
  Zap,
} from 'lucide-react';
import VehicleCard from '../components/VehicleCard';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatINR } from '../utils/format';

const QUICK_BRANDS = ['BMW', 'Mercedes-Benz', 'Porsche', 'Hyundai', 'Tata', 'Toyota', 'Audi', 'MG'];

const TESTIMONIALS = [
  {
    name: 'Devansh Mehta',
    city: 'Ahmedabad',
    car: 'BMW 330i M Sport',
    quote: 'The 200-point report matched the car down to the millimeter. Got finance approved and keys delivered in 48 hours.',
  },
  {
    name: 'Priya Sharma',
    city: 'Surat',
    car: 'Honda City Hybrid',
    quote: 'Sold my old hatchback via instant valuation and upgraded to a hybrid seamlessly. Zero haggling, completely transparent.',
  },
  {
    name: 'Karan Joshi',
    city: 'Vadodara',
    car: 'Tata Harrier EV',
    quote: 'CarsKing feels like a modern digital dealership. From EV wallbox accessories to home servicing, everything lives in one hub.',
  },
];

export default function HomePage() {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useApp();

  const [featured, setFeatured] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  const [searchTab, setSearchTab] = useState('used');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCity, setSearchCity] = useState('all');

  useEffect(() => {
    let active = true;
    Promise.all([
      api.getFeaturedVehicles().catch(() => []),
      api.stats().catch(() => null),
    ]).then(([featData, statData]) => {
      if (!active) return;
      setFeatured(Array.isArray(featData) ? featData : featData?.results || []);
      setStats(statData);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTab !== 'all') params.set('vehicle_type', searchTab);
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (searchCity !== 'all') params.set('city', searchCity);
    navigate(`/buy-cars?${params.toString()}`);
  };

  const handleFavorite = async (vehicle) => {
    if (!isAuthenticated) {
      showToast('Sign in to save vehicles to your wishlist', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = await api.toggleFavorite(vehicle.id);
      setFeatured((prev) =>
        prev.map((v) => (v.id === vehicle.id ? { ...v, is_favorited: res.favorited } : v))
      );
      showToast(res.favorited ? 'Saved to wishlist' : 'Removed from wishlist', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const spotlight = featured[0];
  const totals = stats?.totals;

  return (
    <div>
      {/* HERO */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="container hero-grid">
          <div>
            <span className="eyebrow" style={{ color: '#ffb457' }}>
              <Sparkles size={13} /> Gujarat’s #1 Digital Automotive Ecosystem
            </span>
            <h1>
              Drive What <span className="gradient-text">Defines</span> You.
            </h1>
            <p className="hero-sub">
              Discover 200-point certified pre-owned luxury cars, brand-new EV launches, instant
              eco-scrap payouts, workshop servicing, and genuine accessories — engineered in one unified platform.
            </p>

            <form className="hero-search-panel" onSubmit={handleSearch}>
              <div className="hero-tabs">
                {[
                  { id: 'all', label: 'All Inventory' },
                  { id: 'used', label: 'Certified Used' },
                  { id: 'new', label: 'Brand New' },
                  { id: 'scrap', label: 'Eco Scrap' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`hero-tab${searchTab === tab.id ? ' active' : ''}`}
                    onClick={() => setSearchTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <div className="hero-search-row">
                <input
                  className="input"
                  placeholder="Search BMW, Creta, EV, Hybrid..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <select
                  className="select"
                  value={searchCity}
                  onChange={(e) => setSearchCity(e.target.value)}
                >
                  <option value="all">All Gujarat Cities</option>
                  <option value="Ahmedabad">Ahmedabad</option>
                  <option value="Surat">Surat</option>
                  <option value="Vadodara">Vadodara</option>
                  <option value="Rajkot">Rajkot</option>
                  <option value="Anand">Anand</option>
                </select>
                <button type="submit" className="btn btn-primary">
                  <Search size={16} /> Explore
                </button>
              </div>
            </form>

            <div className="hero-chips">
              <span style={{ fontSize: 12, color: '#94a3b8', alignSelf: 'center', marginRight: 4 }}>
                Trending:
              </span>
              {QUICK_BRANDS.map((brand) => (
                <button
                  key={brand}
                  type="button"
                  className="hero-chip"
                  onClick={() => navigate(`/buy-cars?brand=${encodeURIComponent(brand)}`)}
                >
                  {brand}
                </button>
              ))}
            </div>
          </div>

          {spotlight && (
            <div className="hero-spotlight">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span className="badge badge-gold">
                  <Award size={12} /> Showroom Spotlight
                </span>
                <span className="badge badge-emerald">{spotlight.inspection_score}/100 Score</span>
              </div>
              <div style={{ borderRadius: 14, overflow: 'hidden', height: 210, marginBottom: 16 }}>
                <img
                  src={spotlight.primary_image || spotlight.image_url}
                  alt={spotlight.model}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              </div>
              <div style={{ fontSize: 12, color: '#ff8577', fontWeight: 700, textTransform: 'uppercase' }}>
                {spotlight.brand} • {spotlight.manufacturing_year}
              </div>
              <h3 style={{ fontSize: 22, marginTop: 4, marginBottom: 10 }}>
                {spotlight.model} {spotlight.variant}
              </h3>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <div style={{ fontSize: 24, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif' }}>
                    {formatINR(spotlight.price, true)}
                  </div>
                  <div style={{ fontSize: 12, color: '#34d399' }}>
                    EMI from {formatINR(spotlight.estimated_emi)}/mo
                  </div>
                </div>
                <Link to={`/vehicles/${spotlight.id}`} className="btn btn-primary btn-sm">
                  Inspect <ArrowRight size={14} />
                </Link>
              </div>
              <div style={{ display: 'flex', gap: 14, fontSize: 12, color: '#cbd5e1', borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 12 }}>
                <span>{spotlight.city}</span>
                <span>•</span>
                <span>{spotlight.fuel_type.toUpperCase()}</span>
                <span>•</span>
                <span>{spotlight.transmission.toUpperCase()}</span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* LIVE STATS STRIP */}
      <section className="stats-strip">
        <div className="container">
          <div className="stats-strip-card">
            <div className="stat-item">
              <div className="stat-icon" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>
                <Car size={22} />
              </div>
              <div>
                <div className="stat-value">{totals ? totals.available_vehicles : '18'}+</div>
                <div className="stat-label">Live Verified Vehicles</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon" style={{ background: 'var(--emerald-soft)', color: 'var(--emerald)' }}>
                <ShieldCheck size={22} />
              </div>
              <div>
                <div className="stat-value">200-Pt</div>
                <div className="stat-label">Master Inspection Audit</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon" style={{ background: 'var(--gold-soft)', color: 'var(--gold)' }}>
                <TrendingUp size={22} />
              </div>
              <div>
                <div className="stat-value">
                  {totals ? formatINR(totals.total_inventory_value, true) : '₹6.2 Cr'}
                </div>
                <div className="stat-label">Live Inventory Value</div>
              </div>
            </div>
            <div className="stat-item">
              <div className="stat-icon" style={{ background: 'var(--blue-soft)', color: 'var(--blue)' }}>
                <Wrench size={22} />
              </div>
              <div>
                <div className="stat-value">
                  {totals ? `${totals.services} + ${totals.products}` : '18'}
                </div>
                <div className="stat-label">Services & Accessories</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ECOSYSTEM BENTO */}
      <section className="section">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Complete Platform</span>
              <h2>One Ecosystem. Every Mile Covered.</h2>
              <p>From your first purchase to scheduled ceramic detailing, EV accessories, and end-of-life recycling.</p>
            </div>
          </div>

          <div className="grid-3">
            {[
              {
                to: '/buy-cars?vehicle_type=used',
                icon: ShieldCheck,
                color: 'var(--blue)',
                bg: 'var(--blue-soft)',
                title: 'Certified Used Cars',
                desc: 'Accident-free pre-owned sedans, SUVs & luxury icons with 1-year warranty and instant RC transfer.',
              },
              {
                to: '/buy-cars?vehicle_type=new',
                icon: Zap,
                color: 'var(--emerald)',
                bg: 'var(--emerald-soft)',
                title: 'Brand New & EV Launches',
                desc: 'Priority showroom allocations for 2026 hybrids and long-range electric SUVs with wallbox setup.',
              },
              {
                to: '/sell-car?mode=scrap',
                icon: Recycle,
                color: 'var(--gold)',
                bg: 'var(--gold-soft)',
                title: 'Instant Eco-Scrap Recycling',
                desc: 'Free flatbed towing, instant bank payout, and official Government Certificate of Deposit (CD).',
              },
              {
                to: '/services',
                icon: Wrench,
                color: 'var(--purple)',
                bg: 'var(--purple-soft)',
                title: 'Workshop & Detailing',
                desc: 'Periodic maintenance, 9H ceramic coating, AC overhaul & doorstep pickup across 5 Gujarat cities.',
              },
              {
                to: '/store',
                icon: ShoppingBag,
                color: 'var(--accent)',
                bg: 'var(--accent-soft)',
                title: 'Genuine Accessories Store',
                desc: '4K AI dashcams, 7D leather mats, Brembo pads, EV chargers & detailing kits with GST invoicing.',
              },
              {
                to: '/calculator',
                icon: Calculator,
                color: 'var(--emerald)',
                bg: 'var(--emerald-soft)',
                title: 'Smart EMI & Fair Valuation',
                desc: 'Real-time amortization charts, used car market price estimator & scrap metal calculator.',
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.to}
                  className="card card-hover"
                  style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 14 }}
                >
                  <div
                    style={{
                      width: 50,
                      height: 50,
                      borderRadius: 14,
                      background: item.bg,
                      color: item.color,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon size={24} />
                  </div>
                  <h3 style={{ fontSize: 20 }}>{item.title}</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14, flex: 1 }}>{item.desc}</p>
                  <span style={{ color: item.color, fontSize: 13.5, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    Explore <ArrowRight size={14} />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED SHOWROOM */}
      <section className="section" style={{ background: 'var(--bg-elevated)', borderTop: '1px solid var(--border)', borderBottom: '1px solid var(--border)' }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Curated Arrivals</span>
              <h2>Featured Showroom Collection</h2>
              <p>Handpicked, low-mileage, verified listings ready for immediate test drives.</p>
            </div>
            <Link to="/buy-cars" className="btn btn-outline">
              View All Vehicles <ArrowRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="grid-3">
              {[1, 2, 3].map((n) => (
                <div key={n} className="skeleton" style={{ height: 390 }} />
              ))}
            </div>
          ) : (
            <div className="grid-3">
              {featured.slice(0, 6).map((car) => (
                <VehicleCard
                  key={car.id}
                  vehicle={car}
                  onFavoriteToggle={handleFavorite}
                />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 200-POINT INSPECTION + SELL BANNER */}
      <section className="section">
        <div className="container">
          <div className="grid-2" style={{ gap: 28, alignItems: 'stretch' }}>
            <div className="card" style={{ padding: 36, display: 'flex', flexDirection: 'column', gap: 18 }}>
              <span className="eyebrow">CarsKing Assurance</span>
              <h2 style={{ fontSize: 30 }}>Why Buyers Trust Our 200-Point Audit</h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: 14.5 }}>
                Every certified car undergoes electronic diagnostics, paint thickness scanning, chassis verification,
                and a highway road test before hitting our showroom.
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginTop: 6 }}>
                {[
                  { label: 'Engine & Transmission Health', score: 98 },
                  { label: 'Exterior Paint & Structural Integrity', score: 96 },
                  { label: 'OBD-II Electronics & ADAS Sensors', score: 99 },
                  { label: 'RC, Insurance & Challan Clearance', score: 100 },
                ].map((bar) => (
                  <div key={bar.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6 }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
                        <CheckCircle2 size={14} color="var(--emerald)" /> {bar.label}
                      </span>
                      <strong style={{ color: 'var(--emerald)' }}>{bar.score}%</strong>
                    </div>
                    <div style={{ height: 7, borderRadius: 99, background: 'var(--surface-2)', overflow: 'hidden' }}>
                      <div
                        style={{
                          width: `${bar.score}%`,
                          height: '100%',
                          borderRadius: 99,
                          background: 'linear-gradient(90deg, var(--emerald), #34d399)',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div
              className="card"
              style={{
                padding: 36,
                background:
                  'linear-gradient(135deg, rgba(255,77,66,0.18) 0%, rgba(18,27,40,0.96) 55%), url("https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1200") center/cover',
                color: '#fff',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                gap: 24,
              }}
            >
              <div>
                <span className="eyebrow" style={{ color: '#ffb457' }}>Instant Liquidity</span>
                <h2 style={{ fontSize: 32, color: '#fff', marginBottom: 12 }}>
                  Sell or Scrap Your Car in 60 Seconds
                </h2>
                <p style={{ color: '#cbd5e1', fontSize: 15, maxWidth: 460 }}>
                  Get a live market valuation powered by real depreciation curves, upload photos, and publish
                  your listing directly to thousands of verified buyers — or schedule a free scrap pickup.
                </p>
              </div>
              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                <Link to="/sell-car" className="btn btn-primary btn-lg">
                  <Gauge size={18} /> List Your Car Now
                </Link>
                <Link to="/calculator?tab=valuation" className="btn btn-secondary btn-lg" style={{ background: 'rgba(255,255,255,0.12)', color: '#fff', borderColor: 'rgba(255,255,255,0.2)' }}>
                  Check Fair Price
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section-sm" style={{ paddingBottom: 80 }}>
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Verified Owners</span>
              <h2>Trusted Across Gujarat</h2>
            </div>
          </div>
          <div className="grid-3">
            {TESTIMONIALS.map((t) => (
              <div key={t.name} className="card" style={{ padding: 26, display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{ display: 'flex', gap: 3, color: 'var(--gold)' }}>
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star key={s} size={15} fill="currentColor" />
                  ))}
                </div>
                <p style={{ color: 'var(--text-secondary)', fontSize: 14.5, flex: 1 }}>“{t.quote}”</p>
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 12 }}>
                  <div style={{ fontWeight: 700 }}>{t.name}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {t.city} • Bought {t.car}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
