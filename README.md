# FuelEU Maritime Compliance Platform

A full-stack compliance dashboard for the **FuelEU Maritime Regulation (EU) 2023/1805**, implementing GHG intensity tracking, Compliance Balance (CB) calculation, banking (Article 20), and pooling (Article 21).

---

## Architecture Summary

Both frontend and backend follow **Hexagonal Architecture (Ports & Adapters)**:

```
core/
  domain/        ← Pure entities & formulas (no framework deps)
  application/   ← Use-cases orchestrating domain logic
  ports/         ← Interfaces (inbound + outbound)

adapters/
  inbound/http/  ← Express route handlers (backend)
  ui/components/ ← React components (frontend)
  outbound/pg/   ← PostgreSQL repository implementations
  infrastructure/← API client (frontend)
```

**Key principle:** The `core` has zero knowledge of Express, React, or PostgreSQL. All I/O happens through port interfaces.

---

## Key Formula

```
Energy in Scope (MJ) = fuelConsumption (t) × 41,000 MJ/t
Compliance Balance   = (89.3368 − actualGHG) × Energy in Scope
```
- Positive CB → Surplus (ship is compliant)
- Negative CB → Deficit (ship must offset)

---

## Setup & Run

### Prerequisites
- Node.js 18+
- PostgreSQL 14+
- npm

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env with your DATABASE_URL

npm install
npm run migrate    # Creates tables
npm run seed       # Seeds 5 routes
npm run dev        # Starts on http://localhost:3001
```

### Frontend

```bash
cd frontend
npm install
npm run dev        # Starts on http://localhost:5173
```

The frontend proxies `/api/*` → `http://localhost:3001` via Vite config.

---

## Running Tests

```bash
# Backend unit tests
cd backend && npm test

# With coverage
cd backend && npm run test:coverage
```

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/routes` | All routes (filterable by vesselType, fuelType, year) |
| POST | `/routes/:routeId/baseline` | Set a route as baseline |
| GET | `/routes/comparison` | Baseline vs all other routes |
| GET | `/compliance/cb?shipId=&year=` | Compute & store CB snapshot |
| GET | `/compliance/adjusted-cb?shipId=&year=` | CB after banking adjustments |
| GET | `/banking/records?shipId=&year=` | All bank entries for a ship |
| POST | `/banking/bank` | Bank surplus CB `{ shipId, year, amount }` |
| POST | `/banking/apply` | Apply banked CB to deficit `{ shipId, year, amount }` |
| POST | `/pools` | Create compliance pool `{ year, members[] }` |
| GET | `/pools/:id` | Get pool details |

---

## Sample Requests

```bash
# Get all routes
curl http://localhost:3001/routes

# Set baseline
curl -X POST http://localhost:3001/routes/R001/baseline

# Compute CB
curl "http://localhost:3001/compliance/cb?shipId=R001&year=2024"

# Bank surplus
curl -X POST http://localhost:3001/banking/bank \
  -H "Content-Type: application/json" \
  -d '{"shipId":"R002","year":2024,"amount":500000}'

# Create pool
curl -X POST http://localhost:3001/pools \
  -H "Content-Type: application/json" \
  -d '{"year":2024,"members":[{"shipId":"R001","cbBefore":-100000},{"shipId":"R002","cbBefore":200000}]}'
```

---

## Seed Data

| routeId | vesselType | fuelType | year | ghgIntensity | isBaseline |
|---------|-----------|----------|------|-------------|-----------|
| R001 | Container | HFO | 2024 | 91.0 | ✅ |
| R002 | BulkCarrier | LNG | 2024 | 88.0 | — |
| R003 | Tanker | MGO | 2024 | 93.5 | — |
| R004 | RoRo | HFO | 2025 | 89.2 | — |
| R005 | Container | LNG | 2025 | 90.5 | — |

---

## References

- [FuelEU Maritime Regulation (EU) 2023/1805](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:32023R1805)
- Annex IV — GHG Intensity calculation methodology
- Article 20 — Banking of compliance surplus
- Article 21 — Pooling of compliance balances
