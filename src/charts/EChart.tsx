/** Tree-shaken Apache ECharts wrapper with the project's scientific chart theme. */
import { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import { BarChart, CustomChart, LineChart, PieChart } from "echarts/charts";
import { GraphicComponent, GridComponent, LegendComponent, MarkAreaComponent, MarkLineComponent, MarkPointComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";

echarts.use([BarChart, CustomChart, LineChart, PieChart, GraphicComponent, GridComponent, LegendComponent, MarkAreaComponent, MarkLineComponent, MarkPointComponent, TooltipComponent, CanvasRenderer]);

export type EOption = echarts.EChartsCoreOption;

export const TXT = "rgba(245,247,255,0.62)";
export const GRID = "rgba(131,232,255,0.09)";
export const FONT = "IBM Plex Mono, ui-monospace, monospace";

export const baseOption = {
  backgroundColor: "transparent",
  textStyle: { fontFamily: FONT, color: TXT, fontSize: 10.5 },
  animationDuration: 900,
  animationEasing: "cubicOut",
} as const;

export const tooltip = {
  backgroundColor: "rgba(6,10,24,0.95)",
  borderColor: "rgba(131,232,255,0.3)",
  borderWidth: 1,
  textStyle: { color: "#f5f7ff", fontFamily: FONT, fontSize: 11 },
  extraCssText: "border-radius:10px;box-shadow:0 10px 40px rgba(0,0,0,.6);",
};

export const axis = {
  axisLine: { lineStyle: { color: "rgba(131,232,255,0.25)" } },
  axisTick: { show: false },
  axisLabel: { color: TXT, fontFamily: FONT, fontSize: 10 },
  splitLine: { lineStyle: { color: GRID } },
  nameTextStyle: { color: TXT, fontFamily: FONT, fontSize: 10 },
};

export function EChart({ option, className, active = true }: { option: EOption; className?: string; active?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const chart = useRef<echarts.ECharts | null>(null);
  const opt = useRef(option);
  opt.current = option;
  useEffect(() => {
    if (!active) return;
    const el = ref.current;
    if (!el) return;
    const c = echarts.init(el, undefined, { renderer: "canvas" });
    chart.current = c;
    c.setOption(opt.current);
    const ro = new ResizeObserver(() => c.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      c.dispose();
      chart.current = null;
    };
  }, [active]);
  useEffect(() => {
    chart.current?.setOption(option, { notMerge: false, lazyUpdate: true });
  }, [option]);
  return <div ref={ref} className={className} role="img" aria-label="Scientific chart" />;
}
