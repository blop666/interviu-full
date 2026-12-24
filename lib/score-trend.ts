export const SCORE_MAX = 100;

export interface ScoreTrendPlot {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface ScoreTrendScale {
  x: (index: number) => number;
  y: (score: number) => number;
}

/**
 * Pure geometry for the score trend chart (components/ui/score-trend-chart.tsx).
 * Scores are mapped on a fixed 0-100 domain so the vertical axis never lies.
 */
export function createScoreTrendScale(
  total: number,
  plot: ScoreTrendPlot
): ScoreTrendScale {
  return {
    x: (index) =>
      plot.left + (total <= 1 ? plot.width / 2 : (index / (total - 1)) * plot.width),
    y: (score) =>
      plot.top +
      plot.height -
      (Math.min(Math.max(score, 0), SCORE_MAX) / SCORE_MAX) * plot.height,
  };
}

export function formatScoreTrendDay(iso: string) {
  return new Date(iso).toLocaleDateString("id-ID", { day: "numeric", month: "short" });
}
