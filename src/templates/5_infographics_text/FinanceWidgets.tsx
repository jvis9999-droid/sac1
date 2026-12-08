import React from "react";
import { useCurrentFrame } from "remotion";

const INK = "#18181B";
const WHITE = "#FFFFFF";

export type FinanceWidgetsProps = {
  chart?: string;
  frame: number;
  sceneStart: number;
  theme?: {
    accentPrimary?: string;
    accentDanger?: string;
    accentHighlight?: string;
  };
  scene?: any;
  width?: number;
  height?: number;
  widgetScale?: number;
};

// Spring pop-in: 0 -> 1 over ~8 frames
const springPop = (t: number) => {
  if (t <= 0) return 0;
  const s = Math.min(1, t / 8);
  return 0.7 + 0.3 * Math.sin(s * (Math.PI / 2));
};

// Slide-in from right: 0 -> 1 over ~8 frames
const slideIn = (t: number) => {
  if (t <= 0) return 0;
  const s = Math.min(1, t / 8);
  return s;
};

const FinanceWidgets = ({
  chart,
  frame,
  sceneStart,
  theme,
  width = 860,
  height = 480,
  widgetScale = 1,
}: FinanceWidgetsProps) => {
  // Remotion: `frame` passed from MainVideo is already relative to sequence
  // start (scene.startFrame). Do not subtract sceneStart again.
  const t = frame;

  // Staggered timing gates
  const cardShow = t >= 6;          // card pops in at frame 6
  const heroShow = t >= 10;         // hero number at frame 10
  const chartShow = t >= 12;        // chart starts at frame 12

  const cardProgress = springPop(Math.max(0, t - 6));
  const heroProgress = Math.max(0, Math.min(1, (t - 10) / 14));   // frames 10-24
  const chartProgress = Math.max(0, Math.min(1, (t - 12) / 28));  // frames 12-40

  if (!chart) return null;

  const highlight = theme?.accentHighlight ?? "#FBBF24";
  const primary = theme?.accentPrimary ?? "#10B981";
  const danger = theme?.accentDanger ?? "#EF4444";

  const cardStyle = {
    position: "absolute" as const,
    width,
    height,
    background: WHITE,
    border: "5px solid #18181B",
    boxShadow: "10px 10px 0px #18181B",
    overflow: "hidden",
    borderRadius: 8,
    transform: `scale(${cardProgress * widgetScale})`,
    transformOrigin: "top left",
    opacity: cardProgress,
    zIndex: 10,
  };

  const heroFontSize = 96 + 34 * heroProgress;
  const highlightWidth = Math.min(760, 760 * heroProgress);
  const heroOpacity = heroProgress;

  const arrowPath = `M 60 280 L 130 220 L 110 210 L 180 190 L 250 230`;
  const arrowDash = `${chartProgress * 260},260`;

  const heroTextByChart: Record<string, string> = {
    bar_growth: "$19.1T",
    bar_drop: "14-YEAR HIGH",
    price_gap: "24% APR",
    stat_counter: "14-YEAR HIGH",
  };
  const heroText = heroTextByChart[chart] ?? "$19.1T";

  return (
    <div style={cardStyle}>
      {/* Amber highlighter swipe behind hero number (frames 10-24) */}
      {heroShow && (
        <div
          style={{
            position: "absolute",
            left: 40,
            top: 40,
            width: highlightWidth,
            height: 70,
            background: highlight,
            opacity: heroProgress * 0.95,
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}
      {/* Hero number — bold 96-130px (frames 10-24) */}
      {heroShow && (
        <div
          style={{
            position: "absolute",
            left: 60,
            top: 55,
            zIndex: 2,
            fontSize: heroFontSize,
            fontWeight: 900,
            color: INK,
            fontFamily: "Georgia, serif",
            lineHeight: 1,
            whiteSpace: "nowrap",
            opacity: heroOpacity,
          }}
        >
          {heroText}
        </div>
      )}

      <svg
        width={width}
        height={height}
        style={{
          display: "block",
          position: "absolute",
          top: 170,
          left: 0,
          zIndex: 1,
          opacity: chartShow ? chartProgress : 0,
        }}
      >
        {chart === "bar_growth" && chartShow && (
          <g>
            {/* Staggered multi-bar growth (frames 12-40) */}
            <rect x="120" y={400 - chartProgress * 260} width="90" height={chartProgress * 260} fill={primary} />
            <rect x="270" y={400 - chartProgress * 320} width="90" height={chartProgress * 320} fill={primary} />
            <rect x="420" y={400 - chartProgress * 380} width="90" height={chartProgress * 380} fill={primary} />
            <rect x="570" y={400 - chartProgress * 440} width="90" height={chartProgress * 440} fill={primary} />
            <line x1="80" y1="400" x2="740" y2="400" stroke={INK} strokeWidth="5" />
            <line x1="80" y1="400" x2="80" y2="40" stroke={INK} strokeWidth="5" />
            <path d={arrowPath} stroke={INK} strokeWidth="6" fill="none" strokeDasharray={arrowDash} />
          </g>
        )}
        {chart === "bar_drop" && chartShow && (
          <g>
            <rect x="120" y={340} width="90" height={chartProgress * 60} fill={danger} />
            <rect x="270" y={280} width="90" height={chartProgress * 120} fill={danger} />
            <rect x="420" y={220} width="90" height={chartProgress * 180} fill={danger} />
            <rect x="570" y={160} width="90" height={chartProgress * 240} fill={danger} />
            <line x1="80" y1="400" x2="740" y2="400" stroke={INK} strokeWidth="5" />
            <line x1="80" y1="400" x2="80" y2="40" stroke={INK} strokeWidth="5" />
            <path d={arrowPath} stroke={INK} strokeWidth="6" fill="none" strokeDasharray={arrowDash} />
          </g>
        )}
        {chart === "price_gap" && chartShow && (
          <g>
            <rect x="120" y={340} width="80" height={chartProgress * 60} fill={primary} />
            <rect x="240" y={160} width="80" height={chartProgress * 240} fill={danger} />
            <rect x="440" y={340} width="80" height={chartProgress * 60} fill={primary} />
            <rect x="560" y={160} width="80" height={chartProgress * 240} fill={danger} />
            <line x1="80" y1="400" x2="740" y2="400" stroke={INK} strokeWidth="5" />
            <line x1="80" y1="400" x2="80" y2="40" stroke={INK} strokeWidth="5" />
            <path d={arrowPath} stroke={INK} strokeWidth="6" fill="none" strokeDasharray={arrowDash} />
          </g>
        )}
        {chart === "stat_counter" && chartShow && (
          <g>
            <text x="120" y={180} fontSize={48 + 20 * chartProgress} fill={INK} fontWeight="900" fontFamily="Georgia, serif">
              {Math.floor(chartProgress * 14)}
            </text>
            <text x="120" y={240} fontSize="26" fill="#6B7280" fontWeight="bold">14-year high</text>
            <line x1="80" y1="400" x2="740" y2="400" stroke={INK} strokeWidth="5" />
            <line x1="80" y1="400" x2="80" y2="40" stroke={INK} strokeWidth="5" />
            <path d={arrowPath} stroke={INK} strokeWidth="6" fill="none" strokeDasharray={arrowDash} />
          </g>
        )}
      </svg>
    </div>
  );
};

export default FinanceWidgets;

// ---- BlackoutTypewriter: typewriter text with animated highlight/redaction bars ----
export type BlackoutTypewriterProps = {
  x?: number;
  y?: number;
  text: string;
  fontSize?: number;
  textColor?: string;
  highlightColor?: string;
  redactionColor?: string;
  width?: number;
  lineHeight?: number;
};

export const BlackoutTypewriter = ({
  x = 100,
  y = 100,
  text,
  fontSize = 52,
  textColor = "#FFFFFF",
  highlightColor = "#FBBF24",
  redactionColor = "#EF4444",
  width = 800,
  lineHeight = 64,
}: BlackoutTypewriterProps) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame;
  const charsPerSecond = 12;
  const charsShown = Math.min(text.length, Math.floor((t / 30) * charsPerSecond));
  const visibleText = text.slice(0, charsShown);
  const cursorBlink = Math.floor(t / 15) % 2 === 0 ? "|" : "";

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Redaction bars behind text (redacted blocks) */}
      {text.split(" ").map((word, i) => {
        const wordWidth = word.length * (fontSize * 0.55);
        return (
          <rect
            key={i}
            x={i * 120 % width}
            y={Math.floor(i * 120 / width) * lineHeight}
            width={wordWidth + 10}
            height={fontSize * 0.9}
            fill={redactionColor}
            opacity={0.15}
          />
        );
      })}
      {/* Highlight swipe bar behind current word */}
      {charsShown > 0 && (
        <rect
          x={0}
          y={0}
          width={Math.min(visibleText.length * (fontSize * 0.55) + 20, width)}
          height={fontSize * 0.9}
          fill={highlightColor}
          opacity={0.5}
        />
      )}
      {/* Typewriter text */}
      <text
        x="0"
        y={fontSize * 0.75}
        fill={textColor}
        fontSize={fontSize}
        fontWeight="900"
        fontFamily="Georgia, serif"
      >
        {visibleText}{cursorBlink}
      </text>
    </g>
  );
};

