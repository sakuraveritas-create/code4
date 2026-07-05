import TimelineAxisSection from './sections/TimelineAxisSection';
import QuickActionsSection from './sections/QuickActionsSection';

export default function TimelinePage() {
  return (
    <div className="min-h-screen bg-background">
      <main className="space-y-4 md:space-y-6">
        <TimelineAxisSection />
        <QuickActionsSection />
      </main>
    </div>
  );
}
