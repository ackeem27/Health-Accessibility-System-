## GROUP MEMBERS: THANDIWE NG'OMA BSC-COM-14-20
##                PRECIOUS KAPASA BSC-COM-31-21
##                LASTON MZUMALA  BSC-INF-27-22
##                ACKEEM LALI     BSC-COM-11-22

# Health Facility Accessibility System

A GIS web application that helps users find the nearest health facility in Malawi and calculates walking travel times using road network analysis. The system also identifies service gaps through heatmap visualization.

## 🚀 Features

- **Interactive Map**: View all health facilities across Malawi
- **Nearest Facility Search**: Click anywhere to find the closest health facility
- **Walking Route Calculation**: Get walking distance and estimated time
- **Service Gap Analysis**: Visualize underserved areas with heatmap
- **Facility Information**: View details including services, contact info, and location

## 🛠️ Tech Stack

### Backend
- **Express.js** - Web framework
- **TypeScript** - Type safety
- **PostgreSQL** - Database
- **PostGIS** - Spatial database extension
- **pgRouting** - Road network routing

### Frontend
- **React** - UI framework
- **Vite** - Build tool
- **TypeScript** - Type safety
- **Leaflet** - Map visualization
- **React-Leaflet** - React bindings for Leaflet

## 📋 Prerequisites

- **Node.js** (v18 or higher)
- **PostgreSQL** (v14 or higher)
- **PostGIS** extension
- **pgRouting** extension (optional, for road network routing)

## 🔧 Installation

### 1. Database Setup

Install PostgreSQL and PostGIS:

```bash
# Windows (using Chocolatey)
choco install postgresql postgis

# Or download from: https://www.postgresql.org/download/
```

Create database and enable extensions:

```sql
CREATE DATABASE health_accessibility;
\c health_accessibility

CREATE EXTENSION postgis;
CREATE EXTENSION pgrouting; -- Optional
```

Run the schema:

```bash
cd backend
psql -U postgres -d health_accessibility -f src/models/schema.sql
```

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your database credentials
# DATABASE_PASSWORD=your_password_here

# Run database setup (creates tables)
npm run db:setup
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# The .env file is already configured for local development
```

## 🎯 Running the Application

### Start Backend (Terminal 1)

```bash
cd backend
npm run dev
```

Backend will run on `http://localhost:3000`

### Start Frontend (Terminal 2)

```bash
cd frontend
npm run dev
```

Frontend will run on `http://localhost:5173`

### Verify Backend Health

Visit: `http://localhost:3000/health`

You should see:
```json
{
  "status": "healthy",
  "database": "connected",
  "postgis_version": "3.x.x"
}
```

## 📊 Importing Health Facility Data

If you have existing health facility data (CSV/JSON), see [Data Import Guide](docs/DATA_IMPORT.md).

The system includes sample data for testing:
- Kamuzu Central Hospital (Lilongwe)
- Blantyre District Hospital
- Zomba Central Hospital

## 🗺️ Road Network Setup (Optional)

For accurate walking route calculation, you need OpenStreetMap road data:

### Using osm2pgrouting (Linux/Mac)

```bash
cd backend/scripts
chmod +x setup-osm-roads.sh
./setup-osm-roads.sh
```

### Manual Setup (Windows)

1. Download Malawi OSM data: https://download.geofabrik.de/africa/malawi-latest.osm.pbf
2. Use `osm2pgrouting` tool to import roads into PostgreSQL
3. See detailed instructions in [docs/OSM_SETUP.md](docs/OSM_SETUP.md)

**Note**: Without road network data, the system will use straight-line distance calculations.

## 📖 API Documentation

See [API.md](docs/API.md) for complete API reference.

### Key Endpoints

- `GET /api/facilities` - Get all health facilities
- `POST /api/facilities/nearest` - Find nearest facility
- `POST /api/facilities/route` - Calculate walking route
- `GET /api/facilities/service-gaps` - Get heatmap data

## 🎨 Usage

1. **Open the application** at `http://localhost:5173`
2. **Click on the map** to set your location
3. **View results** showing:
   - Nearest health facility name and type
   - Walking distance in kilometers
   - Estimated walking time
   - Available services
4. **Toggle "Show Service Gaps"** to visualize underserved areas (red zones are >5km from any facility)

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Frontend tests
cd frontend
npm test
```

## 📁 Project Structure

```
health_facilities/
├── backend/
│   ├── src/
│   │   ├── config/          # Database configuration
│   │   ├── models/          # Database schema
│   │   ├── routes/          # API endpoints
│   │   └── index.ts         # Server entry point
│   ├── scripts/             # Utility scripts
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # React components
│   │   ├── services/        # API client
│   │   ├── App.tsx          # Main component
│   │   └── App.css          # Styles
│   └── package.json
└── README.md
```

## 🔒 Environment Variables

### Backend (.env)
```
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_NAME=health_accessibility
DATABASE_USER=postgres
DATABASE_PASSWORD=your_password
PORT=3000
WALKING_SPEED_KMH=5
SERVICE_GAP_THRESHOLD_KM=5
```

### Frontend (.env)
```
VITE_API_URL=http://localhost:3000/api
```

## 🐛 Troubleshooting

### Backend won't start
- Check PostgreSQL is running: `pg_isready`
- Verify database credentials in `.env`
- Ensure PostGIS extension is installed

### Map not loading
- Check backend is running on port 3000
- Verify CORS settings in backend
- Check browser console for errors

### No facilities showing
- Run database schema: `psql -d health_accessibility -f src/models/schema.sql`
- Import sample data or your own facility data

## 📝 License

MIT

## 👥 Contributors

Built for spatial analysis coursework - Health Facility Accessibility in Malawi


