# Weather Dashboard

A comprehensive React/Next.js dashboard for visualizing dynamic weather data over time with interactive map-based polygon analysis. This application allows users to create spatial regions on a map, assign weather data sources, and visualize how weather conditions change over time with color-coded polygons.

![Dashboard Overview](public/screenshots/dashboard-overview.png)

## 🌟 Features

### 📅 Timeline Control
- **30-day sliding window** with hourly resolution
- **Interactive timeline slider** with dual-ended range selection
- **Play/pause functionality** for automatic time progression
- **Manual navigation** with step forward/backward controls
- **Real-time updates** as time progresses

### 🗺️ Interactive Map
- **Leaflet-powered mapping** with OpenStreetMap tiles
- **Polygon drawing tools** - click to create custom regions
- **Visual drawing feedback** with dashed preview lines
- **Polygon completion** by clicking the first point
- **Map controls** with zoom and reset view functionality

### 📊 Data Source Management
- **Configurable data sources** with customizable thresholds
- **Color-coded visualization** based on data values
- **Threshold operators**: \`<\`, \`<=\`, \`>\`, \`>=\`, \`=\`
- **Dynamic threshold rules** with custom labels and colors
- **Real-time value display** for each polygon

### 🌡️ Weather API Integration
- **Open-Meteo API** integration for historical weather data
- **Automatic data fetching** based on polygon centroids
- **Temperature data** with fallback mock data for demos
- **Hourly data resolution** with time-based updates

### 🎨 Dynamic Polygon Coloring
- **Real-time color updates** based on weather data
- **Threshold-based color mapping** with custom rules
- **Visual feedback** as timeline changes
- **Polygon management** with creation, deletion, and editing

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   \`\`\`bash
   git clone <dashboard-slider>
   cd dashboard-dashboard
   \`\`\`

2. **Install dependencies**
   \`\`\`bash
   npm install
   # or
   yarn install
   \`\`\`

3. **Run the development server**
   \`\`\`bash
   npm run dev
   # or
   yarn dev
   \`\`\`

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

### Building for Production

\`\`\`bash
npm run build
npm start
\`\`\`

## 📚 Libraries and Technologies

### Core Framework
- **Next.js 14** - React framework with App Router
- **React 19** - UI library with latest features
- **TypeScript** - Type-safe development

### UI Components
- **shadcn/ui** - Modern, accessible component library
- **Tailwind CSS** - Utility-first CSS framework
- **Lucide React** - Beautiful icon library
- **Radix UI** - Headless UI primitives

### Mapping & Visualization
- **Leaflet** - Interactive map library
- **OpenStreetMap** - Map tile provider
- **Dynamic imports** - SSR-safe map loading

### Data & API
- **Open-Meteo API** - Weather data provider
- **Fetch API** - HTTP client for data fetching
- **Custom hooks** - State management and data flow

### Development Tools
- **ESLint** - Code linting
- **Prettier** - Code formatting
- **PostCSS** - CSS processing

## 🎯 How to Use

### 1. Timeline Navigation
- Use the **timeline slider** at the top to navigate through time
- **Drag the white indicator** to jump to specific times
- **Click play/pause** for automatic progression
- **Use step controls** for precise hour-by-hour navigation

### 2. Drawing Polygons
- Click **"Draw Polygon"** to start drawing mode
- **Click on the map** to add points to your polygon
- **Click the first point again** to complete the polygon
- **Click "Stop Drawing"** to exit drawing mode

### 3. Configuring Data Sources
- View **data sources** in the left sidebar
- **Add custom thresholds** with operators and colors
- **Assign data sources** to polygons via dropdown
- **Monitor real-time values** as time changes

### 4. Managing Polygons
- **View all polygons** in the sidebar with current values
- **Delete polygons** using the trash icon
- **Change data sources** for existing polygons
- **Click polygons on map** for detailed popups

### 5. Map Controls
- **Reset View** - Return to default Berlin coordinates
- **Zoom controls** - Use mouse wheel or map controls
- **Pan around** - Click and drag to explore different areas

## 🏗️ Architecture & Design

### Component Structure
\`\`\`
app/
├── page.tsx                 # Main dashboard component
components/
├── timeline-slider.tsx      # Timeline control component
├── data-source-sidebar.tsx  # Data source management
├── map-controls.tsx         # Map control buttons
├── interactive-map.tsx      # Leaflet map integration
└── ui/                      # shadcn/ui components
\`\`\`

### Key Design Decisions

**🎨 Responsive Design**
- Mobile-first approach with Tailwind CSS
- Flexible sidebar and main content areas
- Scalable components for different screen sizes

**⚡ Performance Optimization**
- Dynamic imports for Leaflet to avoid SSR issues
- Efficient state management with React hooks
- Debounced API calls to prevent excessive requests

**🔧 Type Safety**
- Full TypeScript implementation
- Strict type checking for all components
- Interface definitions for complex data structures

**🌐 API Integration**
- RESTful API calls to Open-Meteo
- Error handling with fallback mock data
- Efficient data caching and state management

## 🔧 Configuration

### Environment Variables
No environment variables required - the app uses public APIs.

### Customization Options
- **Default map center**: Modify coordinates in \`interactive-map.tsx\`
- **Data sources**: Add new sources in \`page.tsx\`
- **Color schemes**: Update threshold colors in sidebar
- **Time ranges**: Adjust default time windows

## 🐛 Troubleshooting

### Common Issues

**Map not loading**
- Ensure internet connection for OpenStreetMap tiles
- Check browser console for JavaScript errors
- Verify Leaflet is loading correctly

**Weather data not updating**
- Check Open-Meteo API availability
- Verify polygon coordinates are valid
- Mock data will be used if API fails

**Drawing not working**
- Ensure "Draw Polygon" mode is active
- Click directly on map, not UI elements
- Complete polygons by clicking first point

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (\`git checkout -b feature/amazing-feature\`)
3. Commit your changes (\`git commit -m 'Add amazing feature'\`)
4. Push to the branch (\`git push origin feature/amazing-feature\`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- **Open-Meteo** for providing free weather data API
- **OpenStreetMap** contributors for map data
- **Leaflet** team for the excellent mapping library
- **shadcn** for the beautiful UI component library
- **Vercel** for hosting and deployment platform

---

**Built with ❤️ using React, Next.js, and TypeScript**
