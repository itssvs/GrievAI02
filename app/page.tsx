import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Download, Brain, AlertTriangle, TrendingUp, FileText } from 'lucide-react';

export default function Home() {
  const processSteps = [
    {
      icon: Download,
      title: 'Ingest Grievances',
      description: 'Collect citizen complaints from multiple portals',
    },
    {
      icon: Brain,
      title: 'Understand with NLP',
      description: 'Classify and extract key information automatically',
    },
    {
      icon: AlertTriangle,
      title: 'Detect Systemic Issues',
      description: 'Identify patterns indicating broader problems',
    },
    {
      icon: TrendingUp,
      title: 'Prioritize by Impact',
      description: 'Rank issues by urgency and vulnerable populations',
    },
    {
      icon: FileText,
      title: 'Recommend Action',
      description: 'Generate data-driven administrative recommendations',
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-slate-100">
      {/* Header */}
      <header className="border-b bg-white shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="h-8 w-8 rounded bg-blue-600" />
              <span className="text-xl font-bold text-slate-900">GrievAI</span>
            </div>
            <Link href="/dashboard">
              <Button variant="outline">Dashboard</Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <h1 className="mb-6 text-5xl font-bold text-slate-900">
          From Citizen Complaints to Governance Intelligence
        </h1>
        <p className="mx-auto mb-8 max-w-2xl text-lg text-slate-600">
          GrievAI transforms scattered citizen grievances into actionable insights for public administrators.
          Using natural language processing and pattern detection, we identify systemic issues before they escalate.
        </p>
        <Link href="/dashboard">
          <Button size="lg" className="gap-2">
            Open Governance Dashboard
            <ArrowRight className="h-5 w-5" />
          </Button>
        </Link>
      </section>

      {/* Process Visualization */}
      <section className="container mx-auto px-4 py-16">
        <h2 className="mb-12 text-center text-3xl font-bold text-slate-900">How GrievAI Works</h2>
        <div className="relative">
          {/* Connection Line */}
          <div className="absolute left-0 right-0 top-1/2 hidden h-0.5 bg-blue-200 lg:block" style={{ transform: 'translateY(-50%)' }} />
          
          {/* Process Cards */}
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-5">
            {processSteps.map((step, index) => (
              <Card key={index} className="relative bg-white transition-shadow hover:shadow-lg">
                <CardHeader className="text-center">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-blue-100">
                    <step.icon className="h-8 w-8 text-blue-600" />
                  </div>
                  <CardTitle className="text-lg">{step.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-center">{step.description}</CardDescription>
                </CardContent>
                {/* Step Number */}
                <div className="absolute -top-3 left-1/2 flex h-6 w-6 -translate-x-1/2 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
                  {index + 1}
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="bg-white py-16">
        <div className="container mx-auto px-4">
          <h2 className="mb-12 text-center text-3xl font-bold text-slate-900">Key Features</h2>
          <div className="grid gap-8 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle>Real-Time Intelligence</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Monitor grievance patterns as they emerge. Get early warnings about potential systemic failures
                  before they affect more citizens.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Vulnerability-Aware</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Automatically identifies complaints from vulnerable populations—elderly, widows, disabled citizens—
                  ensuring their issues receive priority attention.
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Actionable Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">
                  Move beyond dashboards. Get concrete, data-backed administrative actions you can implement
                  immediately to resolve systemic issues.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <Card className="mx-auto max-w-2xl bg-blue-50">
          <CardHeader>
            <CardTitle className="text-2xl">Ready to Transform Your Governance?</CardTitle>
            <CardDescription className="text-base">
              See how GrievAI can help you identify and resolve systemic issues affecting your citizens.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard">
              <Button size="lg" className="gap-2">
                Explore Dashboard
                <ArrowRight className="h-5 w-5" />
              </Button>
            </Link>
          </CardContent>
        </Card>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white py-8">
        <div className="container mx-auto px-4 text-center text-sm text-slate-600">
          <p>GrievAI - Citizen Grievance Intelligence & Warning System</p>
          <p className="mt-2">Built with Next.js, TypeScript, and PostgreSQL</p>
        </div>
      </footer>
    </div>
  );
}
