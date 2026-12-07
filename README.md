# FashionHub — Contemporary Luxury Online Clothing Platform

A full-featured, responsive luxury fashion e-commerce frontend built with **React 19**, **React Router**, **Vite**, and **Lucide React**, designed for seamless future integration with a **Python FastAPI + PostgreSQL + JWT** backend.

---

## Project Structure

```text
shopping/
├── README.md
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/
        ├── assets/
        ├── components/         # Reusable UI (Navbar, CartDrawer, ProductCard, SizeGuideModal, Footer, etc.)
        ├── context/            # State management (AuthContext, CartContext, WishlistContext, StoreContext, ToastContext)
        ├── data/               # Curated Men's & Women's fashion catalog, categories, collections, mock orders
        ├── hooks/              # Custom hooks (useLocalStorage)
        ├── layouts/            # MainLayout (AnnouncementBar, Sticky Navbar, CartDrawer, Footer)
        ├── pages/              # Storefront, Listing, Product Details, Cart, Checkout, Auth, Account, Admin Studio
        ├── services/           # FastAPI-ready REST API layer (apiClient, auth, products, categories, cart, orders, users)
        ├── styles/             # Design tokens, global styles, component & page CSS
        ├── App.jsx
        └── main.jsx
```

---

## Implemented Features

- **Home Page**: Rotating announcement bar, sticky responsive navigation with Men's & Women's category dropdowns, global search, hero editorial banner, Men/Women split showcase, Trending Collections, New Arrivals, Best Sellers, Promotional Archive Banner, Newsletter validation, and dark editorial footer.
- **Men's & Women's Fashion**:
  - Men: T-shirts, Shirts, Jeans, Trousers, Jackets, Shoes, Accessories
  - Women: Tops, Dresses, Jeans, Ethnic Wear, Jackets, Shoes, Accessories
- **Product Listing & Filtering**: Search bar, department filter, multi-category filter, size chips, price brackets, color swatches, and sorting (Popularity, Newest, Price Low-to-High, Price High-to-Low, Highest Discount).
- **Product Details Page**: Multi-image thumbnail gallery, interactive color swatches, size selector with validation, Size Guide modal, quantity controls, Add to Shopping Bag, Buy Now, Wishlist toggle, collapsible specification accordions, and Related Products.
- **Shopping Cart & Slide-Over Drawer**: Persistent `localStorage` cart, quantity controls, item removal, complimentary shipping progress bar ($150 threshold), promo code support (`LUXE10` for 10% off, `WELCOME15` for 15% off), and subtotal/delivery/total breakdown.
- **Checkout Flow**: Pre-filled saved addresses, form validation, Online Payment (Card) placeholder & Cash on Delivery options, and live order creation.
- **Direct Access**: No login gate required—browse, checkout, manage your account, and access `/admin` directly.
- **User Account**: Profile management, My Orders with live 5-step Order Tracking timeline, Wishlist management with Move-to-Bag, and Saved Addresses CRUD.
- **Admin Dashboard (`/admin`)**: Real-time KPI cards (Total Sales, Orders, Customers, Catalog Pieces), Product Management (Add / Edit / Delete products), Order Management (live status updates reflected in user tracking), and Customer Directory.

---

## Running Locally

### Prerequisites
- **Node.js** >= 18.x (tested on v26.12.1)
- **npm** >= 9.x

### Setup & Launch

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables (optional — `.env` is preconfigured for local mock mode):
   ```bash
   cp .env.example .env
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```
5. Open your browser to `http://localhost:5173`.

### Production Build

```bash
cd frontend
npm run build
npm run preview
```

---

## FastAPI Backend Integration Guide

The service layer in `frontend/src/services/` is pre-wired to switch from mock data to a live Python FastAPI backend:

1. Update `frontend/.env`:
   ```env
   VITE_API_BASE_URL=http://localhost:8000/api/v1
   VITE_USE_MOCK_API=false
   ```
2. `apiClient.js` automatically attaches `Authorization: Bearer <jwt_token>` to authenticated requests and normalizes FastAPI `detail` error responses.
3. No API keys or secrets are stored in frontend source code.
