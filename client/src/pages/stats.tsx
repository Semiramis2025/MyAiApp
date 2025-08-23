import BottomNavigation from "@/components/bottom-navigation";

export default function Stats() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 pb-20">
      <header className="bg-white dark:bg-slate-800 shadow-sm border-b border-slate-200 dark:border-slate-700 sticky top-0 z-30">
        <div className="max-w-md mx-auto px-4 py-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <i className="fas fa-chart-line text-white text-sm" aria-hidden="true" />
            </div>
            <h1 className="text-xl font-bold text-primary">Statistics</h1>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-4 py-6">
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-8 shadow-sm border border-slate-200 dark:border-slate-700 text-center">
          <i className="fas fa-chart-line text-4xl text-slate-300 dark:text-slate-600 mb-4" aria-hidden="true" />
          <h2 className="text-xl font-semibold mb-2">Statistics Coming Soon</h2>
          <p className="text-slate-600 dark:text-slate-400">
            Track your hydration trends, weekly progress, and personal records.
          </p>
        </div>
      </main>

      <BottomNavigation />
    </div>
  );
}
