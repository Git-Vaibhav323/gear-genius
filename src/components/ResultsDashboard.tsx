import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  ResponsiveContainer, ReferenceLine, AreaChart, Area,
} from "recharts";
import { OptimizationResult } from "@/lib/calculations";
import { Timer, Gauge, Zap, Flag, ArrowUpRight } from "lucide-react";

interface ResultsDashboardProps {
  result: OptimizationResult;
}

const GEAR_COLORS = [
  "hsl(0, 85%, 55%)",
  "hsl(199, 89%, 48%)",
  "hsl(45, 100%, 50%)",
  "hsl(142, 71%, 45%)",
  "hsl(280, 65%, 60%)",
  "hsl(30, 90%, 55%)",
];

const ResultsDashboard = ({ result }: ResultsDashboardProps) => {
  const { gearCurves, shiftPoints, tractionLimitForce, simResult } = result;

  const allSpeeds = new Set<number>();
  gearCurves.forEach((gc) => gc.points.forEach((p) => allSpeeds.add(Math.round(p.speed * 10) / 10)));
  const sortedSpeeds = Array.from(allSpeeds).sort((a, b) => a - b);

  const step = Math.max(1, Math.floor(sortedSpeeds.length / 300));
  const sampledSpeeds = sortedSpeeds.filter((_, i) => i % step === 0);

  const chartData = sampledSpeeds.map((speed) => {
    const row: Record<string, number> = { speed };
    gearCurves.forEach((gc) => {
      const pt = gc.points.find((p) => Math.abs(p.speed - speed) < 0.5);
      if (pt) row[`gear${gc.gear}`] = Math.round(pt.tractiveForce);
    });
    row.tractionLimit = Math.round(tractionLimitForce);
    return row;
  });

  const sprintData = simResult.timeHistory.map((h) => ({
    time: Math.round(h.t * 1000) / 1000,
    speed: Math.round(h.v * 3.6 * 10) / 10,
    distance: Math.round(h.d * 10) / 10,
  }));

  return (
    <section className="py-16 px-6 relative">
      <div className="absolute inset-0 carbon-fiber opacity-[0.02]" />
      <div className="max-w-6xl mx-auto relative">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-[2px] w-8 bg-primary" />
            <span className="text-[10px] font-display font-semibold tracking-[0.3em] uppercase text-primary">Analysis Complete</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-display font-black tracking-tight">
            OPTIMIZATION <span className="text-primary">RESULTS</span>
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">Review your tractive effort curves, shift points, and sprint simulation.</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          <KPICard icon={Timer} label="0–75M SPRINT" value={`${simResult.time}s`} accent />
          <KPICard icon={Gauge} label="MAX SPEED" value={`${simResult.maxSpeed} km/h`} />
          <KPICard icon={Zap} label="SHIFT POINTS" value={`${shiftPoints.length}`} />
          <KPICard icon={Flag} label="TRACTION LIMIT" value={`${Math.round(tractionLimitForce)} N`} />
        </div>

        {/* Tractive Effort Chart */}
        <div className="glass-panel p-6 mb-8 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-primary via-primary/50 to-transparent" />
          <h3 className="font-display font-bold text-sm tracking-[0.1em] uppercase mb-4">Tractive Effort vs Speed</h3>
          <ResponsiveContainer width="100%" height={400}>
            <LineChart data={chartData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 18%)" />
              <XAxis dataKey="speed" stroke="hsl(220, 10%, 50%)"
                label={{ value: "Speed (km/h)", position: "insideBottomRight", offset: -5, fill: "hsl(220, 10%, 50%)" }} />
              <YAxis stroke="hsl(220, 10%, 50%)"
                label={{ value: "Force (N)", angle: -90, position: "insideLeft", fill: "hsl(220, 10%, 50%)" }} />
              <Tooltip contentStyle={{
                background: "hsl(220, 20%, 10%)", border: "1px solid hsl(220, 15%, 18%)",
                borderRadius: "8px", color: "hsl(0, 0%, 95%)",
              }} />
              <Legend />
              {gearCurves.map((gc) => (
                <Line key={gc.gear} type="monotone" dataKey={`gear${gc.gear}`} name={`Gear ${gc.gear}`}
                  stroke={GEAR_COLORS[(gc.gear - 1) % GEAR_COLORS.length]} strokeWidth={2} dot={false} />
              ))}
              <Line type="monotone" dataKey="tractionLimit" name="Traction Limit"
                stroke="hsl(0, 85%, 55%)" strokeWidth={2} strokeDasharray="8 4" dot={false} />
              {shiftPoints.map((sp) => (
                <ReferenceLine key={`shift-${sp.fromGear}`} x={Math.round(sp.speed * 10) / 10}
                  stroke="hsl(45, 100%, 50%)" strokeDasharray="4 4" strokeWidth={1} />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Shift Points Table */}
          <div className="glass-panel p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-accent via-accent/50 to-transparent" />
            <h3 className="font-display font-bold text-sm tracking-[0.1em] uppercase mb-4 flex items-center gap-2">
              <ArrowUpRight className="w-4 h-4 text-primary" />
              Optimal Shift Points
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border text-muted-foreground">
                    <th className="pb-2 text-left font-display text-[10px] tracking-[0.2em] uppercase">Shift</th>
                    <th className="pb-2 text-right font-display text-[10px] tracking-[0.2em] uppercase">Speed</th>
                    <th className="pb-2 text-right font-display text-[10px] tracking-[0.2em] uppercase">RPM</th>
                  </tr>
                </thead>
                <tbody>
                  {shiftPoints.map((sp) => (
                    <tr key={sp.fromGear} className="border-b border-border/50">
                      <td className="py-3 font-display font-bold text-sm">
                        G{sp.fromGear} → G{sp.toGear}
                      </td>
                      <td className="py-3 text-right text-primary font-display font-semibold">{sp.speed.toFixed(1)} km/h</td>
                      <td className="py-3 text-right text-muted-foreground">{Math.round(sp.rpm)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Sprint Chart */}
          <div className="glass-panel p-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-primary via-primary/50 to-transparent" />
            <h3 className="font-display font-bold text-sm tracking-[0.1em] uppercase mb-4">0–75m Sprint Profile</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={sprintData}>
                <defs>
                  <linearGradient id="speedGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(0, 85%, 55%)" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(0, 85%, 55%)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 18%)" />
                <XAxis dataKey="time" stroke="hsl(220, 10%, 50%)"
                  label={{ value: "Time (s)", position: "insideBottomRight", offset: -5, fill: "hsl(220, 10%, 50%)" }} />
                <YAxis stroke="hsl(220, 10%, 50%)"
                  label={{ value: "Speed (km/h)", angle: -90, position: "insideLeft", fill: "hsl(220, 10%, 50%)" }} />
                <Tooltip contentStyle={{
                  background: "hsl(220, 20%, 10%)", border: "1px solid hsl(220, 15%, 18%)",
                  borderRadius: "8px", color: "hsl(0, 0%, 95%)",
                }} />
                <Area type="monotone" dataKey="speed" stroke="hsl(0, 85%, 55%)" fill="url(#speedGrad)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </section>
  );
};

function KPICard({ icon: Icon, label, value, accent }: { icon: React.ElementType; label: string; value: string; accent?: boolean }) {
  return (
    <div className={`glass-panel p-5 text-center relative overflow-hidden ${accent ? 'border-primary/30' : ''}`}>
      {accent && <div className="absolute top-0 left-0 w-full h-[2px] bg-primary" />}
      <Icon className="w-5 h-5 text-primary mx-auto mb-2" />
      <div className="text-2xl font-display font-black text-foreground">{value}</div>
      <div className="text-[10px] text-muted-foreground mt-1 font-display tracking-[0.15em]">{label}</div>
    </div>
  );
}

export default ResultsDashboard;
