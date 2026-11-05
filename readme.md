# ATLA 🌍

ATLA is a modern country intelligence platform that aggregates data from the REST Countries API and World Bank API to provide comparative statistics, global rankings, and interactive visualizations for countries around the world.

The project focuses on combining multiple public data sources into a unified analytics experience while exploring caching strategies, data normalization, interactive visualization, and production-oriented backend practices.

<img width="1920" height="1080" alt="image" src="https://github.com/user-attachments/assets/833b1c51-e9af-4bd8-ad50-0a1e519f20cc" />

---

## 🚀 Features

### 🌐 Interactive 3D Globe

Explore countries through an interactive 3D globe built with Three.js, providing a visual and engaging way to navigate global data.

### 📊 National Rankings & Leaderboards

Rank countries across multiple indicators, including:

* GDP
* GDP Per Capita
* Population
* Area
* Literacy Rate
* Internet Usage
* Life Expectancy

### ⚖️ Side-by-Side Country Comparison

Compare two countries using interactive radar charts and comparative statistics to highlight economic, demographic, and technological differences.

### ⚡ Two-Layer Caching System

A hybrid caching architecture combines:

* In-memory caching for fast access
* SQLite persistence for durability

API responses are cached to reduce external requests and improve performance.

### 🔄 Automatic Data Preloading

Frequently used datasets and indicators are loaded during server startup to improve responsiveness for ranking and comparison requests.

### 🛡️ Security & Reliability

Includes:

* CORS configuration
* Request rate limiting with Flask-Limiter
* Security headers
* Input validation
* Production-ready deployment using Waitress

---

## 🛠️ Tech Stack

### Frontend

* React 18
* TypeScript
* Vite
* TailwindCSS
* Framer Motion
* Three.js
* D3-Geo
* Recharts
* React Router v6

### Backend

* Python
* Flask
* Waitress
* SQLite
* Requests

---

## 📂 Project Structure

```text
atla/
├── backend/
│   ├── app.py
│   ├── db.py
│   ├── atla.db
│   ├── services/
│   │   ├── __init__.py
│   │   ├── cache.py
│   │   ├── rest_countries.py
│   │   └── world_bank.py
│   └── requirements.txt
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── hooks/
│   │   ├── lib/
│   │   ├── types/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── start.sh
├── start_prod.sh
├── start_prod.ps1
└── test_prod.py
```

---

## 🎯 Project Goals

This project was built to explore:

* Data aggregation from multiple APIs
* Backend caching strategies
* Interactive data visualization
* Full-stack application architecture
* Performance optimization techniques
* Secure API development practices

---

## 🚦 Getting Started

### Prerequisites

* Node.js (v18+)
* Python (v3.9+)

### Quick Start

```bash
chmod +x start.sh
./start.sh
```

This script installs backend dependencies, starts the Flask server, installs frontend dependencies, and launches the Vite development server.

### Manual Setup

#### Backend

```bash
cd backend
pip install -r requirements.txt
python app.py
```

#### Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 🛡️ Production Deployment

### Windows (PowerShell)

```powershell
.\start_prod.ps1
```

### Linux/macOS

```bash
chmod +x start_prod.sh
./start_prod.sh
```

The production setup uses Waitress as the WSGI server for handling concurrent requests.

---

## 🔌 API Endpoints

| Endpoint                          | Method | Description                 |
| --------------------------------- | ------ | --------------------------- |
| `/api/countries`                  | GET    | List all countries          |
| `/api/countries/<code>`           | GET    | Retrieve country metadata   |
| `/api/countries/<code>/dashboard` | GET    | Retrieve country indicators |
| `/api/compare?a=<code>&b=<code>`  | GET    | Compare two countries       |
| `/api/rankings/<metric>`          | GET    | Retrieve rankings by metric |
| `/api/health`                     | GET    | Service health information  |

### Supported Metrics

* population
* area
* gdp
* gdpPerCapita
* lifeExpectancy
* internetUsage
* literacyRate

---

## 🧠 Technical Challenges

### Data Normalization

The REST Countries API and World Bank API provide data in different formats and structures. A normalization layer was implemented to create a consistent country model across the application.

### Performance Optimization

To reduce repeated external API requests, a two-layer caching strategy was implemented using in-memory storage and SQLite persistence.

### Comparative Visualization

Country metrics vary significantly in scale. Data processing and normalization techniques were used to make radar-chart comparisons more meaningful.

---

## 🧪 Testing

Run the test suite:

```bash
pip install requests
python test_prod.py
```

The test suite verifies:

* API health endpoints
* Security headers
* CORS configuration
* Rate-limiting behavior
* Endpoint availability

---

## 📚 Data Sources

* REST Countries API
* World Bank API

---

## 📄 License

This project is intended for educational, portfolio, and learning purposes.
