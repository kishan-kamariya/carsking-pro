# CarsKing Pro v2.0

A completely standalone, presentation-ready **Full-Stack Automotive Ecosystem** built separately from your original `c:\Users\DHRUV\carsking` folder (your original project was **not** modified).

## Tech Stack
- **Backend**: Django 5.2, Django REST Framework, SimpleJWT (with token rotation/refresh), `django-filter`, `drf-spectacular` (OpenAPI / Swagger UI), Pillow, SQLite.
- **Frontend**: React 19, Vite 6, React Router 7, Recharts, Lucide Icons, custom CSS Dark/Light Luxury Automotive Design System.

## One-Click Launch
Double-click `start-all.bat` in this folder to launch both servers and open `http://localhost:5173`.

## Manual Start
### 1. Backend
```powershell
cd backend
.\venv\Scripts\python.exe manage.py runserver 127.0.0.1:8000
```
- API Root: `http://127.0.0.1:8000/`
- Swagger UI: `http://127.0.0.1:8000/api/docs/`
- Django Admin: `http://127.0.0.1:8000/admin/`

### 2. Frontend
```powershell
cd frontend
npm run dev
```
- App URL: `http://localhost:5173`

## Demo Presentation Accounts
| Role | Username | Password |
| :--- | :--- | :--- |
| Buyer / Member | `demo` | `CarsKing@2026` |
| Verified Dealer | `carsking_motors` | `Dealer@2026` |
| Admin (Django) | `admin` | `Admin@2026` |

## Promo Codes (Accessories Store)
- `CARSKING10` — 10% off subtotal
- `VIP500` — ₹500 off orders above ₹2,500

## Key Modules Built
1. **Accounts (`accounts/`)**: JWT login (username or email), fixed user registration with `UserProfile` creation, profile update (`PATCH`), dashboard summary metrics.
2. **Vehicles (`vehicles/`)**: Full New / Used / Eco-Scrap catalog, image gallery, `django-filter` faceted filtering, search, ordering, wishlist toggle, compare endpoint, view counter, buyer inquiries/test drives, and instant fair-market/scrap valuation engine.
3. **Products (`products/`)**: Accessories & spare parts catalog with categories, discounts, compatibility, ratings, stock tracking.
4. **Orders (`orders/`)**: Atomic cart checkout, server-side stock deduction, promo codes, 18% GST calculation, shipping calculation, and invoice generation.
5. **Services (`services/`)**: Workshop packages, category filtering, doorstep pickup bookings, status management & cancellation.
6. **Analytics (`/api/stats/`)**: Live inventory counts, fuel breakdown, brand average prices, and city distribution feeding dashboard Recharts visualizations.
