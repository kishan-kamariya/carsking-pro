import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import VehicleCard from '../components/VehicleCard';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { formatINR, titleCase } from '../utils/format';

export default function BuyCarsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useApp();

  const [vehicles, setVehicles] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [facets, setFacets] = useState({ brands: [], cities: [], fuel_types: [], body_types: [] });
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('grid');

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    vehicle_type: searchParams.get('vehicle_type') || 'all',
    brand: searchParams.get('brand') || 'all',
    city: searchParams.get('city') || 'all',
    fuel_type: searchParams.get('fuel_type') || 'all',
    transmission: searchParams.get('transmission') || 'all',
    body_type: searchParams.get('body_type') || 'all',
    max_price: searchParams.get('max_price') || '15000000',
    min_year: searchParams.get('min_year') || '',
    ordering: searchParams.get('ordering') || '-is_featured,-created_at',
    page: Number(searchParams.get('page') || 1),
  });

  useEffect(() => {
    api.getFacets().then(setFacets).catch(() => {});
  }, []);

  const fetchVehicles = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        search: filters.search.trim(),
        vehicle_type: filters.vehicle_type,
        brand: filters.brand,
        city: filters.city,
        fuel_type: filters.fuel_type,
        transmission: filters.transmission,
        body_type: filters.body_type,
        max_price: Number(filters.max_price) < 15000000 ? filters.max_price : '',
        min_year: filters.min_year,
        ordering: filters.ordering,
        page: filters.page,
        status: 'available',
      };
      const data = await api.getVehicles(params);
      setVehicles(Array.isArray(data) ? data : data.results || []);
      setTotalCount(Array.isArray(data) ? data.length : data.count || 0);
    } catch (err) {
      showToast(err.message || 'Failed to load vehicles', 'error');
    } finally {
      setLoading(false);
    }
  }, [filters, showToast]);

  useEffect(() => {
    const timer = setTimeout(fetchVehicles, 160);
    return () => clearTimeout(timer);
  }, [fetchVehicles]);

  useEffect(() => {
    const next = new URLSearchParams();
    Object.entries(filters).forEach(([k, v]) => {
      if (v && v !== 'all' && !(k === 'max_price' && v === '15000000') && !(k === 'page' && v === 1) && !(k === 'ordering' && v === '-is_featured,-created_at')) {
        next.set(k, String(v));
      }
    });
    setSearchParams(next, { replace: true });
  }, [filters, setSearchParams]);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value, page: 1 }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      vehicle_type: 'all',
      brand: 'all',
      city: 'all',
      fuel_type: 'all',
      transmission: 'all',
      body_type: 'all',
      max_price: '15000000',
      min_year: '',
      ordering: '-is_featured,-created_at',
      page: 1,
    });
  };

  const handleFavorite = async (vehicle) => {
    if (!isAuthenticated) {
      showToast('Sign in to save vehicles to your wishlist', 'info');
      navigate('/login');
      return;
    }
    try {
      const res = await api.toggleFavorite(vehicle.id);
      setVehicles((prev) =>
        prev.map((v) => (v.id === vehicle.id ? { ...v, is_favorited: res.favorited } : v))
      );
      showToast(res.favorited ? 'Saved to wishlist' : 'Removed from wishlist', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const activeChips = [];
  if (filters.vehicle_type !== 'all') activeChips.push({ key: 'vehicle_type', label: titleCase(filters.vehicle_type) });
  if (filters.brand !== 'all') activeChips.push({ key: 'brand', label: filters.brand });
  if (filters.city !== 'all') activeChips.push({ key: 'city', label: filters.city });
  if (filters.fuel_type !== 'all') activeChips.push({ key: 'fuel_type', label: titleCase(filters.fuel_type) });
  if (filters.transmission !== 'all') activeChips.push({ key: 'transmission', label: titleCase(filters.transmission) });
  if (filters.body_type !== 'all') activeChips.push({ key: 'body_type', label: titleCase(filters.body_type) });
  if (Number(filters.max_price) < 15000000) activeChips.push({ key: 'max_price', label: `≤ ${formatINR(filters.max_price, true)}`, resetVal: '15000000' });
  if (filters.min_year) activeChips.push({ key: 'min_year', label: `${filters.min_year}+`, resetVal: '' });

  const totalPages = Math.max(1, Math.ceil(totalCount / 12));

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">Live Django Marketplace</span>
          <h1>Find Your Next Car</h1>
          <p>
            Browse verified used sedans, flagship luxury SUVs, brand-new 2026 EVs, and certified eco-scrap vehicles
            with live server-side filtering and side-by-side comparison.
          </p>

          <div style={{ display: 'flex', gap: 8, marginTop: 22, flexWrap: 'wrap' }}>
            {[
              { id: 'all', label: 'All Vehicles' },
              { id: 'used', label: 'Certified Used' },
              { id: 'new', label: 'Brand New' },
              { id: 'scrap', label: 'Eco Scrap' },
            ].map((tab) => (
              <button
                key={tab.id}
                className={`btn btn-sm ${filters.vehicle_type === tab.id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => updateFilter('vehicle_type', tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="section-sm" style={{ paddingBottom: 80 }}>
        <div className="container market-layout">
          {/* FILTER SIDEBAR */}
          <aside className="card filter-sidebar">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 700 }}>
                <SlidersHorizontal size={16} color="var(--accent)" />
                Filters
              </div>
              <button className="btn btn-ghost btn-sm" onClick={resetFilters} style={{ padding: '4px 8px', fontSize: 12 }}>
                <RotateCcw size={13} /> Reset
              </button>
            </div>

            <div className="field">
              <label>Search</label>
              <div style={{ position: 'relative' }}>
                <input
                  className="input"
                  placeholder="Model, brand, city..."
                  value={filters.search}
                  onChange={(e) => updateFilter('search', e.target.value)}
                  style={{ paddingLeft: 36 }}
                />
                <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
              </div>
            </div>

            <div className="field">
              <label>Brand</label>
              <select className="select" value={filters.brand} onChange={(e) => updateFilter('brand', e.target.value)}>
                <option value="all">All Brands</option>
                {facets.brands.map((b) => (
                  <option key={b.brand} value={b.brand}>{b.brand} ({b.count})</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>City</label>
              <select className="select" value={filters.city} onChange={(e) => updateFilter('city', e.target.value)}>
                <option value="all">All Cities</option>
                {facets.cities.map((c) => (
                  <option key={c.city} value={c.city}>{c.city} ({c.count})</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Fuel Type</label>
              <select className="select" value={filters.fuel_type} onChange={(e) => updateFilter('fuel_type', e.target.value)}>
                <option value="all">All Fuel Types</option>
                {['petrol', 'diesel', 'electric', 'hybrid', 'cng'].map((f) => (
                  <option key={f} value={f}>{titleCase(f)}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label>Transmission</label>
              <select className="select" value={filters.transmission} onChange={(e) => updateFilter('transmission', e.target.value)}>
                <option value="all">Any Transmission</option>
                <option value="automatic">Automatic</option>
                <option value="manual">Manual</option>
              </select>
            </div>

            <div className="field">
              <label>Body Type</label>
              <select className="select" value={filters.body_type} onChange={(e) => updateFilter('body_type', e.target.value)}>
                <option value="all">All Body Types</option>
                {['suv', 'sedan', 'luxury', 'ev', 'hatchback', 'coupe'].map((b) => (
                  <option key={b} value={b}>{titleCase(b)}</option>
                ))}
              </select>
            </div>

            <div className="field">
              <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Max Budget</span>
                <strong style={{ color: 'var(--accent)' }}>
                  {Number(filters.max_price) >= 15000000 ? 'Any' : formatINR(filters.max_price, true)}
                </strong>
              </label>
              <input
                type="range"
                min={100000}
                max={15000000}
                step={100000}
                value={filters.max_price}
                onChange={(e) => updateFilter('max_price', e.target.value)}
              />
            </div>

            <div className="field">
              <label>Minimum Year</label>
              <select className="select" value={filters.min_year} onChange={(e) => updateFilter('min_year', e.target.value)}>
                <option value="">Any Year</option>
                {[2025, 2024, 2023, 2022, 2020, 2015].map((y) => (
                  <option key={y} value={y}>{y} & Newer</option>
                ))}
              </select>
            </div>
          </aside>

          {/* RESULTS */}
          <div>
            <div
              className="card"
              style={{
                padding: '14px 18px',
                marginBottom: 18,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                flexWrap: 'wrap',
              }}
            >
              <div>
                <strong style={{ fontSize: 16 }}>{totalCount} Vehicles Found</strong>
                <span style={{ color: 'var(--text-muted)', fontSize: 13, marginLeft: 10 }}>
                  Live synced from backend inventory
                </span>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <select
                  className="select"
                  style={{ width: 'auto', padding: '8px 12px', fontSize: 13 }}
                  value={filters.ordering}
                  onChange={(e) => updateFilter('ordering', e.target.value)}
                >
                  <option value="-is_featured,-created_at">Featured First</option>
                  <option value="price">Price: Low to High</option>
                  <option value="-price">Price: High to Low</option>
                  <option value="-manufacturing_year">Newest Year</option>
                  <option value="kilometers_driven">Lowest KM</option>
                  <option value="-inspection_score">Highest Score</option>
                </select>

                <div style={{ display: 'flex', border: '1px solid var(--border)', borderRadius: 10, overflow: 'hidden' }}>
                  <button
                    className={`btn btn-icon ${view === 'grid' ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ borderRadius: 0, width: 36, height: 36 }}
                    onClick={() => setView('grid')}
                    title="Grid view"
                  >
                    <LayoutGrid size={16} />
                  </button>
                  <button
                    className={`btn btn-icon ${view === 'list' ? 'btn-primary' : 'btn-ghost'}`}
                    style={{ borderRadius: 0, width: 36, height: 36 }}
                    onClick={() => setView('list')}
                    title="List view"
                  >
                    <List size={16} />
                  </button>
                </div>
              </div>
            </div>

            {activeChips.length > 0 && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 18 }}>
                {activeChips.map((chip) => (
                  <button
                    key={chip.key}
                    className="badge badge-accent"
                    style={{ border: 'none', cursor: 'pointer', padding: '6px 11px', textTransform: 'none', fontSize: 12 }}
                    onClick={() => updateFilter(chip.key, chip.resetVal ?? 'all')}
                  >
                    {chip.label} <X size={12} />
                  </button>
                ))}
              </div>
            )}

            {loading ? (
              <div className="grid-2">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="skeleton" style={{ height: 380 }} />
                ))}
              </div>
            ) : vehicles.length === 0 ? (
              <div className="card" style={{ padding: 56, textAlign: 'center' }}>
                <Search size={42} color="var(--text-muted)" style={{ margin: '0 auto 12px', opacity: 0.5 }} />
                <h3 style={{ marginBottom: 8 }}>No Matching Vehicles</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 20 }}>
                  Try broadening your budget range or clearing a few filters.
                </p>
                <button className="btn btn-primary" onClick={resetFilters}>
                  Show All Inventory
                </button>
              </div>
            ) : (
              <div className={view === 'grid' ? 'grid-2' : ''} style={view === 'list' ? { display: 'flex', flexDirection: 'column', gap: 18 } : undefined}>
                {vehicles.map((car) => (
                  <VehicleCard
                    key={car.id}
                    vehicle={car}
                    view={view}
                    onFavoriteToggle={handleFavorite}
                  />
                ))}
              </div>
            )}

            {totalPages > 1 && (
              <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 32 }}>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={filters.page <= 1}
                  onClick={() => setFilters((p) => ({ ...p, page: p.page - 1 }))}
                >
                  <ChevronLeft size={16} /> Prev
                </button>
                <span style={{ fontSize: 13.5, color: 'var(--text-secondary)' }}>
                  Page <strong>{filters.page}</strong> of <strong>{totalPages}</strong>
                </span>
                <button
                  className="btn btn-secondary btn-sm"
                  disabled={filters.page >= totalPages}
                  onClick={() => setFilters((p) => ({ ...p, page: p.page + 1 }))}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
