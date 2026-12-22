import React from 'react';
import { Link } from 'react-router-dom';
import { Car, ExternalLink, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <Link to="/" className="brand" style={{ marginBottom: 14, display: 'inline-flex' }}>
              <span className="brand-mark">
                <Car size={20} />
              </span>
              <span className="brand-text">
                Cars<span>King</span>
                <small className="brand-sub">PRO ECOSYSTEM</small>
              </span>
            </Link>
            <p style={{ color: 'var(--text-secondary)', fontSize: 14, maxWidth: 340, lineHeight: 1.7 }}>
              Gujarat’s next-generation automotive platform uniting verified new & pre-owned cars,
              eco-certified scrap recycling, workshop servicing, genuine accessories, and smart financing.
            </p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              <span className="badge badge-emerald">
                <ShieldCheck size={12} /> 200-Point Inspected
              </span>
              <span className="badge badge-gold">ISO Certified Recycling</span>
            </div>
          </div>

          <div>
            <h4>Marketplace</h4>
            <div className="footer-links">
              <Link to="/buy-cars">All Vehicles</Link>
              <Link to="/buy-cars?vehicle_type=used">Certified Used Cars</Link>
              <Link to="/buy-cars?vehicle_type=new">Brand New Launches</Link>
              <Link to="/buy-cars?vehicle_type=scrap">Eco-Scrap Vehicles</Link>
              <Link to="/sell-car">Sell Your Car</Link>
            </div>
          </div>

          <div>
            <h4>Ecosystem</h4>
            <div className="footer-links">
              <Link to="/services">Workshop Services</Link>
              <Link to="/store">Accessories Store</Link>
              <Link to="/calculator">EMI & Valuation Tool</Link>
              <Link to="/dashboard">Member Dashboard</Link>
              <a href="http://127.0.0.1:8000/api/docs/" target="_blank" rel="noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                Swagger API Docs <ExternalLink size={12} />
              </a>
            </div>
          </div>

          <div>
            <h4>Showroom Hub</h4>
            <div className="footer-links">
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <MapPin size={15} color="var(--accent)" /> SG Highway, Ahmedabad, GJ
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Phone size={15} color="var(--accent)" /> +91 98765 43210
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Mail size={15} color="var(--accent)" /> concierge@carsking.in
              </span>
            </div>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© 2026 CarsKing Pro. Built with Django REST Framework & React 19.</span>
          <div style={{ display: 'flex', gap: 18 }}>
            <span>Ahmedabad</span>
            <span>Surat</span>
            <span>Vadodara</span>
            <span>Rajkot</span>
            <span>Anand</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
