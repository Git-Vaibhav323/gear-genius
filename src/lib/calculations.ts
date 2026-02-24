export interface TorquePoint {
  rpm: number;
  torque: number; // Nm
}

export interface VehicleParams {
  mass: number; // kg
  tyreRadius: number; // m
  frictionCoeff: number; // μ
  finalDriveRatio: number;
  primaryRatio: number;
  gearRatios: number[];
  dragCoeff?: number; // Cd
  frontalArea?: number; // m²
  airDensity?: number; // kg/m³
}

export interface GearCurve {
  gear: number;
  points: { speed: number; tractiveForce: number; limited: boolean }[];
}

export interface ShiftPoint {
  fromGear: number;
  toGear: number;
  speed: number; // m/s
  rpm: number;
}

export interface SimResult {
  time: number; // seconds
  distance: number; // m
  maxSpeed: number; // m/s
  timeHistory: { t: number; v: number; d: number; gear: number }[];
}

export interface OptimizationResult {
  gearCurves: GearCurve[];
  shiftPoints: ShiftPoint[];
  tractionLimitForce: number;
  simResult: SimResult;
}

function interpolateTorque(curve: TorquePoint[], rpm: number): number {
  if (rpm <= curve[0].rpm) return curve[0].torque;
  if (rpm >= curve[curve.length - 1].rpm) return curve[curve.length - 1].torque;
  
  for (let i = 0; i < curve.length - 1; i++) {
    if (rpm >= curve[i].rpm && rpm <= curve[i + 1].rpm) {
      const t = (rpm - curve[i].rpm) / (curve[i + 1].rpm - curve[i].rpm);
      return curve[i].torque + t * (curve[i + 1].torque - curve[i].torque);
    }
  }
  return 0;
}

function rpmToSpeed(rpm: number, gearRatio: number, params: VehicleParams): number {
  const totalRatio = gearRatio * params.primaryRatio * params.finalDriveRatio;
  const wheelRpm = rpm / totalRatio;
  const wheelRps = wheelRpm / 60;
  return 2 * Math.PI * params.tyreRadius * wheelRps; // m/s
}

function speedToRpm(speed: number, gearRatio: number, params: VehicleParams): number {
  const totalRatio = gearRatio * params.primaryRatio * params.finalDriveRatio;
  const wheelRps = speed / (2 * Math.PI * params.tyreRadius);
  return wheelRps * 60 * totalRatio;
}

export function computeOptimization(
  torqueCurve: TorquePoint[],
  params: VehicleParams
): OptimizationResult {
  const g = 9.81;
  const normalForce = params.mass * g;
  const tractionLimit = params.frictionCoeff * normalForce;

  const minRpm = torqueCurve[0].rpm;
  const maxRpm = torqueCurve[torqueCurve.length - 1].rpm;

  // Compute tractive effort curves for each gear
  const gearCurves: GearCurve[] = params.gearRatios.map((gr, idx) => {
    const points: GearCurve["points"] = [];
    const speedMin = rpmToSpeed(minRpm, gr, params);
    const speedMax = rpmToSpeed(maxRpm, gr, params);
    const steps = 200;

    for (let i = 0; i <= steps; i++) {
      const speed = speedMin + (speedMax - speedMin) * (i / steps);
      const rpm = speedToRpm(speed, gr, params);
      const torque = interpolateTorque(torqueCurve, rpm);
      const totalRatio = gr * params.primaryRatio * params.finalDriveRatio;
      const wheelTorque = torque * totalRatio;
      let tractiveForce = wheelTorque / params.tyreRadius;
      
      const limited = tractiveForce > tractionLimit;
      if (limited) tractiveForce = tractionLimit;

      points.push({ speed: speed * 3.6, tractiveForce, limited }); // speed in km/h for display
    }

    return { gear: idx + 1, points };
  });

  // Find shift points (crossover intersections between consecutive gears)
  const shiftPoints: ShiftPoint[] = [];
  for (let g = 0; g < params.gearRatios.length - 1; g++) {
    const curveA = gearCurves[g];
    const curveB = gearCurves[g + 1];
    
    // Find speed where gear B's tractive force starts exceeding gear A's
    // Look for crossover in the overlap region
    const overlapMin = Math.max(curveA.points[0].speed, curveB.points[0].speed);
    const overlapMax = Math.min(
      curveA.points[curveA.points.length - 1].speed,
      curveB.points[curveB.points.length - 1].speed
    );

    if (overlapMin < overlapMax) {
      // Sample both curves in overlap region
      let bestSpeed = overlapMax; // default to max rpm of current gear
      for (let s = overlapMin; s <= overlapMax; s += 0.1) {
        const fA = getForceAtSpeed(curveA, s);
        const fB = getForceAtSpeed(curveB, s);
        if (fB > fA) {
          bestSpeed = s;
          break;
        }
      }
      
      const rpm = speedToRpm(bestSpeed / 3.6, params.gearRatios[g], params);
      shiftPoints.push({
        fromGear: g + 1,
        toGear: g + 2,
        speed: bestSpeed,
        rpm,
      });
    } else {
      // No overlap, shift at max RPM of current gear
      const shiftSpeed = curveA.points[curveA.points.length - 1].speed;
      shiftPoints.push({
        fromGear: g + 1,
        toGear: g + 2,
        speed: shiftSpeed,
        rpm: maxRpm,
      });
    }
  }

  // 0-75m sprint simulation
  const simResult = simulate075m(torqueCurve, params, tractionLimit, maxRpm);

  return { gearCurves, shiftPoints, tractionLimitForce: tractionLimit, simResult };
}

