import React from "react";
import {
  Paper,
  Typography,
  Box
} from "@mui/material";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ReferenceDot,
  Legend
} from "recharts";

/**
 * ForgettingCurve component
 * - entries: array of study entries (use reviewedAt or createdAt; needs quality and optionally ef)
 * - schedule: optional topic schedule (provides default ef)
 *
 * This builds:
 * - base (initial) exponential decay curve across time
 * - a curve for each review (boost + slower decay)
 * - vertical dashed lines at review times
 *
 * X-axis is "days since first review" (numeric). Y-axis is retention [0..1].
 */
export default function ForgettingCurve({ entries = [], schedule }) {
  if (!entries || entries.length === 0) {
    return (
      <Paper sx={{ p: 2, mb: 2 }}>
        <Typography variant="h6">Forgetting Curve</Typography>
        <Typography variant="body2" color="text.secondary">
          No study entries yet.
        </Typography>
      </Paper>
    );
  }

  // Helpers
  const msPerDay = 1000 * 60 * 60 * 24;
  const toTs = (d) => new Date(d).getTime();

  // Sort reviews by reviewedAt (fallback to createdAt)
  const sorted = [...entries].sort((a, b) => {
    const ta = toTs(a.reviewedAt ?? a.createdAt);
    const tb = toTs(b.reviewedAt ?? b.createdAt);
    return ta - tb;
  });

  const startTs = toTs(sorted[0].reviewedAt ?? sorted[0].createdAt);

  // convert quality -> boost [0.4 .. 1.0]
  const qualityToBoost = (q) => {
    const qq = Number.isFinite(q) ? q : 4;
    return Math.min(1.0, 0.4 + (qq / 5) * 0.6);
  };

  // convert ef -> decay constant k (higher ef -> slower forgetting)
  const efToK = (ef) => {
    const efVal = Number.isFinite(ef) ? ef : (schedule?.ef ?? 2.5);
    const base = 0.6; // tweak to change overall steepness
    return base / Math.max(efVal, 0.1);
  };

  // build "reviews" array with ts (ms), day (float), boost, k, label
  const reviews = sorted.map((e, i) => {
    const ts = toTs(e.reviewedAt ?? e.createdAt);
    return {
      ts,
      day: (ts - startTs) / msPerDay,
      quality: e.quality ?? 4,
      ef: e.ef ?? schedule?.ef ?? 2.5,
      boost: qualityToBoost(e.quality),
      k: efToK(e.ef ?? schedule?.ef ?? 2.5),
      raw: e,
      label: `R${i + 1}`
    };
  });

  // timeline: from 0 to last review + margin days
  const lastDay = reviews[reviews.length - 1].day;
  const endDays = Math.max(lastDay + 4, 10); // show a few days after last review
  const step = 0.1; // days resolution (smaller -> smoother)
  const points = [];
  for (let t = 0; t <= endDays + 0.0001; t += step) {
    points.push(Number(t.toFixed(2)));
  }

  // compute base curve (initial learning happens at day 0, boost = 1.0, ef from first review or schedule)
  const baseEf = reviews[0]?.ef ?? schedule?.ef ?? 2.5;
  const baseK = efToK(baseEf);
  const baseCurve = {};
  points.forEach((t) => {
    const R = Math.exp(-baseK * t); // initial retention (starting at 1)
    baseCurve[t] = R;
  });

  // compute per-review curves: each review creates a new curve starting at review.day
  // curves[rIndex][t] = retention at time t for that review's decay (0 before review.day)
  const reviewCurves = reviews.map((r, idx) => {
    const obj = {};
    points.forEach((t) => {
      if (t < r.day) {
        obj[t] = null; // not defined before review
      } else {
        const dt = t - r.day;
        obj[t] = r.boost * Math.exp(-r.k * dt);
      }
    });
    return obj;
  });

  // build recharts dataset: array of { t, base, r0, r1, ... }
  const data = points.map((t) => {
    const item = { t };
    item.base = Number((baseCurve[t] ?? 0).toFixed(4));
    reviewCurves.forEach((rc, i) => {
      const key = `r${i + 1}`;
      item[key] = rc[t] != null ? Number(rc[t].toFixed(4)) : null;
    });
    return item;
  });

  // debug
  // console.log("ForgettingCurve: reviews", reviews);
  // console.log("ForgettingCurve: sample data", data.slice(0, 8));

  // render: base red line + a green line for each review (solid lines)
  // We'll show review vertical dashed lines and small labeled markers
  return (
    <Paper sx={{ p: 2, mb: 2 }}>
      <Typography variant="h6" gutterBottom>
        Forgetting curve
      </Typography>

      <Box sx={{ width: 800, height: 520 }}> {/* bigger height */}
        <ResponsiveContainer>
          <LineChart data={data} margin={{ top: 20, right: 40, left: 20, bottom: 30 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="t"
              type="number"
              domain={[0, Math.ceil(endDays)]}
              tickCount={Math.min(12, Math.ceil(endDays) + 1)}
              label={{ value: "Time (days since first review)", position: "bottom", offset: 10 }}
            />
            <YAxis
              domain={[0, 1.05]}
              tickFormatter={(v) => `${Math.round(v * 100)}%`}
              label={{ value: "Retention", angle: -90, position: "insideLeft", offset: 0 }}
            />
            <Tooltip
              formatter={(value) => (value == null ? "-" : `${Math.round(value * 100)}%`)}
              labelFormatter={(label) => `Day ${label}`}
            />
            <Legend verticalAlign="top" />

            {/* Base (initial) forgetting curve — red */}
            <Line
              type="monotone"
              dataKey="base"
              name="Initial forgetting"
              stroke="#e53935"
              strokeWidth={3}
              dot={false}
              isAnimationActive={false}
            />

            {/* review curves (green shades) — render in reverse order so later reviews appear on top */}
            {reviews.map((r, i) => {
              const key = `r${i + 1}`;
              return (
                <Line
                  key={key}
                  type="monotone"
                  dataKey={key}
                  name={`After review ${i + 1}`}
                  stroke="#2e7d32"
                  strokeWidth={2}
                  dot={false}
                  connectNulls={false}
                  isAnimationActive={false}
                />
              );
            })}

            {/* vertical dashed lines at review times and small red markers */}
            {reviews.map((r, i) => (
              <React.Fragment key={`mark-${i}`}>
                <ReferenceLine
                  x={r.day}
                  stroke="#777"
                  strokeDasharray="4 6"
                />
                <ReferenceDot
                  x={r.day}
                  y={r.boost}
                  r={4}
                  fill="#d32f2f"
                  stroke="#fff"
                  label={{ position: "top", value: `R${i + 1} (t=${r.day}d)`, fontSize: 12, fill: "#d32f2f" }}
                />
              </React.Fragment>
            ))}
          </LineChart>
        </ResponsiveContainer>
      </Box>
    </Paper>
  );
}
