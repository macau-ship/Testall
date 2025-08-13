
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Wrench } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">Analytics</h1>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Under Development</CardTitle>
          <CardDescription>This feature is currently being worked on.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col items-center justify-center gap-4 py-16 text-muted-foreground">
            <Wrench className="h-16 w-16" />
            <p className="text-lg">We're building something great!</p>
            <p>The analytics feature is not yet available. Please check back later.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
