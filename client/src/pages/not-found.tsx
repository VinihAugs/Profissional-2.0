import { Link } from "wouter";
import { AlertTriangle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background text-foreground">
      <div className="bg-card p-8 md:p-12 rounded-lg border border-border shadow-2xl max-w-md w-full text-center">
        <div className="flex justify-center mb-6">
          <AlertTriangle className="h-16 w-16 text-primary animate-pulse" />
        </div>
        
        <h1 className="text-4xl font-display font-bold mb-4 tracking-tight">404 Page Not Found</h1>
        <p className="text-muted-foreground mb-8 font-sans">
          The page you are looking for does not exist or has been moved.
        </p>

        <Link href="/" className="inline-flex items-center justify-center px-6 py-3 bg-primary text-primary-foreground font-bold uppercase tracking-widest hover:bg-primary/90 transition-colors w-full rounded-sm">
          Return Home
        </Link>
      </div>
    </div>
  );
}
