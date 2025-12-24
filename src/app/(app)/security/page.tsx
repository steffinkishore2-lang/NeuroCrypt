import AnomalyDetector from './components/anomaly-detector';

export default function SecurityPage() {
    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight font-headline">Security Center</h1>
                <p className="text-muted-foreground">Analyze access patterns for potential threats using AI.</p>
            </div>
            <AnomalyDetector />
        </div>
    );
}
