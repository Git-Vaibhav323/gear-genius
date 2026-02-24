import { useState, useRef } from "react";
import { Upload, Plus, Trash2, ChevronDown, ChevronUp, Wrench, Activity } from "lucide-react";
import { TorquePoint, VehicleParams, parseCSV } from "@/lib/calculations";

interface InputDashboardProps {
  onCompute: (torqueCurve: TorquePoint[], params: VehicleParams) => void;
}

const DEFAULT_TORQUE: TorquePoint[] = [
  { rpm: 3000, torque: 30 },
  { rpm: 4000, torque: 35 },
  { rpm: 5000, torque: 40 },
  { rpm: 6000, torque: 45 },
  { rpm: 7000, torque: 48 },
  { rpm: 8000, torque: 50 },
  { rpm: 9000, torque: 49 },
  { rpm: 10000, torque: 46 },
  { rpm: 11000, torque: 42 },
  { rpm: 12000, torque: 36 },
];

const InputDashboard = ({ onCompute }: InputDashboardProps) => {
  const fileRef = useRef<HTMLInputElement>(null);
  const [torqueCurve, setTorqueCurve] = useState<TorquePoint[]>(DEFAULT_TORQUE);
  const [showTorqueTable, setShowTorqueTable] = useState(false);
  const [mass, setMass] = useState(280);
  const [tyreRadius, setTyreRadius] = useState(0.23);
  const [frictionCoeff, setFrictionCoeff] = useState(1.5);
  const [finalDriveRatio, setFinalDriveRatio] = useState(3.5);
  const [primaryRatio, setPrimaryRatio] = useState(2.13);
  const [gearRatios, setGearRatios] = useState<number[]>([2.5, 1.85, 1.45, 1.15]);

  const handleCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      const parsed = parseCSV(text);
      if (parsed.length > 1) setTorqueCurve(parsed);
    };
    reader.readAsText(file);
  };

  const addGear = () => setGearRatios([...gearRatios, 1.0]);
  const removeGear = (i: number) => setGearRatios(gearRatios.filter((_, idx) => idx !== i));
  const updateGear = (i: number, val: number) => {
    const next = [...gearRatios];
    next[i] = val;
    setGearRatios(next);
  };

  const addTorquePoint = () => {
    const last = torqueCurve[torqueCurve.length - 1];
    setTorqueCurve([...torqueCurve, { rpm: last.rpm + 500, torque: last.torque }]);
  };

  const removeTorquePoint = (i: number) => {
    if (torqueCurve.length <= 2) return;
    setTorqueCurve(torqueCurve.filter((_, idx) => idx !== i));
  };

  const updateTorquePoint = (i: number, field: "rpm" | "torque", val: number) => {
    const next = [...torqueCurve];
    next[i] = { ...next[i], [field]: val };
    setTorqueCurve(next);
  };

  const handleSubmit = () => {
    const sorted = [...torqueCurve].sort((a, b) => a.rpm - b.rpm);
    onCompute(sorted, {
      mass,
      tyreRadius,
      frictionCoeff,
      finalDriveRatio,
      primaryRatio,
      gearRatios,
    });
  };

  return (
    <section className="py-16 px-6 relative">
      <div className="absolute inset-0 carbon-fiber opacity-[0.02]" />
      <div className="max-w-5xl mx-auto relative">
        {/* Section header */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-[2px] w-8 bg-primary" />
            <span className="text-[10px] font-display font-semibold tracking-[0.3em] uppercase text-primary">Configuration</span>
          </div>
          <h2 className="text-3xl md:text-4xl font-display font-black tracking-tight">
            INPUT <span className="text-primary">PARAMETERS</span>
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">Configure your engine and vehicle data below.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {/* Engine Torque */}
          <div className="glass-panel p-6 space-y-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-primary via-primary/50 to-transparent" />
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded border border-primary/30 bg-primary/5 flex items-center justify-center">
                <Activity className="w-4 h-4 text-primary" />
              </div>
              <h3 className="font-display font-bold text-sm tracking-[0.1em] uppercase">Engine Torque Curve</h3>
            </div>

            {/* CSV Upload */}
            <input type="file" accept=".csv,.txt" ref={fileRef} onChange={handleCSV} className="hidden" />
            <button
              onClick={() => fileRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 py-3 border-2 border-dashed border-border rounded-lg text-muted-foreground hover:border-primary hover:text-primary transition-colors text-sm"
            >
              <Upload className="w-4 h-4" />
              Upload CSV (RPM, Torque)
            </button>

            {/* Torque table toggle */}
            <button
              onClick={() => setShowTorqueTable(!showTorqueTable)}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              {showTorqueTable ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              {torqueCurve.length} points — {showTorqueTable ? "Hide" : "Edit manually"}
            </button>

            {showTorqueTable && (
              <div className="space-y-2 max-h-64 overflow-y-auto pr-2">
                {torqueCurve.map((pt, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      type="number"
                      value={pt.rpm}
                      onChange={(e) => updateTorquePoint(i, "rpm", +e.target.value)}
                      className="w-full bg-secondary border border-border rounded px-3 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none transition-colors"
                      placeholder="RPM"
                    />
                    <input
                      type="number"
                      value={pt.torque}
                      onChange={(e) => updateTorquePoint(i, "torque", +e.target.value)}
                      className="w-full bg-secondary border border-border rounded px-3 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none transition-colors"
                      placeholder="Nm"
                    />
                    <button onClick={() => removeTorquePoint(i)} className="text-muted-foreground hover:text-destructive transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button onClick={addTorquePoint} className="flex items-center gap-1 text-sm text-primary hover:brightness-110">
                  <Plus className="w-4 h-4" /> Add Point
                </button>
              </div>
            )}
          </div>

          {/* Vehicle Parameters */}
          <div className="glass-panel p-6 space-y-4 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-accent via-accent/50 to-transparent" />
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded border border-accent/30 bg-accent/5 flex items-center justify-center">
                <Wrench className="w-4 h-4 text-accent" />
              </div>
              <h3 className="font-display font-bold text-sm tracking-[0.1em] uppercase">Vehicle Parameters</h3>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <FieldInput label="Mass (kg)" value={mass} onChange={setMass} />
              <FieldInput label="Tyre Radius (m)" value={tyreRadius} onChange={setTyreRadius} step={0.01} />
              <FieldInput label="Friction Coeff (μ)" value={frictionCoeff} onChange={setFrictionCoeff} step={0.1} />
              <FieldInput label="Final Drive Ratio" value={finalDriveRatio} onChange={setFinalDriveRatio} step={0.1} />
              <FieldInput label="Primary Ratio" value={primaryRatio} onChange={setPrimaryRatio} step={0.01} />
            </div>

            {/* Gear ratios */}
            <div className="pt-2">
              <label className="text-xs text-muted-foreground mb-2 block font-display tracking-wide uppercase">Gear Ratios</label>
              <div className="space-y-2">
                {gearRatios.map((gr, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-[10px] text-primary font-display font-bold w-8 tracking-wider">G{i + 1}</span>
                    <input
                      type="number"
                      value={gr}
                      step={0.05}
                      onChange={(e) => updateGear(i, +e.target.value)}
                      className="w-full bg-secondary border border-border rounded px-3 py-1.5 text-sm text-foreground focus:border-primary focus:outline-none transition-colors"
                    />
                    {gearRatios.length > 1 && (
                      <button onClick={() => removeGear(i)} className="text-muted-foreground hover:text-destructive transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
                <button onClick={addGear} className="flex items-center gap-1 text-sm text-primary hover:brightness-110">
                  <Plus className="w-4 h-4" /> Add Gear
                </button>
              </div>
            </div>
          </div>

                  </div>

        {/* Compute Button */}
        <div className="mt-10 text-center">
          <button
            onClick={handleSubmit}
            className="group inline-flex items-center gap-3 px-12 py-4 bg-primary text-primary-foreground font-display font-bold text-sm tracking-[0.2em] uppercase rounded glow-red hover:brightness-110 transition-all duration-300"
          >
            <Wrench className="w-4 h-4" />
            RUN OPTIMIZATION
          </button>
        </div>
      </div>
    </section>
  );
};

function FieldInput({
  label,
  value,
  onChange,
  step = 1,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  step?: number;
}) {
  return (
    <div>
      <label className="text-[10px] text-muted-foreground mb-1 block font-display tracking-wide uppercase">{label}</label>
      <input
        type="number"
        value={value}
        step={step}
        onChange={(e) => onChange(+e.target.value)}
        className="w-full bg-secondary border border-border rounded px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none transition-colors"
      />
    </div>
  );
}

export default InputDashboard;
