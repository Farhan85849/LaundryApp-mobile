# 📱 Fahim Laundry — Frontend (Mobile)

> React Native + Expo Router app for the Fahim Laundry customer-facing mobile & web experience.

---

## 📁 Project Location

```
LaundryApp/
└── LaundryApp/
    └── mobile/           ← This project
        ├── src/
        │   ├── app/          ← All screens (Expo Router file-based routing)
        │   ├── components/   ← Reusable UI components
        │   ├── config/       ← API configuration & helpers
        │   ├── constants/    ← Design system tokens
        │   └── hooks/        ← Custom React hooks
        ├── assets/           ← Images, fonts, icons
        ├── app.json          ← Expo app configuration
        ├── package.json      ← Dependencies
        └── tsconfig.json     ← TypeScript configuration
```

---

## 🛠 Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| **React Native** | 0.88.1 | Cross-platform UI framework |
| **Expo** | ~58.0.26 | Development toolchain & SDK |
| **Expo Router** | ~58.0.32 | File-based navigation |
| **TypeScript** | ~6.0.3 | Type safety |
| **AsyncStorage** | 2.2.0 | Local profile data persistence |
| **React Native Reanimated** | 4.7.1 | Smooth animations |
| **Safe Area Context** | ~5.11.1 | Device-aware layout |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm** (comes with Node.js)
- A web browser (for `--web`) or Expo Go app on your phone

### 1. Install Dependencies

```powershell
cd LaundryApp\mobile
npm install
```

### 2. Start the Development Server

**For Web (browser):**
```powershell
npx expo start --web
```

**For Android (via Expo Go):**
```powershell
npx expo start --android
```

**For iOS (via Expo Go):**
```powershell
npx expo start --ios
```

> **Note:** The app will open in your browser at `http://localhost:8081` for web, or scan the QR code with Expo Go for mobile.

---

## 🌐 API Configuration

The frontend connects to the backend API via the config file:

**File:** `src/config/api.ts`

```typescript
// Default: deployed Vercel backend
export const API_BASE_URL =
  process.env.EXPO_PUBLIC_API_URL || "https://laundry-app-weld-eight.vercel.app/api";
```

### Switching to Local Backend

Create a `.env` file inside `mobile/`:

```env
EXPO_PUBLIC_API_URL=http://192.168.X.X:5000/api
```

> Replace `192.168.X.X` with your PC's local IP address. Your phone and PC must be on the **same Wi-Fi network**.

**Find your local IP:**
```powershell
ipconfig | findstr "IPv4"
```

---

## 📂 Screens & Routes

| Route / File | Screen | Description |
|---|---|---|
| `src/app/index.tsx` | **Home** | Hero banner, service grid, stats, quick access |
| `src/app/services.tsx` | **Services** | Full service listing with pricing |
| `src/app/place-order.tsx` | **Place Order** | Multi-step booking form with order confirmation |
| `src/app/orders.tsx` | **My Orders** | Phone-based order lookup & tracking |
| `src/app/profile.tsx` | **My Profile** | Save name, phone, address locally |
| `src/app/complaints.tsx` | **Complaints** | Submit feedback or complaints |
| `src/app/_layout.tsx` | **Root Layout** | Navigation stack & header config |

---

## 🎨 Design System

All design tokens live in `src/constants/design.ts`:

```typescript
Brand.primary      // #174D38 — Forest green
Brand.accent       // #2DA96A — Accent green
Neutral.bg         // #F5F7F5 — Page background
Neutral.surface    // #FFFFFF — Card surface
Shadow.card        // Elevation 3 card shadow
Radius.lg          // 16px border radius
Typography.headingLg  // Bold 20px heading
```

---

## 🧩 Key Components

| Component | File | Purpose |
|---|---|---|
| `FeedbackBanner` | `components/FeedbackBanner.tsx` | Inline error / success / info banners |

---

## 📱 Features

- ✅ **Book Laundry Pickup** — Select service, quantity, date & get order confirmation
- ✅ **Track Orders** — Look up orders by phone number
- ✅ **Auto-fill Profile** — Contact info saved locally & auto-filled on future orders
- ✅ **Date Presets** — Quick select Today / Tomorrow / +2 Days for pickup date
- ✅ **Live Order Summary** — Estimated total updates as you select service & quantity
- ✅ **Submit Complaints** — Feedback routed to backend
- ✅ **Cross-platform** — Runs on Web, Android, and iOS from one codebase
- ✅ **Professional Design System** — Consistent tokens for colours, typography, spacing, shadows

---

## 🔧 Available Scripts

```powershell
npm start            # Start Expo (interactive menu)
npx expo start --web   # Open in browser
npx expo start --android  # Open on Android
npx expo start --ios      # Open on iOS
```

---

## 🌍 Deployment (Web)

Build a static web export:

```powershell
npx expo export --platform web --output-dir dist
```

The `dist/` folder can then be deployed to **Netlify**, **Vercel**, or any static host.

---

## ⚠️ Known Notes

- `Alert.alert()` is a no-op on React Native Web — all alerts use the `FeedbackBanner` inline component instead.
- The `explore.tsx` screen is a default Expo template page and can be safely removed if not needed.

---

## 📞 Contact

**Fahim Laundry**  
F-8/2, Islamabad, Pakistan
