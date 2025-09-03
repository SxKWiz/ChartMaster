import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ThemeToggle } from '@/components/layout/theme-toggle';

export default function SettingsPage() {
  return (
    <div className="p-4 md:p-6 space-y-6">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Customize your CryptoAI ChartMaster experience.
        </p>
      </header>

      <Card className="max-w-md">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Adjust the look and feel of the application.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <p className="font-medium">Theme</p>
            <ThemeToggle />
          </div>
          <p className="text-sm text-muted-foreground mt-2">
            Switch between light and dark mode.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
