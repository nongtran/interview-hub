import type {
  SystemDesignDiagramMarkers,
  SystemDesignDiagramSpec,
} from "./systemDesignTypes";

export function BlueprintSvg({
  spec,
  idPrefix,
  defaultViewBox = "0 0 760 310",
}: {
  spec: SystemDesignDiagramSpec;
  idPrefix: string;
  defaultViewBox?: string;
}) {
  const gridId = `${idPrefix}-dot-grid`;
  const skyId = `${idPrefix}-arrow-sky`;
  const greenId = `${idPrefix}-arrow-green`;
  const amberId = `${idPrefix}-arrow-amber`;
  const violetId = `${idPrefix}-arrow-violet`;
  const pinkId = `${idPrefix}-arrow-pink`;

  const markers: SystemDesignDiagramMarkers = {
    sky: `url(#${skyId})`,
    green: `url(#${greenId})`,
    amber: `url(#${amberId})`,
    violet: `url(#${violetId})`,
    pink: `url(#${pinkId})`,
  };

  return (
    <svg
      viewBox={spec.viewBox || defaultViewBox}
      role="img"
      aria-label={spec.title}
      className="w-full h-auto block select-none"
    >
      <defs>
        <pattern
          id={gridId}
          width="20"
          height="20"
          patternUnits="userSpaceOnUse"
        >
          <circle cx="2" cy="2" r="1" fill="#1e293b" />
        </pattern>
        <marker
          id={skyId}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#38bdf8" />
        </marker>
        <marker
          id={greenId}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#34d399" />
        </marker>
        <marker
          id={amberId}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#fbbf24" />
        </marker>
        <marker
          id={violetId}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#a78bfa" />
        </marker>
        <marker
          id={pinkId}
          viewBox="0 0 10 10"
          refX="8.5"
          refY="5"
          markerWidth="6.5"
          markerHeight="6.5"
          orient="auto-start-reverse"
        >
          <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#f472b6" />
        </marker>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${gridId})`} />
      {spec.render(markers)}
    </svg>
  );
}
