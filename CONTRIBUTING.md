# Contributing to HydroTracker

Thank you for your interest in contributing to HydroTracker! This guide will help you get started.

## 🚀 Quick Start

1. **Fork and Clone**
   ```bash
   git fork https://github.com/yourusername/hydrotracker.git
   git clone https://github.com/yourusername/hydrotracker.git
   cd hydrotracker
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Start Development**
   ```bash
   npm run dev
   ```

## 📝 Development Guidelines

### Code Style
- Use TypeScript strict mode
- Follow existing component patterns
- Use Tailwind CSS for styling
- Prefer composition over inheritance
- Write descriptive commit messages

### Component Structure
```tsx
// components/my-component.tsx
import { useState } from 'react';
import { Button } from '@/components/ui/button';

interface MyComponentProps {
  title: string;
  onAction?: () => void;
}

export default function MyComponent({ title, onAction }: MyComponentProps) {
  const [isActive, setIsActive] = useState(false);

  return (
    <div className="p-4 bg-white dark:bg-slate-800">
      <h2 className="text-lg font-semibold">{title}</h2>
      <Button 
        onClick={onAction}
        data-testid="button-my-action"
      >
        Action
      </Button>
    </div>
  );
}
```

### Accessibility Requirements
- Add `data-testid` attributes to interactive elements
- Include proper ARIA labels
- Ensure keyboard navigation works
- Test with screen readers
- Maintain high contrast ratios

### PWA Considerations
- Test offline functionality
- Verify service worker updates
- Check icon rendering on all devices
- Test installation flow
- Validate manifest.json changes

## 🧪 Testing

### Manual Testing Checklist
- [ ] Test on mobile devices (iOS/Android)
- [ ] Verify PWA installation works
- [ ] Test offline functionality
- [ ] Check voice input accuracy
- [ ] Verify accessibility features
- [ ] Test in high contrast mode

### Browser Testing
Test on these minimum versions:
- Chrome 90+
- Safari 14+
- Firefox 88+
- Edge 90+

## 📱 Mobile Testing

### iOS Testing
1. Open Safari on iOS device
2. Navigate to development URL
3. Tap Share → Add to Home Screen
4. Test app functionality
5. Verify push notifications work

### Android Testing
1. Open Chrome on Android device
2. Navigate to development URL
3. Install app when prompted
4. Test all features
5. Check background sync

## 🎯 Contribution Areas

### High Priority
- Accessibility improvements
- PWA functionality enhancements
- Voice recognition accuracy
- Offline sync reliability
- Mobile performance optimization

### Feature Requests
- New hydration tracking methods
- Additional accessibility options
- Enhanced emergency features
- Social sharing capabilities
- Integration with fitness apps

### Bug Reports
When reporting bugs, include:
- Device and browser information
- Steps to reproduce
- Expected vs actual behavior
- Screenshots or recordings
- Console error messages

## 📋 Pull Request Process

1. **Create Feature Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make Changes**
   - Follow coding standards
   - Add tests if applicable
   - Update documentation
   - Test thoroughly

3. **Commit Changes**
   ```bash
   git add .
   git commit -m "feat: add new hydration tracking method"
   ```

4. **Push and Create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

5. **PR Requirements**
   - Clear description of changes
   - Link to related issues
   - Screenshots for UI changes
   - Test results on mobile devices

## 🏗️ Architecture Guidelines

### Frontend Structure
```
client/src/
├── components/        # Reusable UI components
│   ├── ui/           # Base UI components (shadcn/ui)
│   └── [feature]/    # Feature-specific components
├── hooks/            # Custom React hooks
├── pages/            # Route-level components
├── lib/              # Utilities and configurations
└── types/            # TypeScript type definitions
```

### State Management
- Use TanStack Query for server state
- React hooks for local component state
- Context API for global app state
- Avoid prop drilling

### API Design
- RESTful endpoints
- Consistent error handling
- Zod schema validation
- TypeScript interfaces

## 🔧 Environment Setup

### Required Tools
- Node.js 18+
- TypeScript 5+
- Git

### Recommended VS Code Extensions
- TypeScript and JavaScript Language Features
- Tailwind CSS IntelliSense
- ESLint
- Prettier
- Auto Rename Tag

### Development Commands
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run type-check   # Check TypeScript types
```

## 📖 Documentation

### Update Documentation When:
- Adding new features
- Changing API endpoints
- Modifying PWA configuration
- Adding accessibility features
- Changing development setup

### Documentation Standards
- Use clear, simple language
- Include code examples
- Add screenshots for UI changes
- Update README.md for major changes
- Maintain inline code comments

## 🤝 Community Guidelines

### Be Respectful
- Use inclusive language
- Respect different perspectives
- Provide constructive feedback
- Help newcomers

### Communication
- Use GitHub issues for bug reports
- Use discussions for questions
- Keep conversations focused
- Be patient with responses

## 🚨 Security

### Reporting Security Issues
- Email: security@hydrotracker.app
- Do not create public issues for security vulnerabilities
- Allow time for fix before disclosure

### Security Considerations
- Validate all user inputs
- Sanitize data before storage
- Use HTTPS in production
- Implement proper CORS policies

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for helping make HydroTracker better for outdoor adventurers everywhere! 🏔️💧