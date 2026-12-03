export interface LinearRegressionResult {
  r: number;
  r2: number;
  slope: number;
  intercept: number;
  meanX: number;
  meanY: number;
  strength: string;
}

export interface XYPoint {
  x: number;
  y: number;
}

export function classifyCorrelationStrength(r: number, sampleSize: number): string {
  if (sampleSize < 2) return 'Insufficient Data';
  const absR = Math.abs(r);
  if (absR >= 0.7) {
    return r > 0 ? 'Strong Positive Linear Relationship' : 'Strong Inverse Linear Relationship';
  }
  if (absR >= 0.4) {
    return r > 0 ? 'Moderate Positive Association' : 'Moderate Inverse Association';
  }
  if (absR >= 0.2) {
    return r > 0 ? 'Weak Positive Tendency' : 'Weak Inverse Tendency';
  }
  return 'Negligible Linear Correlation';
}

/**
 * Computes Ordinary Least Squares (OLS) linear regression and Pearson correlation (r, R^2).
 */
export function computeLinearRegression(points: ReadonlyArray<XYPoint>): LinearRegressionResult {
  const n = points.length;
  if (n < 2) {
    return { r: 0, r2: 0, slope: 0, intercept: 0, meanX: 0, meanY: 0, strength: 'Insufficient Data' };
  }

  let sumX = 0;
  let sumY = 0;
  let sumXY = 0;
  let sumX2 = 0;
  let sumY2 = 0;

  for (const pt of points) {
    sumX += pt.x;
    sumY += pt.y;
    sumXY += pt.x * pt.y;
    sumX2 += pt.x * pt.x;
    sumY2 += pt.y * pt.y;
  }

  const meanX = sumX / n;
  const meanY = sumY / n;
  const numerator = n * sumXY - sumX * sumY;
  const denomX = n * sumX2 - sumX * sumX;
  const denomY = n * sumY2 - sumY * sumY;

  const slope = denomX !== 0 ? numerator / denomX : 0;
  const intercept = meanY - slope * meanX;
  const denomR = Math.sqrt(Math.max(0, denomX * denomY));
  const r = denomR !== 0 ? Math.max(-1, Math.min(1, numerator / denomR)) : 0;
  const r2 = r * r;

  return {
    r,
    r2,
    slope,
    intercept,
    meanX,
    meanY,
    strength: classifyCorrelationStrength(r, n),
  };
}

/**
 * Generates [minX, maxX] OLS regression trendline segment endpoints.
 */
export function buildRegressionTrendline(
  points: ReadonlyArray<XYPoint>,
  stats: Pick<LinearRegressionResult, 'slope' | 'intercept'>
): [XYPoint, XYPoint] | [] {
  if (points.length < 2) return [];
  let minX = points[0].x;
  let maxX = points[0].x;
  for (let i = 1; i < points.length; i++) {
    if (points[i].x < minX) minX = points[i].x;
    if (points[i].x > maxX) maxX = points[i].x;
  }
  return [
    { x: minX, y: stats.slope * minX + stats.intercept },
    { x: maxX, y: stats.slope * maxX + stats.intercept },
  ];
}
