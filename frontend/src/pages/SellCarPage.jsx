import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  CheckCircle2,
  Image as ImageIcon,
  Recycle,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import { FALLBACK_CAR_IMAGE, formatINR, formatKM, titleCase } from '../utils/format';

const STEPS = ['Vehicle Identity', 'Condition & Specs', 'Pricing & Valuation', 'Publish Listing'];

export default function SellCarPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { showToast } = useApp();

  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [valuation, setValuation] = useState(null);
  const [evaluating, setEvaluating] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState('');

  const [form, setForm] = useState({
    vehicle_type: searchParams.get('mode') === 'scrap' ? 'scrap' : 'used',
    brand: '',
    model: '',
    variant: '',
    body_type: 'suv',
    manufacturing_year: 2022,
    fuel_type: 'petrol',
    transmission: 'automatic',
    kilometers_driven: 24000,
    owners_count: 1,
    engine_cc: 1498,
    mileage_kmpl: 17.5,
    seating_capacity: 5,
    color: 'Pearl White',
    registration_number: 'GJ-01-XX-2026',
    condition_rating: 'Excellent',
    price: '',
    city: 'Ahmedabad',
    state: 'Gujarat',
    description: '',
    image_url: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?w=1200',
  });

  useEffect(() => {
    if (searchParams.get('mode') === 'scrap') {
      setForm((prev) => ({ ...prev, vehicle_type: 'scrap', condition_rating: 'Scrap / Parts' }));
    }
  }, [searchParams]);

  const setField = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const runValuation = async () => {
    if (!form.brand || !form.model) {
      showToast('Enter brand and model first for an accurate estimate.', 'info');
      return;
    }
    setEvaluating(true);
    try {
      const res = await api.evaluateVehicle({
        mode: form.vehicle_type === 'scrap' ? 'scrap' : 'used',
        brand: form.brand,
        model: form.model,
        year: Number(form.manufacturing_year),
        fuel_type: form.fuel_type,
        kilometers_driven: Number(form.kilometers_driven || 0),
        owners_count: Number(form.owners_count || 1),
        condition: form.vehicle_type === 'scrap' ? 'fair' : 'good',
        weight_kg: 1250,
      });
      setValuation(res);
      if (!form.price) {
        setField('price', String(res.estimated_value));
      }
      showToast('Live market valuation calculated!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setEvaluating(false);
    }
  };

  const handlePublish = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      showToast('Please sign in to publish your vehicle listing.', 'info');
      navigate('/login');
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) {
          fd.append(k, String(v));
        }
      });
      fd.append('features', JSON.stringify(['Verified Documents', 'Service History', 'Direct Owner']));
      if (photoFile) {
        fd.append('main_image', photoFile);
      }
      const created = await api.createVehicle(fd);
      showToast('Listing published live to CarsKing Pro!', 'success');
      navigate(`/vehicles/${created.id}`);
    } catch (err) {
      showToast(err.message || 'Could not publish listing', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const previewImg = photoPreview || form.image_url || FALLBACK_CAR_IMAGE;

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">
            {form.vehicle_type === 'scrap' ? <Recycle size={13} /> : <Sparkles size={13} />}
            Seller Studio
          </span>
          <h1>{form.vehicle_type === 'scrap' ? 'Scrap Your Vehicle for Instant Cash' : 'Sell Your Car in 4 Easy Steps'}</h1>
          <p>
            Calculate your instant fair market price or certified scrap quote, preview your live showroom card,
            and publish straight to the CarsKing database.
          </p>

          <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
            <button
              type="button"
              className={`btn btn-sm ${form.vehicle_type !== 'scrap' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setField('vehicle_type', 'used')}
            >
              Sell Used Car
            </button>
            <button
              type="button"
              className={`btn btn-sm ${form.vehicle_type === 'new' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setField('vehicle_type', 'new')}
            >
              Dealer New Car
            </button>
            <button
              type="button"
              className={`btn btn-sm ${form.vehicle_type === 'scrap' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setField('vehicle_type', 'scrap')}
            >
              <Recycle size={14} /> Eco-Scrap Mode
            </button>
          </div>
        </div>
      </section>

      <section className="container section-sm" style={{ paddingBottom: 80 }}>
        {/* Stepper */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28 }}>
          {STEPS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => setStep(idx)}
              className="card"
              style={{
                padding: '14px 16px',
                textAlign: 'left',
                cursor: 'pointer',
                borderColor: idx === step ? 'var(--accent)' : idx < step ? 'var(--emerald)' : 'var(--border)',
                background: idx === step ? 'var(--accent-soft)' : 'var(--surface)',
              }}
            >
              <div style={{ fontSize: 11, fontWeight: 700, color: idx === step ? 'var(--accent)' : idx < step ? 'var(--emerald)' : 'var(--text-muted)' }}>
                STEP {idx + 1}
              </div>
              <div style={{ fontSize: 13.5, fontWeight: 600, marginTop: 2 }}>{label}</div>
            </button>
          ))}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.35fr) minmax(0, 0.75fr)', gap: 28, alignItems: 'start' }} className="market-layout">
          <form className="card" style={{ padding: 30, display: 'flex', flexDirection: 'column', gap: 20 }} onSubmit={handlePublish}>
            {step === 0 && (
              <>
                <h2 style={{ fontSize: 22 }}>Vehicle Identity</h2>
                <div className="grid-2" style={{ gap: 16 }}>
                  <div className="field">
                    <label>Brand *</label>
                    <input className="input" placeholder="e.g. Hyundai, BMW, Tata" required value={form.brand} onChange={(e) => setField('brand', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Model *</label>
                    <input className="input" placeholder="e.g. Creta, 3 Series" required value={form.model} onChange={(e) => setField('model', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Variant</label>
                    <input className="input" placeholder="e.g. SX(O) Turbo" value={form.variant} onChange={(e) => setField('variant', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Body Type</label>
                    <select className="select" value={form.body_type} onChange={(e) => setField('body_type', e.target.value)}>
                      <option value="suv">SUV</option>
                      <option value="sedan">Sedan</option>
                      <option value="hatchback">Hatchback</option>
                      <option value="luxury">Luxury</option>
                      <option value="ev">Electric (EV)</option>
                      <option value="coupe">Coupe</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Manufacturing Year *</label>
                    <input className="input" type="number" min={1995} max={2027} required value={form.manufacturing_year} onChange={(e) => setField('manufacturing_year', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Registration Number</label>
                    <input className="input" placeholder="GJ-01-XX-1234" value={form.registration_number} onChange={(e) => setField('registration_number', e.target.value)} />
                  </div>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <h2 style={{ fontSize: 22 }}>Condition & Specifications</h2>
                <div className="grid-2" style={{ gap: 16 }}>
                  <div className="field">
                    <label>Fuel Type</label>
                    <select className="select" value={form.fuel_type} onChange={(e) => setField('fuel_type', e.target.value)}>
                      <option value="petrol">Petrol</option>
                      <option value="diesel">Diesel</option>
                      <option value="electric">Electric</option>
                      <option value="hybrid">Hybrid</option>
                      <option value="cng">CNG</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Transmission</label>
                    <select className="select" value={form.transmission} onChange={(e) => setField('transmission', e.target.value)}>
                      <option value="automatic">Automatic</option>
                      <option value="manual">Manual</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Kilometers Driven</label>
                    <input className="input" type="number" min={0} value={form.kilometers_driven} onChange={(e) => setField('kilometers_driven', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Number of Owners</label>
                    <select className="select" value={form.owners_count} onChange={(e) => setField('owners_count', e.target.value)}>
                      <option value={1}>1st Owner</option>
                      <option value={2}>2nd Owner</option>
                      <option value={3}>3rd Owner</option>
                      <option value={4}>4th+ Owner</option>
                    </select>
                  </div>
                  <div className="field">
                    <label>Exterior Color</label>
                    <input className="input" value={form.color} onChange={(e) => setField('color', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>Condition Grade</label>
                    <select className="select" value={form.condition_rating} onChange={(e) => setField('condition_rating', e.target.value)}>
                      <option value="Mint">Mint / Showroom</option>
                      <option value="Excellent">Excellent</option>
                      <option value="Good">Good</option>
                      <option value="Fair">Fair</option>
                      <option value="Scrap / Parts">Scrap / End-of-Life</option>
                    </select>
                  </div>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
                  <h2 style={{ fontSize: 22 }}>Pricing & Instant Valuation</h2>
                  <button type="button" className="btn btn-secondary btn-sm" onClick={runValuation} disabled={evaluating}>
                    <Calculator size={15} /> {evaluating ? 'Calculating...' : 'Estimate Fair Value'}
                  </button>
                </div>

                {valuation && (
                  <div className="card" style={{ padding: 18, background: 'var(--emerald-soft)', borderColor: 'var(--emerald)' }}>
                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--emerald)', textTransform: 'uppercase' }}>
                      {valuation.mode === 'scrap' ? 'Estimated Scrap Payout' : 'AI Market Valuation Range'}
                    </div>
                    <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', margin: '4px 0' }}>
                      {formatINR(valuation.estimated_low, true)} — {formatINR(valuation.estimated_high, true)}
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{valuation.summary}</p>
                  </div>
                )}

                <div className="field">
                  <label>Asking Price (₹) *</label>
                  <input
                    className="input"
                    type="number"
                    required
                    min={5000}
                    placeholder="e.g. 1450000"
                    value={form.price}
                    onChange={(e) => setField('price', e.target.value)}
                  />
                </div>

                <div className="field">
                  <label>Vehicle Description *</label>
                  <textarea
                    className="textarea"
                    required
                    rows={4}
                    placeholder="Share service history, upgrades, tire condition, insurance validity..."
                    value={form.description}
                    onChange={(e) => setField('description', e.target.value)}
                  />
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 style={{ fontSize: 22 }}>Photos, Location & Publish</h2>
                <div className="grid-2" style={{ gap: 16 }}>
                  <div className="field">
                    <label>City *</label>
                    <input className="input" required value={form.city} onChange={(e) => setField('city', e.target.value)} />
                  </div>
                  <div className="field">
                    <label>State *</label>
                    <input className="input" required value={form.state} onChange={(e) => setField('state', e.target.value)} />
                  </div>
                </div>

                <div className="field">
                  <label>Upload Primary Photo</label>
                  <label
                    style={{
                      border: '2px dashed var(--border-strong)',
                      borderRadius: 14,
                      padding: 24,
                      textAlign: 'center',
                      cursor: 'pointer',
                      background: 'var(--surface-2)',
                    }}
                  >
                    <Upload size={26} color="var(--accent)" style={{ margin: '0 auto 8px' }} />
                    <div style={{ fontWeight: 600, fontSize: 14 }}>
                      {photoFile ? photoFile.name : 'Click to upload high-res vehicle photo'}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>JPG, PNG or WebP (or paste URL below)</div>
                    <input type="file" accept="image/*" hidden onChange={handleFileChange} />
                  </label>
                </div>

                <div className="field">
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <ImageIcon size={14} /> Or Image URL
                  </label>
                  <input className="input" placeholder="https://..." value={form.image_url} onChange={(e) => setField('image_url', e.target.value)} />
                </div>

                {!isAuthenticated && (
                  <div className="card" style={{ padding: 14, background: 'var(--gold-soft)', borderColor: 'var(--gold)', fontSize: 13 }}>
                    You are not signed in yet. <Link to="/login" style={{ fontWeight: 700, color: 'var(--gold)', textDecoration: 'underline' }}>Sign in</Link> with the one-click Demo account to publish live!
                  </div>
                )}
              </>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 14, borderTop: '1px solid var(--border)' }}>
              <button type="button" className="btn btn-secondary" disabled={step === 0} onClick={() => setStep((s) => s - 1)}>
                <ArrowLeft size={16} /> Back
              </button>

              {step < STEPS.length - 1 ? (
                <button type="button" className="btn btn-primary" onClick={() => setStep((s) => s + 1)}>
                  Next Step <ArrowRight size={16} />
                </button>
              ) : (
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  <CheckCircle2 size={16} /> {submitting ? 'Publishing...' : 'Publish Live Listing'}
                </button>
              )}
            </div>
          </form>

          {/* LIVE PREVIEW CARD */}
          <aside style={{ position: 'sticky', top: 96 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
              Live Card Preview
            </div>
            <div className="card vehicle-card">
              <div className="vehicle-card-media">
                <img src={previewImg} alt="preview" onError={(e) => { e.currentTarget.src = FALLBACK_CAR_IMAGE; }} />
                <div className="vehicle-card-overlay-top">
                  <span className="badge badge-blue">{titleCase(form.vehicle_type)}</span>
                </div>
              </div>
              <div className="vehicle-card-body">
                <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase' }}>
                  {form.brand || 'Brand'} • {form.city || 'City'}
                </div>
                <h3 className="vehicle-card-title">
                  {form.model || 'Model Name'} {form.variant}
                </h3>
                <div className="vehicle-card-specs">
                  <span>{form.manufacturing_year}</span>
                  <span>{formatKM(form.kilometers_driven)}</span>
                  <span>{titleCase(form.fuel_type)}</span>
                  <span>{titleCase(form.transmission)}</span>
                </div>
                <div className="vehicle-price">
                  {form.price ? formatINR(form.price, true) : '₹ —'}
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
