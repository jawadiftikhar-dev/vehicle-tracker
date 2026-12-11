const WIDTH = 320;
const HEIGHT = 84;
const PAD = 8;

export default function Sparkline({ values = [] }) {
  const data = values.length >= 2 ? values : [0, 0];
  const min = Math.min(...data);
  const max = Math.max(...data);
  const span = max - min || 1;
  const stepX = WIDTH / (data.length - 1);

  const points = data.map((value, index) => {
    const x = index * stepX;
    const y = HEIGHT - PAD - ((value - min) / span) * (HEIGHT - PAD * 2);
    return [x, y];
  });

  const line = points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join(' ');
  const area = `${line} L ${WIDTH} ${HEIGHT} L 0 ${HEIGHT} Z`;

  return (
    <svg
      className="sparkline"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      role="img"
      aria-label={`Speed history, last ${data.length} readings`}
    >
      {[0.25, 0.5, 0.75].map((ratio) => (
        <line
          key={ratio}
          className="sparkline__grid"
          x1={0}
          y1={HEIGHT * ratio}
          x2={WIDTH}
          y2={HEIGHT * ratio}
        />
      ))}
      <path className="sparkline__area" d={area} />
      <path className="sparkline__line" d={line} />
    </svg>
  );
}
