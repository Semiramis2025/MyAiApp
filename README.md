# 💧 HydroTracker - Hydration Tracking PWA

A complete Progressive Web App designed for outdoor adventurers and active individuals. Track your hydration, set goals, monitor activities, and receive smart reminders - all with full offline support and native app-like experience.

![HydroTracker Screenshot](./docs/screenshot-home.png)

## ✨ Features

### 🎯 Core Functionality
- **Smart Water Tracking** - Log water intake with customizable amounts and container types
- **Goal Management** - Set daily hydration goals based on activity level and weather
- **Activity Monitoring** - Track outdoor activities that affect hydration needs
- **Progress Visualization** - Real-time progress tracking with intuitive charts
- **Recent History** - View and manage your hydration timeline

### 🔊 Accessibility & Voice
- **Voice Input** - Hands-free water logging using speech recognition
- **High Contrast Mode** - Enhanced visibility for outdoor use
- **Screen Reader Support** - Full ARIA compliance for visually impaired users
- **Keyboard Navigation** - Complete keyboard accessibility
- **Touch-Friendly** - Large buttons optimized for gloved hands

### 📱 Progressive Web App
- **Native Installation** - Install to home screen like a native app
- **Offline Support** - Full functionality without internet connection
- **Push Notifications** - Smart hydration reminders
- **Background Sync** - Data syncs when connection returns
- **App Shortcuts** - Quick actions from home screen icon

### ⚡ Emergency Features
- **Dehydration Alerts** - Automatic warnings after 3+ hours without water
- **Emergency Contacts** - Quick access to emergency services
- **Location Awareness** - Weather-based hydration recommendations

## 🚀 Quick Start

### Prerequisites
- Node.js 18 or higher
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/hydrotracker.git
   cd hydrotracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   ```
   http://localhost:5000
   ```

### Mobile Testing
- **iOS Safari**: Open app URL → Share → Add to Home Screen
- **Android Chrome**: Visit app → Install prompt will appear automatically
- **Desktop**: Look for install icon in address bar

## 🏗️ Architecture

### Frontend
- **React 18** with TypeScript for type safety
- **Vite** for fast development and optimized builds
- **Tailwind CSS** with custom design system
- **shadcn/ui** components built on Radix UI
- **TanStack Query** for server state management
- **Wouter** for lightweight routing

### Backend
- **Express.js** RESTful API server
- **TypeScript** for full-stack type safety
- **In-memory storage** (ready for PostgreSQL upgrade)
- **Zod validation** for request/response schemas

### PWA Stack
- **Service Worker** for offline functionality and caching
- **Web App Manifest** for installation and app metadata
- **Push Notifications** for hydration reminders
- **Background Sync** for offline data persistence

## 📁 Project Structure

```
hydrotracker/
├── client/                 # React frontend
│   ├── public/
│   │   ├── icons/         # PWA icons (all sizes)
│   │   ├── manifest.json  # PWA manifest
│   │   └── sw.js          # Service worker
│   └── src/
│       ├── components/    # Reusable UI components
│       ├── hooks/         # Custom React hooks
│       ├── pages/         # Route components
│       └── lib/           # Utilities and configurations
├── server/                # Express.js backend
│   ├── index.ts          # Server entry point
│   ├── routes.ts         # API route definitions
│   └── storage.ts        # Data storage interface
├── shared/               # Shared TypeScript schemas
└── README.md
```

## 🔧 Configuration

### Environment Variables
Create a `.env` file for production deployments:

```env
NODE_ENV=production
PORT=5000
DATABASE_URL=postgresql://... # For PostgreSQL upgrade
```

### PWA Customization
Edit `client/public/manifest.json` to customize:
- App name and description
- Theme colors
- App shortcuts
- Icon paths

## 🌐 Deployment

### Replit Deployment (Recommended)
1. Connect repository to Replit
2. Configure deployment settings
3. Deploy with one click

### Other Platforms
Works on any Node.js hosting platform:
- Vercel
- Netlify
- Railway
- Heroku

### Production Checklist
- [ ] Set `NODE_ENV=production`
- [ ] Configure database connection
- [ ] Update manifest URLs for production domain
- [ ] Test PWA installation on mobile devices
- [ ] Verify offline functionality
- [ ] Test push notifications

## 🧪 Testing

### Manual Testing
1. **Installation**: Test PWA installation on iOS and Android
2. **Offline**: Disconnect internet and verify functionality
3. **Voice**: Test voice input in different environments
4. **Notifications**: Verify push notification delivery
5. **Accessibility**: Test with screen readers and keyboard navigation

### Browser Support
- ✅ Chrome 90+ (Android/Desktop)
- ✅ Safari 14+ (iOS/macOS)
- ✅ Firefox 88+
- ✅ Edge 90+

## 🔒 Privacy & Security

### Data Storage
- All data stored locally in browser
- No personal information transmitted to servers
- Optional cloud sync (coming soon)

### Permissions
- **Notifications**: For hydration reminders
- **Microphone**: For voice input only
- **Location**: For weather-based recommendations (optional)

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

### Development Guidelines
- Follow TypeScript strict mode
- Use existing component patterns
- Maintain accessibility standards
- Test PWA functionality on mobile

## 📱 Mobile App Store

While HydroTracker is a PWA that can be installed directly from the browser, it can also be packaged for app stores using:
- **PWABuilder** for Microsoft Store
- **Bubblewrap** for Google Play Store
- **Capacitor** for iOS App Store

## 📄 License

MIT License - see [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Issues**: [GitHub Issues](https://github.com/yourusername/hydrotracker/issues)
- **Discussions**: [GitHub Discussions](https://github.com/yourusername/hydrotracker/discussions)
- **Email**: support@hydrotracker.app

## 🎯 Roadmap

### v2.0 Planned Features
- [ ] Cloud sync across devices
- [ ] Social challenges and leaderboards
- [ ] Integration with fitness trackers
- [ ] Advanced weather API integration
- [ ] Customizable reminder schedules
- [ ] Hydration analytics and insights

---

**Built for adventurers, by adventurers.** 🏔️

Stay hydrated, stay safe, explore more! 💧