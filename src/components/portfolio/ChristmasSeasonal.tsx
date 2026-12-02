import { type CSSProperties } from "react";
import "./ChristmasSeasonal.css";

type SnowflakeStyle = CSSProperties & {
  "--xmas-drift": string;
  "--xmas-opacity": number;
  "--xmas-rest-top": string;
  "--xmas-size": string;
  "--xmas-sway-a": string;
  "--xmas-sway-b": string;
  "--xmas-sway-c": string;
  "--xmas-rotation": string;
};

type SnowLayer = {
  name: string;
  count: number;
  duration: number;
  size: number;
};

const SNOW_LAYERS: SnowLayer[] = [
  { name: "distant", count: 12, duration: 34, size: 9 },
  { name: "middle", count: 9, duration: 25, size: 13 },
  { name: "near", count: 6, duration: 19, size: 17 },
];

const PAGE_COUNTS = [18, 13, 9];
const HERO_COUNTS = [36, 28, 20];

function snowflakes(
  layer: SnowLayer,
  layerIndex: number,
  count: number,
  sizeBoost: number,
  placement: "page" | "hero",
) {
  return Array.from({ length: count }, (_, index) => {
    const size = layer.size + (index % 3) * 2 + sizeBoost;
    const style: SnowflakeStyle = {
      left: `${(index * 37 + layerIndex * 13 + 4) % 97}%`,
      animationDelay: `-${(index * 7 + layerIndex * 5) % layer.duration}s`,
      animationDuration: `${layer.duration + (index % 4) * 2}s`,
      "--xmas-drift": `${((index * 29 + layerIndex * 17) % 81) - 40}px`,
      "--xmas-opacity":
        placement === "hero"
          ? 0.78 + (index % 4) * 0.055
          : 0.66 + (index % 4) * 0.07,
      "--xmas-rest-top": `${8 + ((index * 19) % 84)}%`,
      "--xmas-size": `${size}px`,
      "--xmas-sway-a": `${((index * 17 + layerIndex * 13) % 49) - 24}px`,
      "--xmas-sway-b": `${((index * 11 + layerIndex * 29) % 47) - 23}px`,
      "--xmas-sway-c": `${((index * 23 + layerIndex * 7) % 53) - 26}px`,
      "--xmas-rotation": `${((index * 43 + layerIndex * 31) % 241) - 120}deg`,
    };

    return { id: `${layer.name}-${index}`, style };
  });
}

export function Snowfall({
  placement,
}: {
  placement: "page" | "hero";
}) {
  const counts = placement === "hero" ? HERO_COUNTS : PAGE_COUNTS;

  return (
    <div
      className={`xmas-snowfall xmas-snowfall--${placement}`}
      aria-hidden="true"
    >
      {SNOW_LAYERS.map((layer, layerIndex) => (
        <div
          key={layer.name}
          className={`xmas-snowfall__layer xmas-snowfall__layer--${layer.name}`}
        >
          {snowflakes(
            layer,
            layerIndex,
            counts[layerIndex],
            placement === "hero" ? 3 : 0,
            placement,
          ).map((flake) => (
            <span
              key={flake.id}
              className="xmas-snowflake"
              style={flake.style}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

const LIGHT_COLORS = ["#D6B36A", "#A83232", "#174B38", "#E6C987"];
const LIGHT_COUNT = 18;
const LIGHT_WIRE_POINTS = Array.from({ length: LIGHT_COUNT }, (_, index) => {
  const progress = index / (LIGHT_COUNT - 1);
  return {
    x: progress * 1000,
    y: 5 + Math.sin(progress * Math.PI * 4) * 2.2,
  };
});

const LIGHT_WIRE_PATH = LIGHT_WIRE_POINTS.reduce((path, point, index, points) => {
  if (index === 0) return `M${point.x} ${point.y}`;

  const previous = points[index - 2] ?? points[index - 1];
  const start = points[index - 1];
  const end = point;
  const next = points[index + 1] ?? point;
  const control1 = {
    x: start.x + (end.x - previous.x) / 6,
    y: start.y + (end.y - previous.y) / 6,
  };
  const control2 = {
    x: end.x - (next.x - start.x) / 6,
    y: end.y - (next.y - start.y) / 6,
  };

  return `${path} C${control1.x} ${control1.y} ${control2.x} ${control2.y} ${end.x} ${end.y}`;
}, "");

export function ChristmasLights() {
  const bulbs = Array.from({ length: LIGHT_COUNT }, (_, index) => {
    const wireY = (LIGHT_WIRE_POINTS[index].y * 12) / 18;
    const style: CSSProperties & {
      "--xmas-bulb-color": string;
      "--xmas-bulb-delay": string;
      "--xmas-bulb-drop": string;
    } = {
      left: `${(index / (LIGHT_COUNT - 1)) * 100}%`,
      "--xmas-bulb-color": LIGHT_COLORS[index % LIGHT_COLORS.length],
      "--xmas-bulb-delay": `-${(index % 6) * 0.43}s`,
      "--xmas-bulb-drop": `${wireY + 1}px`,
    };

    return (
      <span key={index} className="xmas-lights__bulb" style={style}>
        <span className="xmas-lights__bulb-base" />
        <span className="xmas-lights__bulb-glass" />
      </span>
    );
  });

  return (
    <div className="xmas-lights" aria-hidden="true">
      <svg
        className="xmas-lights__wire"
        viewBox="0 0 1000 18"
        preserveAspectRatio="none"
        focusable="false"
      >
        <path d={LIGHT_WIRE_PATH} />
      </svg>
      {bulbs}
    </div>
  );
}

export function SectionSnowDecoration() {
  return (
    <svg
      className="xmas-heading-sprig"
      viewBox="0 0 240 36"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <path
        className="xmas-heading-sprig__branch"
        d="M4 30C61 27 119 19 214 5"
      />
      <path
        className="xmas-heading-sprig__needles"
        d="m31 28-8-11m25 9L35 13m28 11L52 9m29 11L70 6m31 11L92 4m30 9-9-11m36 8-8-9m-87 17 10 9m23-12 9 9m24-13 9 8m25-12 8 6"
      />
      <circle className="xmas-heading-sprig__snow" cx="47" cy="8" r="2" />
      <circle className="xmas-heading-sprig__snow" cx="111" cy="3" r="1.7" />
      <circle className="xmas-heading-sprig__snow" cx="163" cy="4" r="2" />
      <path
        className="xmas-heading-sprig__star"
        d="m224 8 1.8 4 4.2.6-3 2.9.7 4.2-3.7-2-3.7 2 .7-4.2-3-2.9 4.2-.6L224 8Z"
      />
    </svg>
  );
}

