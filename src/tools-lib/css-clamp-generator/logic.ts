export type ClampInputUnit = "px" | "rem";

export interface ClampOptions {
  minSize: number;
  maxSize: number;
  minViewport: number;
  maxViewport: number;
  unit: ClampInputUnit;
  rootSize: number;
}

export interface ClampPoint {
  viewport: number;
  sizePx: number;
}

export interface ClampResult {
  ok: boolean;
  clampCss: string;
  preferredCss: string;
  minPx: number;
  maxPx: number;
  slopeVw: number;
  interceptRem: number;
  chartPoints: ClampPoint[];
  error?: string;
  durationMs: number;
}

export interface TypeScaleStep {
  token: string;
  minPx: number;
  maxPx: number;
  clampCss: string;
}

function roundNum(n: number, decimals = 4): number {
  const factor = 10 ** decimals;
  const rounded = Math.round(n * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function computeCssClamp(options: ClampOptions): ClampResult {
  const start = typeof performance !== "undefined" ? performance.now() : Date.now();

  if (!Number.isFinite(options.rootSize) || options.rootSize <= 0) {
    return {
      ok: false,
      clampCss: "",
      preferredCss: "",
      minPx: 0,
      maxPx: 0,
      slopeVw: 0,
      interceptRem: 0,
      chartPoints: [],
      error: "Root font size must be greater than 0.",
      durationMs: 0,
    };
  }

  if (
    !Number.isFinite(options.minViewport) ||
    !Number.isFinite(options.maxViewport) ||
    options.maxViewport <= options.minViewport
  ) {
    return {
      ok: false,
      clampCss: "",
      preferredCss: "",
      minPx: 0,
      maxPx: 0,
      slopeVw: 0,
      interceptRem: 0,
      chartPoints: [],
      error: "Max viewport width must be greater than min viewport width.",
      durationMs: 0,
    };
  }

  const minPx =
    options.unit === "rem" ? options.minSize * options.rootSize : options.minSize;
  const maxPx =
    options.unit === "rem" ? options.maxSize * options.rootSize : options.maxSize;

  if (!Number.isFinite(minPx) || !Number.isFinite(maxPx) || minPx < 0 || maxPx < 0) {
    return {
      ok: false,
      clampCss: "",
      preferredCss: "",
      minPx: 0,
      maxPx: 0,
      slopeVw: 0,
      interceptRem: 0,
      chartPoints: [],
      error: "Sizes must be valid non-negative numbers.",
      durationMs: 0,
    };
  }

  const lowerPx = Math.min(minPx, maxPx);
  const upperPx = Math.max(minPx, maxPx);

  const vwDelta = options.maxViewport - options.minViewport;
  const slopeVw = roundNum(((maxPx - minPx) / vwDelta) * 100, 4);
  const interceptPx = minPx - (options.minViewport / 100) * slopeVw;
  const interceptRem = roundNum(interceptPx / options.rootSize, 4);

  const lowerRem = roundNum(lowerPx / options.rootSize, 4);
  const upperRem = roundNum(upperPx / options.rootSize, 4);

  let preferredCss = "";
  if (slopeVw === 0) {
    preferredCss = `${interceptRem}rem`;
  } else if (interceptRem === 0) {
    preferredCss = `${slopeVw}vw`;
  } else if (slopeVw < 0) {
    preferredCss = `calc(${interceptRem}rem - ${Math.abs(slopeVw)}vw)`;
  } else {
    preferredCss = `calc(${interceptRem}rem + ${slopeVw}vw)`;
  }

  const clampCss = `clamp(${lowerRem}rem, ${preferredCss}, ${upperRem}rem)`;

  const chartMinVw = Math.max(240, options.minViewport - 160);
  const chartMaxVw = options.maxViewport + 160;
  const chartPoints: ClampPoint[] = [];
  const steps = 16;
  for (let i = 0; i <= steps; i++) {
    const vp = Math.round(chartMinVw + ((chartMaxVw - chartMinVw) * i) / steps);
    const preferredPx = interceptRem * options.rootSize + (slopeVw * vp) / 100;
    const clampedPx = roundNum(Math.min(upperPx, Math.max(lowerPx, preferredPx)), 2);
    chartPoints.push({ viewport: vp, sizePx: clampedPx });
  }

  const end = typeof performance !== "undefined" ? performance.now() : Date.now();
  return {
    ok: true,
    clampCss,
    preferredCss,
    minPx,
    maxPx,
    slopeVw,
    interceptRem,
    chartPoints,
    durationMs: Math.max(0, end - start),
  };
}

export function evaluateClampAtViewport(
  options: ClampOptions,
  viewportPx: number
): number {
  const res = computeCssClamp(options);
  if (!res.ok) return 0;
  const lowerPx = Math.min(res.minPx, res.maxPx);
  const upperPx = Math.max(res.minPx, res.maxPx);
  const preferredPx =
    res.interceptRem * options.rootSize + (res.slopeVw * viewportPx) / 100;
  return roundNum(Math.min(upperPx, Math.max(lowerPx, preferredPx)), 2);
}

export function generateFluidTypeScale(params: {
  baseMinPx: number;
  baseMaxPx: number;
  minRatio: number;
  maxRatio: number;
  minViewport: number;
  maxViewport: number;
  rootSize: number;
}): TypeScaleStep[] {
  const tokens = [
    { name: "--text-sm", step: -1 },
    { name: "--text-base", step: 0 },
    { name: "--text-lg", step: 1 },
    { name: "--text-xl", step: 2 },
    { name: "--text-2xl", step: 3 },
    { name: "--text-3xl", step: 4 },
    { name: "--text-4xl", step: 5 },
  ];

  return tokens.map((t) => {
    const minPx = roundNum(params.baseMinPx * Math.pow(params.minRatio, t.step), 2);
    const maxPx = roundNum(params.baseMaxPx * Math.pow(params.maxRatio, t.step), 2);
    const res = computeCssClamp({
      minSize: minPx,
      maxSize: maxPx,
      minViewport: params.minViewport,
      maxViewport: params.maxViewport,
      unit: "px",
      rootSize: params.rootSize,
    });
    return {
      token: t.name,
      minPx,
      maxPx,
      clampCss: res.clampCss,
    };
  });
}
