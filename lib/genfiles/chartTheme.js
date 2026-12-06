export function getChartTheme(isDark) {
  return {
    text: isDark ? '#A6AC9F' : '#6F6D64',
    grid: isDark ? 'rgba(255,255,255,0.055)' : 'rgba(32,61,48,0.08)',
    axis: isDark ? 'rgba(255,255,255,0.10)' : 'rgba(32,61,48,0.12)',
    indigo: isDark ? '#A9C3A4' : '#203D30',
    indigoDim: isDark ? 'rgba(169,195,164,0.45)' : 'rgba(32,61,48,0.3)',
    emerald: isDark ? '#9DBF9A' : '#4B6B4F',
    amber: isDark ? '#D9B98A' : '#8A6A34',
    cursorFill: isDark ? 'rgba(255,255,255,0.035)' : 'rgba(32,61,48,0.035)',
    cursorStroke: isDark ? 'rgba(255,255,255,0.22)' : 'rgba(32,61,48,0.18)',
  };
}

export const axisTick = (theme, size = 10) => ({
  fontSize: size,
  fill: theme.text,
  fontWeight: 500,
});
