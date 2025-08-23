
# ⚛️ Frontend Components Architecture

Comprehensive guide to HydroTracker's React component system, built with TypeScript, Tailwind CSS, and accessibility-first design principles.

## 🏗️ Component Architecture Overview

HydroTracker follows a **component-driven architecture** with clear separation of concerns:

```
components/
├── ui/                    # Base UI components (shadcn/ui)
│   ├── button.tsx        # Reusable button component
│   ├── card.tsx          # Container components
│   ├── dialog.tsx        # Modal dialogs
│   └── ...               # Other primitive components
├── [feature]/            # Feature-specific components
│   ├── hydration-progress.tsx
│   ├── quick-add-buttons.tsx
│   ├── activity-tracker.tsx
│   └── ...
└── layout/               # Layout components
    ├── bottom-navigation.tsx
    ├── theme-provider.tsx
    └── ...
```

### 🎯 Design Principles

1. **Composition over Inheritance**: Components are built by combining smaller, focused components
2. **Accessibility First**: Every component includes proper ARIA attributes and keyboard navigation
3. **Mobile-First Responsive**: Designed for touch interfaces with fallbacks for desktop
4. **Type Safety**: Full TypeScript coverage with proper prop interfaces
5. **Performance Optimized**: Lazy loading, memoization, and efficient re-renders

## 🧩 Core UI Components

### Button Component
```typescript
// components/ui/button.tsx
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
```

**Key Features:**
- **Variant System**: Multiple visual styles (default, outline, ghost, etc.)
- **Size Options**: Flexible sizing with consistent spacing
- **Accessibility**: Focus management and screen reader support
- **Polymorphic**: Can render as different elements via `asChild`

### Card Components
```typescript
// components/ui/card.tsx
export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "rounded-lg border bg-card text-card-foreground shadow-sm",
        className
      )}
      {...props}
    />
  )
);

export const CardHeader = React.forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("flex flex-col space-y-1.5 p-6", className)}
      {...props}
    />
  )
);

export const CardContent = React.forwardRef<HTMLDivElement, CardContentProps>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
  )
);
```

## 🌊 Hydration-Specific Components

### Hydration Progress Component
```typescript
// components/hydration-progress.tsx
import { useHydration } from "@/hooks/use-hydration";
import { Progress } from "@/components/ui/progress";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Droplets, Target } from "lucide-react";

export default function HydrationProgress() {
  const { todayIntake, user, isLoading } = useHydration();

  if (isLoading) {
    return <ProgressSkeleton />;
  }

  const dailyGoal = user?.dailyGoal || 2500;
  const totalAmount = todayIntake?.totalAmount || 0;
  const percentage = Math.min((totalAmount / dailyGoal) * 100, 100);
  const remaining = Math.max(dailyGoal - totalAmount, 0);

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-lg">
          <Droplets className="h-5 w-5 text-blue-500" />
          Today's Progress
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">
              {totalAmount}ml / {dailyGoal}ml
            </span>
            <span className="font-medium">{Math.round(percentage)}%</span>
          </div>
          <Progress 
            value={percentage} 
            className="h-3"
            aria-label={`Hydration progress: ${Math.round(percentage)}% complete`}
          />
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {(totalAmount / 1000).toFixed(1)}L
            </div>
            <div className="text-xs text-muted-foreground">Consumed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-amber-600">
              {(remaining / 1000).toFixed(1)}L
            </div>
            <div className="text-xs text-muted-foreground">Remaining</div>
          </div>
        </div>

        {/* Goal Achievement */}
        {percentage >= 100 && (
          <div className="flex items-center gap-2 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
            <Target className="h-4 w-4 text-green-600" />
            <span className="text-sm font-medium text-green-700 dark:text-green-300">
              🎉 Daily goal achieved! Great job staying hydrated!
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function ProgressSkeleton() {
  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <div className="h-6 w-40 bg-muted rounded animate-pulse" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="flex justify-between">
            <div className="h-4 w-24 bg-muted rounded animate-pulse" />
            <div className="h-4 w-12 bg-muted rounded animate-pulse" />
          </div>
          <div className="h-3 w-full bg-muted rounded animate-pulse" />
        </div>
        <div className="grid grid-cols-2 gap-4 pt-2">
          <div className="text-center space-y-1">
            <div className="h-8 w-16 bg-muted rounded animate-pulse mx-auto" />
            <div className="h-3 w-20 bg-muted rounded animate-pulse mx-auto" />
          </div>
          <div className="text-center space-y-1">
            <div className="h-8 w-16 bg-muted rounded animate-pulse mx-auto" />
            <div className="h-3 w-20 bg-muted rounded animate-pulse mx-auto" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
```

**Key Features:**
- **Real-time Updates**: Automatically reflects new water intake
- **Responsive Design**: Adapts to different screen sizes
- **Loading States**: Skeleton loading for better UX
- **Accessibility**: Proper ARIA labels and semantic markup
- **Visual Feedback**: Color-coded progress and achievement badges

