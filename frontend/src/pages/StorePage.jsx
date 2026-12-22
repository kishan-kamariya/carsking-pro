import React, { useEffect, useState } from 'react';
import { Check, Search, ShoppingBag, ShoppingCart, Star, Tag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { api } from '../services/api';
import { formatINR } from '../utils/format';

export default function StorePage() {
  const { addToCart, setCartOpen, cart } = useApp();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getProductCategories().then(setCategories).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(true);
      api
        .getProducts({
          'category__slug': activeCat === 'all' ? '' : activeCat,
          search: search.trim(),
        })
        .then((data) => setProducts(Array.isArray(data) ? data : data?.results || []))
        .finally(() => setLoading(false));
    }, 150);
    return () => clearTimeout(timer);
  }, [activeCat, search]);

  return (
    <div>
      <section className="page-hero">
        <div className="container">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: 16 }}>
            <div>
              <span className="eyebrow">
                <ShoppingBag size={13} /> Genuine Automotive Gear
              </span>
              <h1>Accessories & Parts Store</h1>
              <p>
                Use promo code <strong>CARSKING10</strong> for 10% off or <strong>VIP500</strong> on orders over ₹2,500.
                Free express shipping above ₹2,999.
              </p>
            </div>
            <button className="btn btn-primary" onClick={() => setCartOpen(true)}>
              <ShoppingCart size={16} /> View Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </button>
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap', alignItems: 'center' }}>
            <div style={{ position: 'relative', minWidth: 260 }}>
              <input
                className="input"
                placeholder="Search dashcam, ceramic, EV..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: 36 }}
              />
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button
                className={`btn btn-sm ${activeCat === 'all' ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => setActiveCat('all')}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.slug}
                  className={`btn btn-sm ${activeCat === cat.slug ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => setActiveCat(cat.slug)}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="container section-sm" style={{ paddingBottom: 80 }}>
        {loading ? (
          <div className="grid-4">
            {[1, 2, 3, 4].map((n) => <div key={n} className="skeleton" style={{ height: 360 }} />)}
          </div>
        ) : (
          <div className="grid-4">
            {products.map((prod) => {
              const inCart = cart.some((item) => item.id === prod.id);
              return (
                <div key={prod.id} className="card card-hover" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative', height: 185, background: 'var(--surface-2)' }}>
                    <img src={prod.image_url} alt={prod.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    {prod.discount_percent > 0 && (
                      <span className="badge badge-accent" style={{ position: 'absolute', top: 10, left: 10 }}>
                        <Tag size={10} /> {prod.discount_percent}% OFF
                      </span>
                    )}
                  </div>

                  <div style={{ padding: 18, display: 'flex', flexDirection: 'column', flex: 1, gap: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11.5 }}>
                      <span style={{ color: 'var(--accent)', fontWeight: 700, textTransform: 'uppercase' }}>{prod.brand}</span>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, color: 'var(--gold)', fontWeight: 600 }}>
                        <Star size={12} fill="currentColor" /> {prod.rating}
                      </span>
                    </div>

                    <h3 style={{ fontSize: 15.5, lineHeight: 1.3 }}>{prod.name}</h3>
                    <p style={{ fontSize: 12.5, color: 'var(--text-secondary)', flex: 1 }}>
                      {prod.description}
                    </p>

                    <div style={{ fontSize: 11.5, color: 'var(--text-muted)' }}>
                      Fitment: {prod.compatibility}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, paddingTop: 6 }}>
                      <strong style={{ fontSize: 19, fontFamily: 'Space Grotesk, sans-serif' }}>
                        {formatINR(prod.price)}
                      </strong>
                      {prod.mrp && Number(prod.mrp) > Number(prod.price) && (
                        <span style={{ fontSize: 12.5, color: 'var(--text-muted)', textDecoration: 'line-through' }}>
                          {formatINR(prod.mrp)}
                        </span>
                      )}
                    </div>

                    <button
                      className={`btn btn-sm ${inCart ? 'btn-secondary' : 'btn-primary'}`}
                      style={{ width: '100%' }}
                      onClick={() => addToCart(prod)}
                      disabled={prod.stock === 0}
                    >
                      {inCart ? <><Check size={14} /> Add One More</> : <><ShoppingBag size={14} /> Add to Cart</>}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
