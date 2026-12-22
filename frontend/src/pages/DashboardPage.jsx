import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Calendar,
  Car,
  Heart,
  LayoutDashboard,
  MessageSquare,
  Package,
  Plus,
  Settings,
  ShieldCheck,
  Trash2,
  Wrench,
} from 'lucide-react';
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
import VehicleCard from '../components/VehicleCard';
import { useApp } from '../context/AppContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  formatDate,
  formatINR,
  STATUS_BADGE_MAP,
  titleCase,
} from '../utils/format';

const COLORS = ['#ff4d42', '#3b82f6', '#10b981', '#f0b95b', '#8b5cf6'];

export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading, refreshProfile } = useAuth();
  const { showToast } = useApp();

  const [tab, setTab] = useState(searchParams.get('tab') || 'overview');
  const [summary, setSummary] = useState(null);
  const [platformStats, setPlatformStats] = useState(null);
  const [myListings, setMyListings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [orders, setOrders] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  const [profileForm, setProfileForm] = useState({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    city: '',
    state: '',
    address: '',
    pin_code: '',
    bio: '',
  });

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/login');
    }
  }, [authLoading, isAuthenticated, navigate]);

  const loadAll = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    try {
      const [sumData, statsData, listData, favData, ordData, bkData, inqData] =
        await Promise.all([
          api.getDashboardSummary(),
          api.stats(),
          api.getMyListings(),
          api.getFavorites(),
          api.getOrders(),
          api.getServiceBookings(),
          api.getInquiries(),
        ]);
      setSummary(sumData);
      setPlatformStats(statsData);
      setMyListings(listData || []);
      setFavorites(favData || []);
      setOrders(ordData || []);
      setBookings(bkData || []);
      setInquiries(inqData?.results || inqData || []);
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, showToast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        phone: user.phone || '',
        city: user.city || '',
        state: user.state || 'Gujarat',
        address: user.address || '',
        pin_code: user.pin_code || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const switchTab = (next) => {
    setTab(next);
    setSearchParams({ tab: next }, { replace: true });
  };

  const handleStatusChange = async (id, status) => {
    try {
      await api.updateVehicle(id, { status });
      setMyListings((prev) => prev.map((v) => (v.id === id ? { ...v, status } : v)));
      showToast(`Listing marked as ${titleCase(status)}`, 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteListing = async (id) => {
    try {
      await api.deleteVehicle(id);
      setMyListings((prev) => prev.filter((v) => v.id !== id));
      showToast('Listing deleted', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleToggleFavorite = async (vehicle) => {
    try {
      await api.toggleFavorite(vehicle.id);
      setFavorites((prev) => prev.filter((v) => v.id !== vehicle.id));
      showToast('Removed from saved cars', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleCancelBooking = async (id) => {
    try {
      const updated = await api.cancelServiceBooking(id);
      setBookings((prev) => prev.map((b) => (b.id === id ? updated : b)));
      showToast('Service booking cancelled', 'info');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      await api.updateProfile(profileForm);
      await refreshProfile();
      showToast('Profile updated successfully', 'success');
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  if (authLoading || !user) {
    return (
      <div className="container section-sm">
        <div className="skeleton" style={{ height: 420 }} />
      </div>
    );
  }

  const tabs = [
    { id: 'overview', label: 'Overview & Analytics', icon: LayoutDashboard },
    { id: 'listings', label: `My Listings (${myListings.length})`, icon: Car },
    { id: 'favorites', label: `Saved Cars (${favorites.length})`, icon: Heart },
    { id: 'orders', label: `Orders & Invoices (${orders.length})`, icon: Package },
    { id: 'bookings', label: `Service Bookings (${bookings.length})`, icon: Wrench },
    { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
    { id: 'profile', label: 'Profile Settings', icon: Settings },
  ];

  return (
    <div className="container section-sm" style={{ paddingBottom: 80 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 26, flexWrap: 'wrap', gap: 14 }}>
        <div>
          <span className="eyebrow">Member Command Center</span>
          <h1 style={{ fontSize: 34, display: 'flex', alignItems: 'center', gap: 10 }}>
            Welcome, {user.full_name}
            {user.is_verified && <ShieldCheck size={24} color="var(--emerald)" />}
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: 14 }}>
            {titleCase(user.role)} Account • {user.city}, {user.state}
          </p>
        </div>
        <Link to="/sell-car" className="btn btn-primary">
          <Plus size={16} /> Post New Vehicle
        </Link>
      </div>

      <div className="dash-layout">
        <aside className="card dash-nav">
          {tabs.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                className={`dash-tab${tab === item.id ? ' active' : ''}`}
                onClick={() => switchTab(item.id)}
              >
                <Icon size={17} /> {item.label}
              </button>
            );
          })}
        </aside>

        <div style={{ minWidth: 0 }}>
          {loading ? (
            <div className="skeleton" style={{ height: 420 }} />
          ) : tab === 'overview' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
              <div className="grid-4" style={{ gap: 16 }}>
                {[
                  { label: 'Active Listings', value: summary?.active_listings ?? 0, color: 'var(--accent)' },
                  { label: 'Total Listing Views', value: summary?.total_listing_views ?? 0, color: 'var(--blue)' },
                  { label: 'Saved Vehicles', value: summary?.saved_count ?? 0, color: 'var(--gold)' },
                  { label: 'Accessories Spent', value: formatINR(summary?.total_spent || 0, true), color: 'var(--emerald)' },
                ].map((k) => (
                  <div key={k.label} className="card" style={{ padding: 22 }}>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginBottom: 8 }}>{k.label}</div>
                    <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'Space Grotesk, sans-serif', color: k.color }}>
                      {k.value}
                    </div>
                  </div>
                ))}
              </div>

              {platformStats && (
                <div className="grid-2" style={{ gap: 20 }}>
                  <div className="card" style={{ padding: 24 }}>
                    <h3 style={{ fontSize: 17, marginBottom: 14 }}>Inventory by Fuel Type</h3>
                    <div style={{ width: '100%', height: 240 }}>
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={platformStats.by_fuel}
                            dataKey="count"
                            nameKey="fuel_type"
                            innerRadius={55}
                            outerRadius={88}
                            paddingAngle={3}
                            label={({ fuel_type }) => titleCase(fuel_type)}
                          >
                            {platformStats.by_fuel.map((entry, idx) => (
                              <Cell key={entry.fuel_type} fill={COLORS[idx % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="card" style={{ padding: 24 }}>
                    <h3 style={{ fontSize: 17, marginBottom: 14 }}>Average Price by Top Brands</h3>
                    <div style={{ width: '100%', height: 240 }}>
                      <ResponsiveContainer>
                        <BarChart data={platformStats.by_brand.slice(0, 6)}>
                          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.15)" />
                          <XAxis dataKey="brand" stroke="#7e8ea5" fontSize={11} />
                          <YAxis stroke="#7e8ea5" fontSize={11} tickFormatter={(v) => `₹${(v / 100000).toFixed(0)}L`} />
                          <Tooltip formatter={(val) => formatINR(val, true)} />
                          <Bar dataKey="avg_price" fill="#ff4d42" radius={[8, 8, 0, 0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                </div>
              )}

              <div className="card" style={{ padding: 24 }}>
                <h3 style={{ fontSize: 17, marginBottom: 12 }}>Recent Marketplace Activity</h3>
                <div className="grid-3" style={{ gap: 14 }}>
                  <div style={{ background: 'var(--surface-2)', padding: 16, borderRadius: 12 }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Received Inquiries</div>
                    <strong style={{ fontSize: 22 }}>{summary?.received_inquiries ?? 0}</strong>
                  </div>
                  <div style={{ background: 'var(--surface-2)', padding: 16, borderRadius: 12 }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Workshop Bookings</div>
                    <strong style={{ fontSize: 22 }}>{summary?.bookings_count ?? 0}</strong>
                  </div>
                  <div style={{ background: 'var(--surface-2)', padding: 16, borderRadius: 12 }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Store Orders</div>
                    <strong style={{ fontSize: 22 }}>{summary?.orders_count ?? 0}</strong>
                  </div>
                </div>
              </div>
            </div>
          ) : tab === 'listings' ? (
            <div className="card" style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <h2 style={{ fontSize: 22 }}>My Vehicle Listings</h2>
                <Link to="/sell-car" className="btn btn-primary btn-sm"><Plus size={14} /> Add Car</Link>
              </div>
              {myListings.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>You haven’t posted any vehicles yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Vehicle</th>
                        <th>Price</th>
                        <th>City</th>
                        <th>Views</th>
                        <th>Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {myListings.map((v) => (
                        <tr key={v.id}>
                          <td>
                            <Link to={`/vehicles/${v.id}`} style={{ fontWeight: 700, color: 'var(--text)' }}>
                              {v.manufacturing_year} {v.brand} {v.model}
                            </Link>
                          </td>
                          <td><strong>{formatINR(v.price, true)}</strong></td>
                          <td>{v.city}</td>
                          <td>{v.views_count}</td>
                          <td>
                            <select
                              className="select"
                              style={{ padding: '6px 10px', fontSize: 12, width: 'auto' }}
                              value={v.status}
                              onChange={(e) => handleStatusChange(v.id, e.target.value)}
                            >
                              <option value="available">Available</option>
                              <option value="reserved">Reserved</option>
                              <option value="pending">Pending</option>
                              <option value="sold">Sold</option>
                            </select>
                          </td>
                          <td>
                            <button className="btn btn-ghost btn-icon" style={{ color: 'var(--accent)' }} onClick={() => handleDeleteListing(v.id)}>
                              <Trash2 size={15} />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : tab === 'favorites' ? (
            favorites.length === 0 ? (
              <div className="card" style={{ padding: 48, textAlign: 'center' }}>
                <Heart size={38} color="var(--text-muted)" style={{ margin: '0 auto 10px', opacity: 0.5 }} />
                <h3>No saved cars yet</h3>
                <p style={{ color: 'var(--text-secondary)', marginBottom: 18 }}>Tap the heart icon on any listing to save it here.</p>
                <Link to="/buy-cars" className="btn btn-primary btn-sm">Explore Cars</Link>
              </div>
            ) : (
              <div className="grid-2">
                {favorites.map((car) => (
                  <VehicleCard key={car.id} vehicle={{ ...car, is_favorited: true }} onFavoriteToggle={handleToggleFavorite} />
                ))}
              </div>
            )
          ) : tab === 'orders' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {orders.length === 0 ? (
                <div className="card" style={{ padding: 48, textAlign: 'center' }}>
                  <h3>No orders placed yet</h3>
                  <Link to="/store" className="btn btn-primary btn-sm" style={{ marginTop: 14 }}>Shop Accessories</Link>
                </div>
              ) : (
                orders.map((ord) => (
                  <div key={ord.id} className="card" style={{ padding: 22 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
                      <div>
                        <strong>{ord.invoice_number}</strong>
                        <span style={{ fontSize: 12.5, color: 'var(--text-muted)', marginLeft: 10 }}>{formatDate(ord.created_at)}</span>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <span className={`badge ${STATUS_BADGE_MAP[ord.status] || 'badge-neutral'}`}>{ord.status}</span>
                        <strong style={{ color: 'var(--accent)', fontSize: 18 }}>{formatINR(ord.total_amount)}</strong>
                      </div>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
                      {ord.items.map((item) => (
                        <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13.5 }}>
                          <span>{item.quantity}× {item.product_name}</span>
                          <strong>{formatINR(item.line_total)}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : tab === 'bookings' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {bookings.length === 0 ? (
                <div className="card" style={{ padding: 48, textAlign: 'center' }}>
                  <h3>No service bookings yet</h3>
                  <Link to="/services" className="btn btn-primary btn-sm" style={{ marginTop: 14 }}>Book Workshop Service</Link>
                </div>
              ) : (
                bookings.map((b) => (
                  <div key={b.id} className="card" style={{ padding: 22, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <strong>{b.package_name}</strong>
                        <span className={`badge ${STATUS_BADGE_MAP[b.status] || 'badge-neutral'}`}>{titleCase(b.status)}</span>
                      </div>
                      <div style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                        Code: <strong>{b.booking_code}</strong> • {b.vehicle_brand} {b.vehicle_model} ({b.vehicle_year})
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <Calendar size={13} /> {formatDate(b.preferred_date)} • {b.time_slot} • {b.city}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <strong style={{ fontSize: 18 }}>{Number(b.total_price) === 0 ? 'FREE' : formatINR(b.total_price)}</strong>
                      {b.status !== 'cancelled' && b.status !== 'completed' && (
                        <button className="btn btn-outline btn-sm" onClick={() => handleCancelBooking(b.id)}>Cancel</button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : tab === 'inquiries' ? (
            <div className="card" style={{ padding: 24 }}>
              <h2 style={{ fontSize: 22, marginBottom: 16 }}>Test Drives & Buyer Inquiries</h2>
              {inquiries.length === 0 ? (
                <p style={{ color: 'var(--text-secondary)' }}>No inquiries yet.</p>
              ) : (
                <div className="table-wrap">
                  <table className="table">
                    <thead>
                      <tr>
                        <th>Vehicle</th>
                        <th>Type</th>
                        <th>Contact</th>
                        <th>Date / Offer</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {inquiries.map((inq) => (
                        <tr key={inq.id}>
                          <td><strong>{inq.vehicle_name}</strong></td>
                          <td>{titleCase(inq.inquiry_type)}</td>
                          <td>
                            <div>{inq.name}</div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{inq.phone}</div>
                          </td>
                          <td>{inq.offer_amount ? formatINR(inq.offer_amount) : formatDate(inq.preferred_date)}</td>
                          <td><span className={`badge ${STATUS_BADGE_MAP[inq.status] || 'badge-neutral'}`}>{inq.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ) : (
            <form className="card" style={{ padding: 28, display: 'flex', flexDirection: 'column', gap: 16 }} onSubmit={handleProfileSave}>
              <h2 style={{ fontSize: 22 }}>Profile & Account Settings</h2>
              <div className="grid-2" style={{ gap: 14 }}>
                <div className="field">
                  <label>First Name</label>
                  <input className="input" value={profileForm.first_name} onChange={(e) => setProfileForm({ ...profileForm, first_name: e.target.value })} />
                </div>
                <div className="field">
                  <label>Last Name</label>
                  <input className="input" value={profileForm.last_name} onChange={(e) => setProfileForm({ ...profileForm, last_name: e.target.value })} />
                </div>
                <div className="field">
                  <label>Email</label>
                  <input className="input" type="email" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
                </div>
                <div className="field">
                  <label>Phone</label>
                  <input className="input" value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
                </div>
                <div className="field">
                  <label>City</label>
                  <input className="input" value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} />
                </div>
                <div className="field">
                  <label>PIN Code</label>
                  <input className="input" value={profileForm.pin_code} onChange={(e) => setProfileForm({ ...profileForm, pin_code: e.target.value })} />
                </div>
              </div>
              <div className="field">
                <label>Address</label>
                <textarea className="textarea" rows={2} value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} />
              </div>
              <div className="field">
                <label>Bio</label>
                <textarea className="textarea" rows={2} value={profileForm.bio} onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })} />
              </div>
              <button type="submit" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
                Save Changes
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
