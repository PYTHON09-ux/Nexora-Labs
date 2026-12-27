const colors = Object.fromEntries(['ink', 'panel', 'line', 'head', 'mist', 'blue', 'violet', 'cyan', 'coral'].map((n) => [n, `rgb(var(--${n}) / <alpha-value>)`]));
export default { content: ['./index.html', './src/**/*.jsx'], theme: { extend: { colors,
  fontFamily: { mono: ['"JetBrains Mono"', 'monospace'], sans: ['Inter', 'sans-serif'], display: ['"Space Grotesk"', 'sans-serif'] } } } };
