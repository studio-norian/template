# Charts

Sources: [setup](upstream/charts-getting-started.md) and all 23 pages in
[charts catalog](catalog.md#charts). Install @mantine/charts and its compatible
Recharts peer (v9 migration specifies Recharts 3.x). Import charts CSS after core.

## Data and component selection

| Chart | Suitable model / important decision |
| --- | --- |
| AreaChart | Trends and volume; default/stacked/percent/split meaning differs. |
| LineChart | Continuous trend series; choose interpolation and missing-point policy. |
| BarChart | Category comparison, stacked/percent and horizontal/vertical layout. |
| CompositeChart | Mix line/area/bar series with deliberate axes and units. |
| ScatterChart | x/y observations; don't impose an ordered category model. |
| BubbleChart | x/y with third dimension represented by size. |
| PieChart, DonutChart | Nonnegative parts of a whole with name/value/color entries. |
| RadarChart | Multidimensional series on comparable scales. |
| RadialBarChart | Radial quantitative bars; expose actual value/scale. |
| FunnelChart | Stage counts, not necessarily elapsed time. |
| Sparkline | Compact trend; supply accessible summary outside the tiny graphic. |
| Heatmap | Date-keyed intensity; define range/empty days and color scale. |
| MatrixChart | Generic categorical x/y intensity matrix. |
| BarsList | Labeled compact bars with values. |
| BulletChart | Actual value, target and qualitative ranges. |
| GaugeChart | KPI within defined bounds; label units and thresholds. |
| CandlestickChart | OHLC data; validate open/high/low/close invariants and ordering. |
| SankeyChart | Nodes and links/flows with valid references. |
| SunburstChart, Treemap | Hierarchical data; keep parent/child values consistent. |
| WaffleChart | Part-to-whole cells; define rounding and total semantics. |

Each source page includes exact data shapes and series props. Do not pass the same
generic `{ name, value }[]` to every chart. Match dataKey to the category/x field,
series names to numeric keys and formatter callbacks to units. Avoid turning null,
missing or NaN into zero without domain justification. Ensure stable sort/category
order and meaningful colors across filters/schemes.

## Layout and presentation

Set a usable height and allow width measurement from a real parent. Hidden tabs or
zero-width parents can yield empty charts. Use semantic palettes, labels/legends,
tooltips and reference lines only where they clarify the question. Custom tooltips
must handle inactive/empty payloads and retain readable units. Decimal, percent and
currency formatting belongs at display boundaries, not by mutating source data.

Most components wrap Recharts and expose documented prop pass-throughs. For advanced
features consult the matching Recharts version rather than inventing Mantine props.
Native Mantine chart types have their own behavior and should not be assumed to
support every Recharts option.

## Accessibility and verification

Current Recharts-based charts enable keyboard accessibilityLayer by default; do not
disable it merely for appearance. Test actual arrow traversal and focus indication.
Provide textual summary/table for essential data and avoid color-only series meaning.
Exercise loading, empty, single-point, negative/extreme values, resized containers,
both schemes and reduced motion. A plausible-looking chart can still plot the wrong
units or aggregation; verify values against source data.
