/** Theme-aware style for Recharts tooltips.
 *  Reads CSS variables so tooltips match both Executive Light and dark mode. */
export function tooltipStyle(): React.CSSProperties {
  return {
    background:          'transparent',
    border:              'none',
    boxShadow:           'none',
    padding:             0,
    margin:              0,
    fontSize:            12,
    fontWeight:          600,
    color:               'var(--text)',
    textShadow:          '0 1px 3px rgba(0, 0, 0, 0.3)',
  };
}

/** Axis / label tick color — adapts to theme via CSS variable. */
export function tickFill(opacity = 0.6): string {
  return `rgba(var(--tint), ${opacity})`;
}

export function gridStroke(): string {
  return 'rgba(var(--tint), 0.10)';
}
