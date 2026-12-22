import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Calculator, Recycle, Sparkles, TrendingUp } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { calculateEMI, formatINR } from '../utils/format';

export default function CalculatorPage() {
  const [searchParams] = useSearchParams();
  const { showToast } = useApp();
  const [tab, setTab] = useState(searchParams.get('tab') === 'valuation' ? 'valuation' : 'emi');

  // EMI state
  const [carPrice, setCarPrice] = useState(2000000);
  const [downPayment, setDownPayment] = useState(400000);
  const [rate, setRate] = useState(9.2);
  const [years, setYears] = useState(5);

  const loanPrincipal = Math.max(0, carPrice - downPayment);
  const emiResult = useMemo(
    () => calculateEMI(loanPrincipal, rate, years * 12),
    [loanPrincipal, rate, years]
  );

  const yearlyData = useMemo(() => {
    let balance = loanPrincipal;
    const r = rate / 12 / 100;
    const rows = [];
    for (let y = 1; y <= years; y++) {
      let yearlyInterest = 0;
      let yearlyPrincipal = 0;
      for (let m = 0; m < 12; m++) {
        const interest = balance * r;
        const principal = Math.min(balance, emiResult.emi - interest);
        yearlyInterest += interest;
        yearlyPrincipal += principal;
        balance = Math.max(0, balance - principal);
      }
      rows.push({
        year: `Year ${y}`,
        Principal: Math.round(yearlyPrincipal),
        Interest: Math.round(yearlyInterest),
      });
    }
    return rows;
  }, [loanPrincipal, rate, years, emiResult.emi]);

  // Valuation state
  const [valForm, setValForm] = useState({
    mode: 'used',
    brand: 'Hyundai',
    model: 'Creta',
    year: 2021,
    fuel_type: 'petrol',
    kilometers_driven: 32000,
    owners_count: 1,
    condition: 'good',
    weight_kg: 1280,
  });
  const [valResult, setValResult] = useState(null);
  const [valLoading, setValLoading] = useState(false);

  const handleEvaluate = async (e) => {
    e.preventDefault();
    setValLoading(true);
    try {
      const res = await api.evaluateVehicle(valForm);
      setValResult(res);
      showToast('Valuation report generated!', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setValLoading(false);
    }
  };

  const pieData = [
    { name: 'Loan Principal', value: loanPrincipal, color: '#3b82f6' },
    { name: 'Total Interest', value: emiResult.totalInterest, color: '#ff4d42' },
    { name: 'Down Payment', value: downPayment, color: '#10b981' },
  ];

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <span className="eyebrow">
            <Calculator size={13} /> Smart Financial Suite
          </span>
          <h1>EMI & Fair Valuation Engine</h1>
          <p>
            Interactive loan planning with year-by-year amortization charts plus live backend market
            and eco-scrap valuation calculators.
          </p>

          <div style={{ display: 'flex', gap: 10, marginTop: 22 }}>
            <button
              className={`btn btn-sm ${tab === 'emi' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setTab('emi')}
            >
              <Calculator size={15} /> EMI Loan Planner
            </button>
            <button
              className={`btn btn-sm ${tab === 'valuation' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => setTab('valuation')}
            >
              <TrendingUp size={15} /> Car & Scrap Valuation
            </button>
          </div>
        </div>
      </section>

      <section className="container section-sm" style={{ paddingBottom: 80 }}>
        {tab === 'emi' ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="grid-2" style={{ gap: 24 }}>
              <div className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 22 }}>
                <h2 style={{ fontSize: 22 }}>Configure Your Loan</h2>
                <div className="field">
                  <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Car On-Road Price</span>
                    <strong>{formatINR(carPrice)}</strong>
                  </label>
                  <input type="range" min={200000} max={15000000} step={50000} value={carPrice} onChange={(e) => {
                    const next = Number(e.target.value);
                    setCarPrice(next);
                    if (downPayment > next * 0.8) setDownPayment(Math.round(next * 0.2));
                  }} />
                </div>
                <div className="field">
                  <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Down Payment</span>
                    <strong style={{ color: 'var(--emerald)' }}>{formatINR(downPayment)}</strong>
                  </label>
                  <input type="range" min={0} max={Math.round(carPrice * 0.8)} step={25000} value={downPayment} onChange={(e) => setDownPayment(Number(e.target.value))} />
                </div>
                <div className="field">
                  <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Interest Rate (p.a.)</span>
                    <strong>{rate.toFixed(1)}%</strong>
                  </label>
                  <input type="range" min={6.5} max={16} step={0.1} value={rate} onChange={(e) => setRate(Number(e.target.value))} />
                </div>
                <div className="field">
                  <label style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Loan Tenure</span>
                    <strong>{years} Years ({years * 12} Months)</strong>
                  </label>
                  <input type="range" min={1} max={7} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} />
                </div>
              </div>

              <div className="card" style={{ padding: 28, textAlign: 'center' }}>
                <div style={{ fontSize: 12, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                  Monthly Installment
                </div>
                <div style={{ fontSize: 44, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: 'var(--accent)', margin: '6px 0' }}>
                  {formatINR(emiResult.emi)}
                </div>
                <div style={{ width: '100%', height: 220 }}>
                  <ResponsiveContainer>
                    <PieChart>
                      <Pie data={pieData} innerRadius={62} outerRadius={92} dataKey="value" paddingAngle={3}>
                        {pieData.map((d) => <Cell key={d.name} fill={d.color} />)}
                      </Pie>
                      <Tooltip formatter={(val) => formatINR(val)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid-3" style={{ gap: 10, marginTop: 8 }}>
                  <div style={{ background: 'var(--surface-2)', padding: 12, borderRadius: 12 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Loan Amount</div>
                    <strong style={{ color: '#3b82f6', fontSize: 14 }}>{formatINR(loanPrincipal, true)}</strong>
                  </div>
                  <div style={{ background: 'var(--surface-2)', padding: 12, borderRadius: 12 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total Interest</div>
                    <strong style={{ color: '#ff4d42', fontSize: 14 }}>{formatINR(emiResult.totalInterest, true)}</strong>
                  </div>
                  <div style={{ background: 'var(--surface-2)', padding: 12, borderRadius: 12 }}>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>Total Outflow</div>
                    <strong style={{ fontSize: 14 }}>{formatINR(emiResult.totalPayment + downPayment, true)}</strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 28 }}>
              <h3 style={{ fontSize: 20, marginBottom: 18 }}>Yearly Principal vs Interest Breakdown</h3>
              <div style={{ width: '100%', height: 290 }}>
                <ResponsiveContainer>
                  <BarChart data={yearlyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                    <XAxis dataKey="year" stroke="#7e8ea5" />
                    <YAxis stroke="#7e8ea5" tickFormatter={(v) => `₹${(v / 100000).toFixed(1)}L`} />
                    <Tooltip formatter={(val) => formatINR(val)} />
                    <Bar dataKey="Principal" stackId="a" fill="#3b82f6" radius={[0, 0, 0, 0]} />
                    <Bar dataKey="Interest" stackId="a" fill="#ff4d42" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid-2" style={{ gap: 28, alignItems: 'start' }}>
            <form className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={handleEvaluate}>
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className={`btn btn-sm ${valForm.mode === 'used' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setValForm({ ...valForm, mode: 'used' })}>
                  <Sparkles size={14} /> Used Car Value
                </button>
                <button type="button" className={`btn btn-sm ${valForm.mode === 'scrap' ? 'btn-primary' : 'btn-secondary'}`} onClick={() => setValForm({ ...valForm, mode: 'scrap' })}>
                  <Recycle size={14} /> Scrap Metal Quote
                </button>
              </div>

              <div className="grid-2" style={{ gap: 12 }}>
                <div className="field">
                  <label>Brand</label>
                  <input className="input" required value={valForm.brand} onChange={(e) => setValForm({ ...valForm, brand: e.target.value })} />
                </div>
                <div className="field">
                  <label>Model</label>
                  <input className="input" required value={valForm.model} onChange={(e) => setValForm({ ...valForm, model: e.target.value })} />
                </div>
                <div className="field">
                  <label>Year</label>
                  <input className="input" type="number" min={1995} max={2026} value={valForm.year} onChange={(e) => setValForm({ ...valForm, year: Number(e.target.value) })} />
                </div>
                <div className="field">
                  <label>Fuel Type</label>
                  <select className="select" value={valForm.fuel_type} onChange={(e) => setValForm({ ...valForm, fuel_type: e.target.value })}>
                    <option value="petrol">Petrol</option>
                    <option value="diesel">Diesel</option>
                    <option value="electric">Electric</option>
                    <option value="hybrid">Hybrid</option>
                    <option value="cng">CNG</option>
                  </select>
                </div>

                {valForm.mode === 'used' ? (
                  <>
                    <div className="field">
                      <label>Kilometers Driven</label>
                      <input className="input" type="number" value={valForm.kilometers_driven} onChange={(e) => setValForm({ ...valForm, kilometers_driven: Number(e.target.value) })} />
                    </div>
                    <div className="field">
                      <label>Owners</label>
                      <select className="select" value={valForm.owners_count} onChange={(e) => setValForm({ ...valForm, owners_count: Number(e.target.value) })}>
                        <option value={1}>1st Owner</option>
                        <option value={2}>2nd Owner</option>
                        <option value={3}>3rd Owner</option>
                      </select>
                    </div>
                  </>
                ) : (
                  <div className="field" style={{ gridColumn: 'span 2' }}>
                    <label>Estimated Vehicle Weight (kg)</label>
                    <input className="input" type="number" min={600} max={3500} value={valForm.weight_kg} onChange={(e) => setValForm({ ...valForm, weight_kg: Number(e.target.value) })} />
                  </div>
                )}
              </div>

              <div className="field">
                <label>Condition</label>
                <select className="select" value={valForm.condition} onChange={(e) => setValForm({ ...valForm, condition: e.target.value })}>
                  <option value="excellent">Excellent</option>
                  <option value="good">Good</option>
                  <option value="fair">Fair</option>
                  <option value="damaged">Damaged / Non-Running</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" disabled={valLoading}>
                {valLoading ? 'Calculating...' : 'Generate Instant Valuation'}
              </button>
            </form>

            <div className="card" style={{ padding: 32 }}>
              {valResult ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <span className="badge badge-emerald" style={{ alignSelf: 'flex-start' }}>
                    {valResult.mode === 'scrap' ? 'Certified Eco-Scrap Quote' : 'Estimated Fair Market Value'}
                  </span>
                  <div style={{ fontSize: 42, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: 'var(--emerald)' }}>
                    {formatINR(valResult.estimated_value, true)}
                  </div>
                  <div style={{ fontSize: 15, color: 'var(--text-secondary)' }}>
                    Fair Range: <strong>{formatINR(valResult.estimated_low)}</strong> — <strong>{formatINR(valResult.estimated_high)}</strong>
                  </div>
                  <p style={{ fontSize: 14, color: 'var(--text-secondary)', borderTop: '1px solid var(--border)', paddingTop: 14 }}>
                    {valResult.summary}
                  </p>
                  <Link
                    to={valResult.mode === 'scrap' ? '/sell-car?mode=scrap' : '/sell-car'}
                    className="btn btn-primary"
                  >
                    Proceed to List This Vehicle
                  </Link>
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '56px 16px' }}>
                  <TrendingUp size={48} color="var(--accent)" style={{ margin: '0 auto 14px', opacity: 0.7 }} />
                  <h3 style={{ marginBottom: 8 }}>Instant Valuation Engine</h3>
                  <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
                    Submit your car details on the left to compute a real-time backend valuation report using
                    depreciation curves, fuel premiums, or scrap metal weight pricing.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