### Quick Add Buttons Component
```typescript
// components/quick-add-buttons.tsx
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useHydration } from "@/hooks/use-hydration";
import { useSpeechRecognition } from "@/lib/speech-recognition";
import { Mic, MicOff, Plus, Droplets, Coffee, Wine } from "lucide-react";
import { toast } from "@/hooks/use-toast";

const QUICK_AMOUNTS = [
  { amount: 250, label: "Glass", icon: Droplets, color: "bg-blue-500" },
  { amount: 330, label: "Bottle", icon: Droplets, color: "bg-blue-600" },
  { amount: 500, label: "Large", icon: Droplets, color: "bg-blue-700" },
  { amount: 200, label: "Coffee", icon: Coffee, color: "bg-amber-600" },
];

export default function QuickAddButtons() {
  const { addWaterIntake } = useHydration();
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [customAmount, setCustomAmount] = useState("");

  const {
    isListening,
    transcript,
    startListening,
    stopListening,
    isSupported
  } = useSpeechRecognition();

  const handleQuickAdd = async (amount: number, type: string) => {
    try {
      await addWaterIntake.mutateAsync({
        amount,
        type: type.toLowerCase(),
        userId: "default-user"
      });
      
      toast({
        title: "Water logged! 💧",
        description: `Added ${amount}ml ${type.toLowerCase()}`,
        duration: 2000,
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to log water intake",
        variant: "destructive",
      });
    }
  };

  const handleVoiceCommand = () => {
    if (isListening) {
      stopListening();
      processVoiceInput(transcript);
    } else {
      startListening();
    }
  };

  const processVoiceInput = (input: string) => {
    // Parse voice input for amount and type
    const cleanInput = input.toLowerCase().trim();
    
    // Extract numbers
    const numberMatch = cleanInput.match(/(\d+)/);
    const amount = numberMatch ? parseInt(numberMatch[1]) : 250;
    
    // Determine type from keywords
    let type = "water";
    if (cleanInput.includes("coffee") || cleanInput.includes("cup")) {
      type = "coffee";
    } else if (cleanInput.includes("bottle")) {
      type = "bottle";
    } else if (cleanInput.includes("glass")) {
      type = "glass";
    }
    
    if (amount > 0 && amount <= 2000) {
      handleQuickAdd(amount, type);
      toast({
        title: "Voice command processed! 🎤",
        description: `Added ${amount}ml ${type} via voice`,
      });
    } else {
      toast({
        title: "Invalid amount",
        description: "Please say an amount between 1 and 2000ml",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5" />
          Quick Add
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Amount Buttons */}
        <div className="grid grid-cols-2 gap-2">
          {QUICK_AMOUNTS.map(({ amount, label, icon: Icon, color }) => (
            <Button
              key={amount}
              variant="outline"
              className="h-16 flex-col gap-1 hover:bg-accent"
              onClick={() => handleQuickAdd(amount, label)}
              disabled={addWaterIntake.isPending}
              data-testid={`quick-add-${amount}`}
            >
              <Icon className={`h-5 w-5 ${color.replace('bg-', 'text-')}`} />
              <span className="text-xs">{amount}ml</span>
              <span className="text-xs font-normal text-muted-foreground">
                {label}
              </span>
            </Button>
          ))}
        </div>

        {/* Custom Amount Input */}
        <div className="flex gap-2">
          <input
            type="number"
            placeholder="Custom amount (ml)"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="flex-1 px-3 py-2 text-sm border rounded-md bg-background"
            min="1"
            max="2000"
            data-testid="custom-amount-input"
          />
          <Button
            onClick={() => {
              const amount = parseInt(customAmount);
              if (amount > 0 && amount <= 2000) {
                handleQuickAdd(amount, "custom");
                setCustomAmount("");
              } else {
                toast({
                  title: "Invalid amount",
                  description: "Please enter amount between 1-2000ml",
                  variant: "destructive",
                });
              }
            }}
            disabled={!customAmount || addWaterIntake.isPending}
            data-testid="add-custom-amount"
          >
            Add
          </Button>
        </div>

        {/* Voice Input */}
        {isSupported && (
          <div className="border-t pt-4">
            <Button
              variant={isListening ? "destructive" : "secondary"}
              className="w-full"
              onClick={handleVoiceCommand}
              disabled={addWaterIntake.isPending}
              data-testid="voice-input-button"
            >
              {isListening ? (
                <>
                  <MicOff className="h-4 w-4 mr-2" />
                  Stop Listening
                </>
              ) : (
                <>
                  <Mic className="h-4 w-4 mr-2" />
                  Voice Input
                </>
              )}
            </Button>
            
            {isListening && (
              <div className="mt-2 p-2 bg-muted rounded text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <div className="animate-pulse w-2 h-2 bg-red-500 rounded-full" />
                  Listening... Say something like "250ml water" or "coffee cup"
                </div>
                {transcript && (
                  <div className="mt-1 font-medium">{transcript}</div>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

**Key Features:**
- **Multiple Input Methods**: Buttons, custom input, and voice commands
- **Voice Recognition**: Speech-to-text for hands-free operation
- **Visual Feedback**: Loading states, success/error messages
- **Accessibility**: Keyboard navigation and screen reader support
- **Data Validation**: Input sanitization and error handling

## 📱 Mobile-First Design

### Bottom Navigation Component
```typescript
// components/bottom-navigation.tsx
import { Link, useLocation } from "wouter";
import { Home, BarChart3, Target, User } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { icon: Home, label: "Home", href: "/" },
  { icon: BarChart3, label: "Stats", href: "/stats" },
  { icon: Target, label: "Goals", href: "/goals" },
  { icon: User, label: "Profile", href: "/profile" },
];

