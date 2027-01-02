import atlas from "world-atlas/countries-110m.json";
import { feature } from "topojson-client";
import type { Topology, GeometryCollection } from "topojson-specification";
import { numericToAlpha2 } from "i18n-iso-countries";
import type { Panel } from "@/lib/report";
const world = atlas as unknown as Topology<{ countries: GeometryCollection }>;
const paths = feature(world, world.objects.countries).features.map((f) => {
  const g = f.geometry;
  const shapes =
    g.type === "MultiPolygon"
      ? g.coordinates
      : g.type === "Polygon"
        ? [g.coordinates]
        : [];
  return {
    code: numericToAlpha2(String(f.id)),
    name: (f.properties as { name?: string })?.name,
    d: shapes
      .flat()
      .map((ring) => "M" + ring.map(([x, y]) => x + "," + -y).join("L") + "Z")
      .join(""),
  };
});
export default function World({
  panel,
  select,
}: {
  panel: Panel;
  select: (code: string) => void;
}) {
  return (
    <svg
      viewBox="-180 -90 360 180"
      aria-label="Visit share by country. Select a country to filter."
    >
      {paths.map(({ code, name, d }, i) => {
        const row = panel.rows.find((r) => r[0] === code);
        return (
          <path
            key={i}
            d={d}
            fill={row ? "#97f2dc" : "#343e63"}
            opacity={row ? 0.3 + Number(row[4]) * 0.007 : 1}
            stroke="#10162e"
            strokeWidth=".2"
            role={row ? "button" : undefined}
            aria-label={row ? name + " · " + row[1] + " visitors" : undefined}
            tabIndex={row ? 0 : undefined}
            onClick={() => row && code && select(code)}
            onKeyDown={(e) => {
              if (row && code && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                select(code);
              }
            }}
          >
            <title>
              {name} · {row?.[2] ?? 0} visits · {row?.[5] ?? "No data"}
            </title>
          </path>
        );
      })}
    </svg>
  );
}