function getForceAtSpeed(curve: GearCurve, speedKmh: number): number {
  const pts = curve.points;
  if (speedKmh <= pts[0].speed) return pts[0].tractiveForce;
  if (speedKmh >= pts[pts.length - 1].speed) return pts[pts.length - 1].tractiveForce;

  for (let i = 0; i < pts.length - 1; i++) {
    if (speedKmh >= pts[i].speed && speedKmh <= pts[i + 1].speed) {
      const t = (speedKmh - pts[i].speed) / (pts[i + 1].speed - pts[i].speed);
      return pts[i].tractiveForce + t * (pts[i + 1].tractiveForce - pts[i].tractiveForce);
    }
  }
  return 0;
}

function simulate075m(
  torqueCurve: TorquePoint[],
  params: VehicleParams,
  tractionLimit: number,
  maxRpm: number
): SimResult {
  const dt = 0.001; // 1ms timestep
  let t = 0;
  let v = 0; // m/s
  let d = 0; // m
  let currentGear = 0;
  const targetDist = 75;
  const timeHistory: SimResult["timeHistory"] = [];

  const Cd = params.dragCoeff ?? 0.5;
  const A = params.frontalArea ?? 1.2;
  const rho = params.airDensity ?? 1.225;

  while (d < targetDist && t < 30) {
    const gr = params.gearRatios[currentGear];
    const totalRatio = gr * params.primaryRatio * params.finalDriveRatio;
    const rpm = speedToRpm(v, gr, params);

    // Shift up if past max RPM
    if (rpm >= maxRpm && currentGear < params.gearRatios.length - 1) {
      currentGear++;
    }

    const actualRpm = Math.min(Math.max(rpm, torqueCurve[0].rpm), maxRpm);
    const torque = interpolateTorque(torqueCurve, actualRpm);
    const wheelTorque = torque * totalRatio;
    let Ft = wheelTorque / params.tyreRadius;
    if (Ft > tractionLimit) Ft = tractionLimit;

    const Fdrag = 0.5 * rho * Cd * A * v * v;
    const a = (Ft - Fdrag) / params.mass;

    v += a * dt;
    if (v < 0) v = 0;
    d += v * dt;
    t += dt;

    if (Math.floor(t * 100) % 1 === 0) {
      timeHistory.push({ t: Math.round(t * 1000) / 1000, v, d, gear: currentGear + 1 });
    }
  }

  // Downsample timeHistory
  const sampled: SimResult["timeHistory"] = [];
  const step = Math.max(1, Math.floor(timeHistory.length / 500));
  for (let i = 0; i < timeHistory.length; i += step) {
    sampled.push(timeHistory[i]);
  }
  if (sampled[sampled.length - 1] !== timeHistory[timeHistory.length - 1]) {
    sampled.push(timeHistory[timeHistory.length - 1]);
  }

  return {
    time: Math.round(t * 1000) / 1000,
    distance: Math.round(d * 100) / 100,
    maxSpeed: Math.round(v * 3.6 * 10) / 10,
    timeHistory: sampled,
  };
}

export function parseCSV(text: string): TorquePoint[] {
  const lines = text.trim().split("\n");
  const points: TorquePoint[] = [];
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    
    // Try comma, semicolon, tab separators
    const parts = line.split(/[,;\t]+/).map(s => s.trim());
    const rpm = parseFloat(parts[0]);
    const torque = parseFloat(parts[1]);
    
    if (isNaN(rpm) || isNaN(torque)) {
      if (i === 0) continue; // skip header
      continue;
    }
    points.push({ rpm, torque });
  }

  return points.sort((a, b) => a.rpm - b.rpm);
}
