import { equal, match } from "node:assert/strict";
import { test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { TrendPath } from "@/ui/login/SalesTrend";
import { createTrend } from "@/ui/login/SalesTrend/hooks/useSalesTrend";

test("[OK] cada punto tiene un destello y el último usa la estrella del logo", () => {
  const trend = createTrend(800, 400);
  const svg = renderToStaticMarkup(createElement("svg", {}, createElement(TrendPath, { trend })));
  equal(svg.match(/data-flash/g)?.length, trend.points.length);
  match(svg, /data-arrow/);
  match(svg.slice(svg.lastIndexOf("data-flash")), /href="#trend-star"/);
});
