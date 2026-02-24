import { useState, useRef } from "react";
import HeroSection from "@/components/HeroSection";
import InputDashboard from "@/components/InputDashboard";
import ResultsDashboard from "@/components/ResultsDashboard";
import { TorquePoint, VehicleParams, OptimizationResult, computeOptimization } from "@/lib/calculations";

const Index = () => {
  const [view, setView] = useState<"hero" | "input" | "results">("hero");
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const inputRef = useRef<HTMLDivElement>(null);

  const handleStart = () => {
    setView("input");
    setTimeout(() => inputRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
  };

  const handleCompute = (torqueCurve: TorquePoint[], params: VehicleParams) => {
    const res = computeOptimization(torqueCurve, params);
    setResult(res);
    setView("results");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-background">
      {view === "hero" && <HeroSection onStart={handleStart} />}

      {view === "input" && (
        <div ref={inputRef}>
          {/* Header bar */}
           <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border px-6 py-4">
            <div className="max-w-5xl mx-auto flex items-center justify-between">
              <h1 className="font-display font-black text-lg tracking-[0.1em]">
                <span className="text-primary">GR</span>OPTIMIZER
              </h1>
              <button
                onClick={() => setView("hero")}
                className="text-xs font-display tracking-[0.1em] uppercase text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Back
              </button>
            </div>
          </header>
          <InputDashboard onCompute={handleCompute} />
        </div>
      )}

      {view === "results" && result && (
        <div>
          <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border px-6 py-4">
            <div className="max-w-6xl mx-auto flex items-center justify-between">
              <h1 className="font-display font-black text-lg tracking-[0.1em]">
                <span className="text-primary">GR</span>OPTIMIZER
              </h1>
              <button
                onClick={() => setView("input")}
                className="text-xs font-display tracking-[0.1em] uppercase text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Modify Inputs
              </button>
            </div>
          </header>
          <ResultsDashboard result={result} />
        </div>
      )}
    </div>
  );
};

export default Index;
