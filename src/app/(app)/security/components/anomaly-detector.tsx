'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { MOCK_ACCESS_LOGS } from '@/lib/data';
import { analyzeAccessPatterns } from '@/ai/flows/anomaly-detection';
import type { AnomalyDetectionOutput } from '@/ai/flows/anomaly-detection';
import { Loader2, AlertTriangle, CheckCircle, BrainCircuit, ShieldEllipsis } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function AnomalyDetector() {
  const [logs, setLogs] = useState(MOCK_ACCESS_LOGS.trim());
  const [result, setResult] = useState<AnomalyDetectionOutput | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const response = await analyzeAccessPatterns({ accessLogs: logs });
      setResult(response);
    } catch (e) {
      console.error(e);
      setError('Failed to analyze logs. The AI service may be unavailable.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid gap-8 md:grid-cols-2 items-start">
      <Card>
        <CardHeader>
          <CardTitle>Access Log Input</CardTitle>
          <CardDescription>Paste or edit access logs below, then click "Analyze" to have the AI identify anomalies.</CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96 w-full rounded-md border">
            <Textarea
              value={logs}
              onChange={(e) => setLogs(e.target.value)}
              className="h-96 font-code text-xs border-0 focus-visible:ring-0"
              placeholder="Paste access logs here..."
            />
          </ScrollArea>
          <Button onClick={handleAnalyze} disabled={isLoading} className="mt-4 w-full">
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              'Analyze Logs'
            )}
          </Button>
        </CardContent>
      </Card>

      <Card className="min-h-[580px]">
        <CardHeader>
          <CardTitle>AI Analysis Report</CardTitle>
          <CardDescription>Results from the anomaly detection analysis will appear here.</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading && (
            <div className="flex flex-col items-center justify-center h-96 gap-4 text-muted-foreground">
              <BrainCircuit className="h-16 w-16 text-primary animate-pulse" />
              <p>AI is thinking...</p>
            </div>
          )}
          {error && (
            <div className="flex flex-col items-center justify-center h-96 text-destructive gap-4">
              <AlertTriangle className="h-16 w-16" />
              <p>{error}</p>
            </div>
          )}
          {!isLoading && !error && !result && (
             <div className="flex flex-col items-center justify-center h-96 text-muted-foreground gap-4">
              <BrainCircuit className="h-16 w-16" />
              <p>Analysis report will appear here.</p>
            </div>
          )}
          {result && (
            <ScrollArea className="h-96">
              <div className="space-y-6 pr-4">
                <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><CheckCircle className="h-5 w-5 text-green-500" /> Summary</h3>
                  <p className="text-sm text-muted-foreground mt-1">{result.summary}</p>
                </div>
                <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><AlertTriangle className="h-5 w-5 text-yellow-500" /> Detected Anomalies</h3>
                  {result.anomalies.length > 0 ? (
                    <ul className="mt-2 space-y-3">
                      {result.anomalies.map((anomaly, index) => (
                        <li key={index} className="flex items-start gap-3">
                          <Badge variant="destructive" className="mt-1">Anomaly</Badge>
                          <span className="text-sm text-muted-foreground">{anomaly}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground mt-1">No significant anomalies detected.</p>
                  )}
                </div>
                 <div>
                  <h3 className="font-semibold flex items-center gap-2 mb-2"><ShieldEllipsis className="h-5 w-5 text-blue-500" /> Recommendations</h3>
                  {result.recommendations?.length > 0 ? (
                    <ul className="mt-2 space-y-3">
                      {result.recommendations.map((rec, index) => (
                        <li key={index} className="flex items-start gap-3">
                           <Badge variant="outline" className="mt-1">Action</Badge>
                          <span className="text-sm text-muted-foreground">{rec}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted-foreground mt-1">No recommendations at this time.</p>
                  )}
                </div>
                <div>
                  <h3 className="font-semibold mb-2">AI Reasoning</h3>
                   <p className="text-sm text-muted-foreground mt-1 bg-muted/50 p-3 rounded-md border">{result.reasoning}</p>
                </div>
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