// ============================================================================
// BLACK SCREEN TYPEWRITER — #000000 background, white handwritten script font
// Used every 15–25s for punchlines. Writes/fades in over ~24 frames.
// ============================================================================
export type BlackScreenTypewriterProps = {
  x?: number;
  y?: number;
  text: string;
  fontSize?: number;
  textColor?: string;
  width?: number;
  height?: number;
  lineHeight?: number;
  bgColor?: string;
  frame?: number; // Remotion frame for typewriter animation; omit for fully visible
};

export const BlackScreenTypewriter = ({
  x = 0,
  y = 0,
  text = "",
  fontSize = 48,
  textColor = "#FFFFFF",
  width = 1920,
  height = 1080,
  lineHeight = 96,
  bgColor = "#000000",
  frame,
}: BlackScreenTypewriterProps) => {
  // If frame is not provided (still render), show all text immediately
  const t = frame ?? 9999;
  const charsPerSecond = 12;
  const charsShown = frame != null ? Math.min(text.length, Math.floor((t / 30) * charsPerSecond)) : text.length;
  const visibleText = text.slice(0, charsShown);
  const cursorBlink = frame != null && Math.floor(t / 15) % 2 === 0 ? "|" : "";
  const opacity = frame != null ? Math.min(1, Math.max(0, t / 24)) : 1; // fade in over 24 frames
  const scale = frame != null ? 0.85 + 0.15 * Math.min(1, Math.max(0, t / 24)) : 1;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`} style={{ transformOrigin: "center center" }} opacity={opacity}>
      {/* Full viewport background (transparent when bgColor="transparent") */}
      <rect x="0" y="0" width={width} height={height} fill={bgColor} />
      <text
        x={width / 2}
        y={height / 2}
        fill={textColor}
        fontSize={fontSize}
        fontWeight="800"
        fontStyle="italic"
        fontFamily="Georgia, serif"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        {visibleText}{cursorBlink}
      </text>
    </g>
  );
};

// ---- TimelineBar: era/issue progression ----
export type TimelineBarProps = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  eras?: Array<{ label: string; year: string; color: string; progress?: number }>;
  activeEraIndex?: number;
};

export const TimelineBar = ({
  x = 100,
  y = 100,
  width = 800,
  height = 100,
  eras = [
    { label: "2008", year: "Crisis", color: "#EF4444", progress: 1 },
    { label: "2015", year: "Recovery", color: "#10B981", progress: 1 },
    { label: "2024", year: "Peak Debt", color: "#FBBF24", progress: 1 },
  ],
  activeEraIndex = 2,
}: TimelineBarProps) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame;
  const barY = height / 2;
  const segmentWidth = width / eras.length;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Timeline track */}
      <line x1="0" y1={barY} x2={width} y2={barY} stroke={INK} strokeWidth="6" />
      {/* Era segments */}
      {eras.map((era, i) => {
        const segX = i * segmentWidth;
        const isActive = i === activeEraIndex;
        const progress = era.progress ?? (i <= activeEraIndex ? 1 : 0);
        const drawWidth = segmentWidth * progress;
        return (
          <g key={i}>
            <rect
              x={segX}
              y={barY - 6}
              width={drawWidth}
              height={12}
              fill={era.color}
              opacity={isActive ? 1 : 0.6}
            />
            {/* Era marker */}
            <circle cx={segX + segmentWidth / 2} cy={barY} r={isActive ? 10 : 6} fill={era.color} stroke={INK} strokeWidth="2" />
            {/* Label */}
            <text
              x={segX + segmentWidth / 2}
              y={barY - 20}
              fill={INK}
              fontSize={16}
              fontWeight="bold"
              fontFamily="Georgia, serif"
              textAnchor="middle"
            >
              {era.label}
            </text>
            <text
              x={segX + segmentWidth / 2}
              y={barY + 25}
              fill="#6B7280"
              fontSize={14}
              fontFamily="Georgia, serif"
              textAnchor="middle"
            >
              {era.year}
            </text>
          </g>
        );
      })}
      {/* Active era highlight glow */}
      {activeEraIndex !== undefined && (
        <circle
          cx={(activeEraIndex + 0.5) * segmentWidth}
          cy={barY}
          r={18}
          fill={eras[activeEraIndex]?.color ?? "#10B981"}
          opacity={0.3}
        />
      )}
    </g>
  );
};

// ---- StatCompareMeter: animated side-by-side power/stat bars ----
export type StatCompareMeterProps = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  leftLabel?: string;
  rightLabel?: string;
  leftValue?: number; // 0-100
  rightValue?: number; // 0-100
  leftColor?: string;
  rightColor?: string;
};

export const StatCompareMeter = ({
  x = 100,
  y = 100,
  width = 800,
  height = 200,
  leftLabel = "LEFT",
  rightLabel = "RIGHT",
  leftValue = 60,
  rightValue = 40,
  leftColor = "#10B981",
  rightColor = "#EF4444",
}: StatCompareMeterProps) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame;
  const drawProgress = Math.min(1, Math.max(0, (t - 10) / 30)); // draw over 30 frames starting at frame 10
  const barHeight = height * 0.5;
  const barTop = height - barHeight - 40;
  const labelTop = barTop - 30;

  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Center divider */}
      <line x1={width / 2} y1={barTop} x2={width / 2} y2={barTop + barHeight} stroke={INK} strokeWidth="4" />
      {/* Left bar */}
      <rect
        x={width / 2 - width * 0.4 * drawProgress * (leftValue / 100)}
        y={barTop}
        width={width * 0.4 * drawProgress * (leftValue / 100)}
        height={barHeight}
        fill={leftColor}
        stroke={INK}
        strokeWidth="3"
      />
      {/* Right bar */}
      <rect
        x={width / 2}
        y={barTop}
        width={width * 0.4 * drawProgress * (rightValue / 100)}
        height={barHeight}
        fill={rightColor}
        stroke={INK}
        strokeWidth="3"
      />
      {/* Labels */}
      <text
        x={width / 4}
        y={labelTop}
        fill={INK}
        fontSize={36}
        fontWeight="900"
        fontFamily="Georgia, serif"
        textAnchor="middle"
      >
        {leftLabel}
      </text>
      <text
        x={(width / 4) * 3}
        y={labelTop}
        fill={INK}
        fontSize={36}
        fontWeight="900"
        fontFamily="Georgia, serif"
        textAnchor="middle"
      >
        {rightLabel}
      </text>
      {/* Values */}
      <text
        x={width / 2 - width * 0.2 * drawProgress * (leftValue / 100)}
        y={barTop + barHeight + 30}
        fill={INK}
        fontSize={32}
        fontWeight="bold"
        fontFamily="Georgia, serif"
        textAnchor="middle"
      >
        {Math.floor(leftValue * drawProgress)}
      </text>
      <text
        x={width / 2 + width * 0.2 * drawProgress * (rightValue / 100)}
        y={barTop + barHeight + 30}
        fill={INK}
        fontSize={32}
        fontWeight="bold"
        fontFamily="Georgia, serif"
        textAnchor="middle"
      >
        {Math.floor(rightValue * drawProgress)}
      </text>
    </g>
  );
};
