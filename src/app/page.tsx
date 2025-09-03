import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Bot, Users, History, Settings2 } from 'lucide-react';

const features = [
  {
    icon: <Bot className="h-8 w-8 text-accent" />,
    title: 'Single-Agent Analysis',
    description:
      'Utilize a single, powerful AI agent to perform a quick and strict analysis of chart data, providing a concise trade signal.',
  },
  {
    icon: <Users className="h-8 w-8 text-accent" />,
    title: 'Multi-Agent Analysis',
    description:
      'Leverage a team of four AI agents that cross-review analyses, supervised by a final agent to produce a high-confidence, consensus-based trade signal.',
  },
  {
    icon: <History className="h-8 w-8 text-accent" />,
    title: 'Analysis History',
    description:
      'Keep track of all past analyses. Review trade signals and AI insights to refine your strategy over time.',
  },
  {
    icon: <Settings2 className="h-8 w-8 text-accent" />,
    title: 'Customizable Experience',
    description:
      'Tailor the app to your preferences. Switch between dark and light modes for optimal viewing comfort in any environment.',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-center min-h-full p-4 md:p-8">
      <div className="max-w-4xl w-full">
        <header className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
            Welcome to CryptoAI ChartMaster
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Your intelligent partner for advanced cryptocurrency chart analysis.
          </p>
        </header>

        <main>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map((feature) => (
              <Card key={feature.title} className="flex flex-col">
                <CardHeader className="flex flex-row items-center gap-4">
                  {feature.icon}
                  <div>
                    <CardTitle className="text-xl">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <CardDescription>{feature.description}</CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </main>

        <footer className="text-center mt-12 text-sm text-muted-foreground">
          <p>
            Start by navigating to the 'Analysis' page to run your first AI chart analysis.
          </p>
        </footer>
      </div>
    </div>
  );
}
