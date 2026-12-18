"use client";

import { useSalesTrend } from "./hooks/useSalesTrend";

export function SalesTrend() {
  const { ref, trend } = useSalesTrend();

  return (
    <svg ref={ref} className="absolute inset-y-0 left-0 h-full w-full overflow-visible md:w-[calc(93%_-_min(39.56vw,32rem)_-_1rem)]">
      <defs>
        <linearGradient id="trend-fill" x2="0" y2="1">
          <stop stopColor="#56ffdf" stopOpacity=".42" />
          <stop offset="1" stopColor="#56ffdf" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="trend-halo">
          <stop stopColor="#9effff" stopOpacity=".9" />
          <stop offset="1" stopColor="#50eaff" stopOpacity="0" />
        </radialGradient>
        <path id="trend-star" d="M0-17Q3-3 17 0Q3 3 0 17Q-3 3-17 0Q-3-3 0-17Z" />
        <linearGradient id="window-light">
          <stop stopColor="white" stopOpacity="0" />
          <stop offset=".7" stopColor="white" />
          <stop offset="1" stopColor="white" stopOpacity="0" />
        </linearGradient>
        <mask id="window-wave" maskUnits="userSpaceOnUse" x="0" y="0" width="100%" height="100%">
          <rect data-windows="" transform="translate(-200 0)" x="-120" width="160" height="100%" fill="url(#window-light)" />
        </mask>
      </defs>
      <g mask="url(#window-wave)">
        <image href="/business-windows.svg" preserveAspectRatio="none" className="h-full w-[190vw] md:w-screen" />
      </g>
      {trend && <TrendPath trend={trend} />}
    </svg>
  );
}

export function TrendPath({ trend }: { trend: NonNullable<ReturnType<typeof useSalesTrend>["trend"]> }) {
  return (
    <>
      <path d={`${trend.path}V${trend.height * 0.74}H0Z`} fill="url(#trend-fill)" />
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <path d={trend.path} stroke="#0ccde3" strokeWidth="9" opacity=".25" />
        <path d={trend.path} stroke="#68ffea" strokeWidth="3" />
        <path data-pulse="" d={trend.path} stroke="white" strokeWidth="5" strokeDasharray={`32 ${trend.length + 40}`} opacity="0" />
      </g>
      {trend.points.map(({ x, y }, index) => {
        const final = index === trend.points.length - 1;
        return (
          <g key={index} transform={`translate(${x} ${y})`}>
            <path stroke="#a3faff" strokeDasharray="3 7" opacity=".65" d={`M0 0V${trend.height * 0.74 - y}`} />
            <circle r="20" fill="url(#trend-halo)" />
            {final ? <use href="#trend-star" fill="#65f7df" /> : (
              <>
                <circle r="5.5" fill="#183683" stroke="#69ffef" strokeWidth="2" />
                <circle r="2" fill="white" />
              </>
            )}
            <g data-flash="" opacity="0">
              <circle r={final ? 52 : 30} fill="url(#trend-halo)" />
              {final ? <use href="#trend-star" fill="white" transform="scale(1.45)" /> : <circle r="7" fill="white" />}
            </g>
          </g>
        );
      })}
      <path data-arrow="" d="M0 0-19-10-15 0-19 10Z" fill="white" opacity="0" />
    </>
  );
}