export default function BottomNavigation() {
  const [location] = useLocation();

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-background border-t z-50">
      <div className="max-w-md mx-auto">
        <div className="flex items-center justify-around py-2">
          {NAV_ITEMS.map(({ icon: Icon, label, href }) => {
            const isActive = location === href;
            
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex flex-col items-center justify-center min-w-0 flex-1 py-1 px-1 text-xs",
                  "focus:outline-none focus:ring-2 focus:ring-primary rounded-lg",
                  isActive
                    ? "text-primary"
                    : "text-muted-foreground hover:text-primary"
                )}
                aria-label={label}
                role="tab"
                aria-selected={isActive}
              >
                <Icon className={cn("h-5 w-5 mb-1", isActive && "text-primary")} />
                <span className={cn(
                  "text-xs font-medium truncate",
                  isActive ? "text-primary" : "text-muted-foreground"
                )}>
                  {label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
```

## 🎨 Theme and Styling

### Theme Provider Component
```typescript
// components/theme-provider.tsx
import { createContext, useContext, useEffect, useState } from "react";

type Theme = "dark" | "light" | "system";

interface ThemeProviderProps {
  children: React.ReactNode;
  defaultTheme?: Theme;
  storageKey?: string;
}

interface ThemeProviderState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

const ThemeProviderContext = createContext<ThemeProviderState | undefined>(undefined);

export function ThemeProvider({
  children,
  defaultTheme = "system",
  storageKey = "hydrotracker-ui-theme",
  ...props
}: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem(storageKey) as Theme) || defaultTheme
  );

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove("light", "dark");

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";
      root.classList.add(systemTheme);
      return;
    }

    root.classList.add(theme);
  }, [theme]);

  const value = {
    theme,
    setTheme: (theme: Theme) => {
      localStorage.setItem(storageKey, theme);
      setTheme(theme);
    },
  };

  return (
    <ThemeProviderContext.Provider {...props} value={value}>
      {children}
    </ThemeProviderContext.Provider>
  );
}

export const useTheme = () => {
  const context = useContext(ThemeProviderContext);
  if (context === undefined)
    throw new Error("useTheme must be used within a ThemeProvider");
  return context;
};
```

## ♿ Accessibility Features

### Screen Reader Support
```typescript
// Accessibility helpers
export const screenReaderOnly = "sr-only absolute -inset-px w-px h-px m-0 p-0 overflow-hidden whitespace-nowrap border-0";

// Usage in components
<span className={screenReaderOnly}>
  Current hydration level: {percentage}% of daily goal
</span>
```

### Keyboard Navigation
```typescript
// Keyboard event handling
const handleKeyDown = (event: React.KeyboardEvent) => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    onClick();
  }
};

// Focus management
const focusableElementsSelector = 
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export function trapFocus(element: HTMLElement) {
  const focusableElements = element.querySelectorAll(focusableElementsSelector);
  const firstElement = focusableElements[0] as HTMLElement;
  const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

  function handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'Tab') {
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          lastElement.focus();
          e.preventDefault();
        }
      } else {
        if (document.activeElement === lastElement) {
          firstElement.focus();
          e.preventDefault();
        }
      }
    }
  }

  element.addEventListener('keydown', handleKeyDown);
  firstElement?.focus();

  return () => element.removeEventListener('keydown', handleKeyDown);
}
```

## 🔄 Component Lifecycle

### Loading States
```typescript
// Skeleton components for loading states
export function HydrationSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-4 bg-muted rounded w-3/4" />
      <div className="h-8 bg-muted rounded w-full" />
      <div className="grid grid-cols-2 gap-4">
        <div className="h-16 bg-muted rounded" />
        <div className="h-16 bg-muted rounded" />
      </div>
    </div>
  );
}
```

### Error Boundaries
```typescript
// Error boundary component
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Component error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 border border-red-200 rounded-lg bg-red-50">
          <h3 className="text-red-800 font-medium">Something went wrong</h3>
          <p className="text-red-600 text-sm mt-1">
            Please refresh the page or try again later.
          </p>
        </div>
      );
    }

    return this.props.children;
  }
}
```

This component architecture provides a robust foundation for HydroTracker's user interface, ensuring accessibility, performance, and maintainability across all devices and user contexts.
