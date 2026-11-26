/** Illustrative arithmetic only; never a construction-ready design. */
export interface EstimateInput {
  serverCount?: number;
  wholeServerPowerKw?: number;
  otherItLoadKw?: number;
  pue?: number;
  operatingHours?: number;
  designCapacityFactor?: number;
}

export interface EstimateResult {
  status: 'complete' | 'incomplete';
  missing: string[];
  itLoadKw: number | null;
  facilityLoadKw: number | null;
  energyKwh: number | null;
  designCapacityKw: number | null;
}

/** Internal calculation primitive; no unstated equipment or PUE assumptions. */
export function estimate(input: EstimateInput): EstimateResult {
  const allowed = new Set(['serverCount', 'wholeServerPowerKw', 'otherItLoadKw', 'pue', 'operatingHours', 'designCapacityFactor']);
  if (input === null || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).some(key => !allowed.has(key))) {
    throw new TypeError('Invalid input or unsupported field/unit');
  }
  const values = [input.serverCount, input.wholeServerPowerKw, input.otherItLoadKw,
    input.pue, input.operatingHours, input.designCapacityFactor];
  if (values.some(value => value !== undefined && (typeof value !== 'number' || !Number.isFinite(value) || value < 0))) {
    throw new RangeError('Inputs must be finite nonnegative numbers');
  }
  if (input.serverCount !== undefined && !Number.isSafeInteger(input.serverCount)) {
    throw new RangeError('serverCount must be a nonnegative safe integer');
  }
  if (input.pue !== undefined && input.pue < 1) throw new RangeError('pue must be at least 1');
  if (input.designCapacityFactor !== undefined && input.designCapacityFactor < 1) {
    throw new RangeError('designCapacityFactor must be at least 1');
  }
  const required: (keyof EstimateInput)[] = ['serverCount', 'wholeServerPowerKw', 'otherItLoadKw', 'pue', 'operatingHours', 'designCapacityFactor'];
  const missing = required.filter(key => input[key] === undefined);
  const itLoadKw = input.serverCount === undefined || input.wholeServerPowerKw === undefined || input.otherItLoadKw === undefined
    ? null : input.serverCount * input.wholeServerPowerKw + input.otherItLoadKw;
  const facilityLoadKw = itLoadKw === null || input.pue === undefined ? null : itLoadKw * input.pue;
  const energyKwh = facilityLoadKw === null || input.operatingHours === undefined ? null : facilityLoadKw * input.operatingHours;
  const designCapacityKw = facilityLoadKw === null || input.designCapacityFactor === undefined ? null : facilityLoadKw * input.designCapacityFactor;
  if ([itLoadKw, facilityLoadKw, energyKwh, designCapacityKw].some(value => value !== null && !Number.isFinite(value))) {
    throw new RangeError('Calculated value exceeds finite numeric range');
  }
  return { status: missing.length ? 'incomplete' : 'complete', missing, itLoadKw, facilityLoadKw, energyKwh, designCapacityKw };
}
