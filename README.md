# Health Facility Accessibility System

[![Live Demo](https://img.shields.io/badge/Live_Demo-health--accessibility--system.vercel.app-00F5D4?style=for-the-badge&logo=vercel&logoColor=000)](https://health-accessibility-system.vercel.app)
[![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)](https://react.dev/)
[![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![PostGIS](https://img.shields.io/badge/PostGIS-336791?style=for-the-badge&logo=postgresql&logoColor=white)](https://postgis.net/)

A full-stack GIS spatial web application designed to evaluate, map, and analyze healthcare facility accessibility across Malawi. The platform calculates realistic walking travel times using road network analysis and identifies healthcare coverage deserts through heatmap spatial analysis.

---

## 🌟 Key Highlights

- 🗺️ **Interactive Geographic Map**: Seamless browsing and exploration of registered healthcare facilities across districts.
- 📍 **Nearest Facility Routing**: Click anywhere on the map or search by location to compute the nearest medical center and calculate walking routes.
- ⏱️ **Network-Based Travel Times**: Integrated with PostGIS and pgRouting to calculate authentic travel durations based on road networks rather than simple straight-line distance.
- 🔥 **Coverage Gap Heatmaps**: Visualizes healthcare deserts to inform resource allocation, medical logistics, and infrastructure planning.
- 🏥 **Detailed Facility Profiles**: View operational hours, emergency services, contact details, and facility capacities.

---

## 🏗️ Architecture & Tech Stack

### **Frontend (`/health_facilities/frontend`)**
- **React (Vite)** with TypeScript for responsive, type-safe UI components.
- **Leaflet & React-Leaflet** for geospatial map tiles, custom markers, route rendering, and choropleth layers.
- Modern CSS modules for responsive styling across mobile and desktop devices.

### **Backend & Spatial Services (`/health_facilities/backend`)**
- **Node.js & Express.js** with TypeScript powering RESTful API endpoints.
- **PostgreSQL + PostGIS**: Spatial database extension handling coordinates, spatial indexing (GIST), and polygon boundaries.
- **pgRouting**: Graph algorithm routing engine executing Dijkstra / A* queries on OSM road network datasets.

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18 or higher
- **PostgreSQL**: v14+ with **PostGIS** extension

### Quick Setup

1. **Clone the repository**:
   ```bash
   git clone https://github.com/ackeem27/Health-Accessibility-System.git
   cd Health-Accessibility-System/health_facilities
   ```

2. **Database Setup**:
   ```sql
   CREATE DATABASE health_accessibility;
   \c health_accessibility
   CREATE EXTENSION postgis;
   CREATE EXTENSION pgrouting;
   ```
   Import the schema:
   ```bash
   cd backend
   psql -U postgres -d health_accessibility -f src/models/schema.sql
   ```

3. **Install Dependencies & Start Services**:
   - Backend:
     ```bash
     cd backend
     npm install
     npm run dev
     ```
   - Frontend:
     ```bash
     cd ../frontend
     npm install
     npm run dev
     ```

For complete data import instructions and configuration options, see [DATA_IMPORT.md](health_facilities/DATA_IMPORT.md) and [health_facilities/README.md](health_facilities/README.md).
