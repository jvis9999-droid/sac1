import React from "react";
import { useCurrentFrame } from "remotion";

const INK = "#1A1D24";
const CREAM = "#FAF7F0";

export type SceneBackdropsProps = {
  environment: string;
  frame: number;
  sceneStart: number;
  durationInFrames: number;
  theme?: {
    paperTint?: string;
    accentPrimary?: string;
    accentDanger?: string;
    accentHighlight?: string;
    bgProp?: "none" | "skyline" | "crowd" | "ticker" | "vault";
  };
  chart?: string;
  bgImage?: string;
  lighting?: "day" | "night" | "storm" | "apocalypse"; // lighting mode for CityStreet/WorldMap/UrbanAndExterior
  bgTheme?: "castle" | "museum" | "boardroom"; // theme for EpicInterior
  variant?: string; // variant for parameterized master backdrops
};

const SceneBackdrops = ({
  environment,
  frame,
  sceneStart,
  durationInFrames,
  theme,
  chart,
  bgImage,
  lighting = "day",
  bgTheme = "castle",
  variant,
}: SceneBackdropsProps) => {
  const currentFrame = useCurrentFrame();
  // Remotion: useCurrentFrame() inside a <Sequence> is already relative to
  // sequence start (scene.startFrame). Do not subtract sceneStart again.
  const t = currentFrame;
  const paperTint = theme?.paperTint ?? CREAM;
  const ink = INK;

  // Kinetic motion values
  const cloudDrift = (Math.sin(currentFrame / 60) * 12);
  const cloudDrift2 = (Math.cos(currentFrame / 70) * 10);
  const trendDraw = Math.min(1, Math.max(0, t / 60)); // draws over 60 frames
  const barGrow = Math.min(1, Math.max(0, (t - 10) / 50)); // bars start growing after 10 frames

  const vignette = (
    <div
      style={{
        position: "absolute",
        inset: 0,
        background: "radial-gradient(circle, rgba(0,0,0,0) 50%, rgba(0,0,0,0.35) 100%)",
        pointerEvents: "none",
        zIndex: 3,
      }}
    />
  );

  // sceneProgress helper (falls back if total not yet known)
  const sceneProgress = (frame: number, total: number) => Math.min(1, Math.max(0, frame / Math.max(total || 1, 1)));

  // 32px dot-grid overlay
  const dotGrid = (
    <svg
      width="1920"
      height="1080"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex: 1,
      }}
    >
      <defs>
        <pattern id="dotGrid" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
          <circle cx="16" cy="16" r="1" fill={ink} opacity="0.12" />
        </pattern>
      </defs>
      <rect width="1920" height="1080" fill="url(#dotGrid)" />
    </svg>
  );

  const environmentLayer = () => {
    switch (environment) {
      case "office_desk":
        return (
          <g>
            {/* Subtle architectural dot-grid overlay on wall */}
            <defs>
              <pattern id="officeDotGrid" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
                <circle cx="16" cy="16" r="0.8" fill={ink} opacity="0.08" />
              </pattern>
            </defs>
            <rect width="1920" height="1080" fill="url(#officeDotGrid)" />
            {/* Soft corner vignette */}
            <defs>
              <radialGradient id="officeVignette" cx="50%" cy="50%" r="70%">
                <stop offset="50%" stop-color="rgba(0,0,0,0)" />
                <stop offset="100%" stop-color="rgba(0,0,0,0.2)" />
              </radialGradient>
            </defs>
            <rect x="0" y="0" width="1920" height="1080" fill="url(#officeVignette)" />

            {/* Wall - warm cream paper tint */}
            <rect x="0" y="0" width="1920" height="700" fill="#F5F0E6" />

            {/* TALL BOOKSHELF on LEFT wall */}
            <rect x="60" y="120" width="280" height="520" fill="#6B4A2B" stroke={ink} strokeWidth="5" />
            {/* Bookshelf shelves */}
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <rect key={i} x="70" y={150 + i * 65} width="260" height="8" fill="#4A3525" />
            ))}
            {/* Books on shelves */}
            {[0, 1, 2, 3, 4, 5, 6].map((shelf) =>
              [0, 1, 2].map((book) => (
                <rect key={`${shelf}-${book}`} x={85 + book * 80} y={140 + shelf * 65} width={50} height={30} fill={["#8B5A2B", "#A67C52", "#D97706", "#EF4444", "#2563EB", "#10B981"][(shelf + book) % 6]} stroke={ink} strokeWidth="1" />
              ))
            )}

            {/* FRAMED WINDOW with city skyline - centered on back wall */}
            <rect x="720" y="80" width="480" height="360" fill="#8B5A2B" stroke={ink} strokeWidth="8" />
            <rect x="736" y="96" width="448" height="328" fill="#B7D4F5" stroke={ink} strokeWidth="3" />
            {/* Window panes */}
            <rect x="736" y="96" width="448" height="6" fill={ink} />
            <rect x="736" y="418" width="448" height="6" fill={ink} />
            <rect x="736" y="96" width="6" height="328" fill={ink} />
            <rect x="1178" y="96" width="6" height="328" fill={ink} />
            <rect x="960" y="96" width="6" height="328" fill={ink} />
            <rect x="736" y="257" width="448" height="6" fill={ink} />
            {/* City skyline in window - detailed */}
            <path d="M750 418 L780 280 L810 320 L840 220 L870 300 L900 200 L930 260 L960 180 L990 240 L1020 160 L1050 220 L1080 140 L1110 200 L1140 120 L1170 180 L1200 418 Z" fill="#18181B" opacity="0.4" />
            {/* Window lit windows glow */}
            <g fill="#FACC15" opacity="0.6">
              <rect x="800" y="200" width="16" height="16" />
              <rect x="840" y="180" width="16" height="16" />
              <rect x="900" y="220" width="16" height="16" />
              <rect x="960" y="170" width="16" height="16" />
              <rect x="1020" y="190" width="16" height="16" />
              <rect x="1080" y="160" width="16" height="16" />
              <rect x="1120" y="210" width="16" height="16" />
            </g>

            {/* Framed wall chart */}
            <rect x="420" y="100" width="340" height="240" fill="#FFFFFF" stroke={ink} strokeWidth="5" />
            <rect x="440" y="120" width="300" height="200" fill="#FAF7F0" />
            <rect x="460" y="140" width={40 * barGrow} height={160} fill="#FBBF24" opacity="0.8" />
            <rect x="520" y={180 - 40 * barGrow} width="100" height={40 + 40 * barGrow} fill="#10B981" opacity="0.8" />
            <rect x="640" y={220 - 60 * barGrow} width="80" height={80 + 60 * barGrow} fill="#EF4444" opacity="0.8" />
            <line x1="440" y1={320 - 60 * barGrow} x2="740" y2={260 - 40 * barGrow} stroke={ink} strokeWidth="3" />

            {/* Monitor/laptop on credenza */}
            <rect x="560" y="680" width="260" height="180" fill="#2D3436" stroke={ink} strokeWidth="4" />
            <rect x="590" y="710" width="200" height="120" fill="#B2BEC3" />
            <rect x="640" y="820" width="100" height="20" fill={INK} />

            {/* DESK PROPS on wooden desk (foreground, overlaps character lower body) */}
            <g transform="translate(0, 640)">
              {/* Wooden desk base */}
              <rect x="0" y="0" width="1920" height="160" fill="#A67C52" stroke="#18181B" strokeWidth="6" />
              <rect x="0" y="0" width="1920" height="10" fill="#18181B" />
              {/* Wood grain detail */}
              <line x1="0" y1="30" x2="1920" y2="30" stroke="#6B4A2B" strokeWidth="2" opacity="0.6" />
              <line x1="0" y1="60" x2="1920" y2="60" stroke="#6B4A2B" strokeWidth="2" opacity="0.6" />
              <line x1="0" y1="90" x2="1920" y2="90" stroke="#6B4A2B" strokeWidth="2" opacity="0.6" />
              <line x1="0" y1="120" x2="1920" y2="120" stroke="#6B4A2B" strokeWidth="2" opacity="0.6" />

              {/* LEFT DESK AREA: Laptop */}
              <rect x="200" y="15" width="280" height="120" fill="#2D3436" stroke={ink} strokeWidth="4" />
              <rect x="215" y="30" width="250" height="90" fill="#B2BEC3" />
              {/* Laptop screen content hint */}
              <rect x="230" y="40" width="80" height="12" fill="#10B981" opacity="0.7" />
              <rect x="230" y="60" width="120" height="8" fill="#38BDF8" opacity="0.7" />
              <rect x="230" y="75" width="100" height="8" fill="#EF4444" opacity="0.7" />

              {/* CENTER DESK: Stack of folders */}
              <rect x="800" y="10" width="160" height="100" fill="#F5F0E6" stroke={ink} strokeWidth="3" />
              <rect x="810" y="20" width="140" height="10" fill="#18181B" />
              <rect x="810" y="35" width="120" height="8" fill="#18181B" />
              <rect x="810" y="48" width="130" height="8" fill="#18181B" />
              <rect x="810" y="61" width="110" height="8" fill="#18181B" />
              <rect x="810" y="74" width="100" height="8" fill="#18181B" />
              <rect x="810" y="87" width="90" height="8" fill="#18181B" />
              {/* Folder tabs */}
              <rect x="940" y="10" width="18" height="30" fill="#EF4444" stroke={ink} strokeWidth="2" />
              <rect x="940" y="45" width="18" height="30" fill="#10B981" stroke={ink} strokeWidth="2" />
              <rect x="940" y="80" width="18" height="30" fill="#2563EB" stroke={ink} strokeWidth="2" />

              {/* RIGHT DESK: Coffee mug */}
              <rect x="1400" y="20" width="60" height="70" fill="#FFFFFF" stroke={ink} strokeWidth="3" rx="5" />
              <rect x="1405" y="25" width="50" height="60" fill="#3D2B1F" rx="3" />
              <rect x="1455" y="35" width="12" height="40" fill="#FFFFFF" stroke={ink} strokeWidth="3" rx="3" />
              {/* Steam */}
              <path d="M1430 15 Q1425 5 1435 -5" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.6" />
              <path d="M1438 12 Q1433 2 1443 -8" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.5" />

              {/* ANALYST NAMEPLATE */}
              <rect x="1550" y="35" width="220" height="50" fill="#18181B" stroke="#FACC15" strokeWidth="3" rx="4" />
              <text x="1660" y="65" fill="#FACC15" fontSize="22" fontWeight="900" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">ANALYST</text>
            </g>
          </g>
        );

      case "wall_street":
        return (
          <g>
            {/* Trading room wall */}
            <rect x="0" y="0" width="1920" height="600" fill="#D8D8D8" stroke={ink} strokeWidth="5" />
            {/* Ticker boards */}
            <rect x="100" y="100" width="700" height="180" fill="#FFFFFF" stroke={ink} strokeWidth="5" />
            <rect x="120" y="120" width={660 * barGrow} height="40" fill="#DC2626" opacity="0.9" />
            <rect x="120" y="170" width={660 * barGrow} height="40" fill="#10B981" opacity="0.9" />
            <rect x="120" y="220" width={660 * barGrow} height="40" fill="#DC2626" opacity="0.9" />
            {barGrow > 0.3 && (
              <>
                <text x="140" y="148" fontSize="22" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace">AAPL  $189.40  ▲ 2.1%</text>
                <text x="140" y="198" fontSize="22" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace">TSLA  $245.10  ▼ 1.4%</text>
                <text x="140" y="248" fontSize="22" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace">NVDA  $421.80  ▲ 5.3%</text>
              </>
            )}
            <rect x="850" y="100" width="970" height="180" fill="#FFFFFF" stroke={ink} strokeWidth="5" />
            <rect x="870" y="120" width={930 * barGrow} height="40" fill="#10B981" opacity="0.9" />
            <rect x="870" y="170" width={930 * barGrow} height="40" fill="#DC2626" opacity="0.9" />
            <rect x="870" y="220" width={930 * barGrow} height="40" fill="#10B981" opacity="0.9" />
            {barGrow > 0.3 && (
              <>
                <text x="890" y="148" fontSize="22" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace">SPY  $456.20  ▲ 0.8%</text>
                <text x="890" y="198" fontSize="22" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace">QQV  $382.50  ▼ 0.6%</text>
                <text x="890" y="248" fontSize="22" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace">DOW  $38412  ▲ 1.2%</text>
              </>
            )}
            {/* Presentation easel */}
            <rect x="1450" y="420" width="40" height="300" fill="#8B5A2B" stroke={ink} strokeWidth="4" />
            <rect x="1490" y="440" width="380" height="260" fill="#FFFFFF" stroke={ink} strokeWidth="5" />
            <rect x="1510" y="460" width="340" height="220" fill="#FAF7F0" />
            <rect x="1530" y="480" width={60 * barGrow} height="140" fill="#FBBF24" opacity="0.85" />
            <rect x="1610" y={520 - 40 * barGrow} width="120" height={60 + 40 * barGrow} fill="#10B981" opacity="0.85" />
            <line x1="1510" y1={620 - 60 * barGrow} x2="1850" y2={560 - 40 * barGrow} stroke={ink} strokeWidth="3" />
            {/* Floor */}
            <rect x="0" y="600" width="1920" height="480" fill="#E5E7EB" stroke={ink} strokeWidth="5" />
          </g>
        );

      case "vault":
        return (
          <g>
            {/* Bank interior - warm textured backdrop */}
            <rect x="0" y="0" width="1920" height="1080" fill="#D4C7A8" />
            {/* Subtle architectural dot-grid overlay */}
            <defs>
              <pattern id="vaultDotGrid" x="0" y="0" width="32" height="32" patternUnits="userSpaceOnUse">
                <circle cx="16" cy="16" r="0.8" fill={ink} opacity="0.08" />
              </pattern>
            </defs>
            <rect width="1920" height="1080" fill="url(#vaultDotGrid)" />
            {/* Soft corner vignette */}
            <rect x="0" y="0" width="1920" height="1080" fill="url(#vaultVignette)" />
            <defs>
              <radialGradient id="vaultVignette" cx="50%" cy="50%" r="70%">
                <stop offset="50%" stop-color="rgba(0,0,0,0)" />
                <stop offset="100%" stop-color="rgba(0,0,0,0.25)" />
              </radialGradient>
            </defs>

            {/* Overhead spotlight cones (3 cones) */}
            {[560, 960, 1360].map((cx, i) => (
              <g key={i} opacity="0.15">
                <path d={`M${cx - 180} 0 L${cx - 40} 400 L${cx + 40} 400 L${cx + 180} 0 Z`} fill="#FACC15" />
                <path d={`M${cx - 120} 0 L${cx - 20} 350 L${cx + 20} 350 L${cx + 120} 0 Z`} fill="#FBBF24" opacity="0.6" />
              </g>
            ))}

            {/* Vault door - metallic steel with cel-shaded depth gradients */}
            <defs>
              <linearGradient id="vaultDoorGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#9CA3AF" />
                <stop offset="40%" stopColor="#6B7280" />
                <stop offset="60%" stopColor="#4B5563" />
                <stop offset="100%" stopColor="#374151" />
              </linearGradient>
              <linearGradient id="vaultDoorHighlight" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.15" />
                <stop offset="50%" stopColor="#FFFFFF" stopOpacity="0" />
                <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.15" />
              </linearGradient>
            </defs>
            <rect x="560" y="200" width="800" height="620" fill="url(#vaultDoorGrad)" stroke={ink} strokeWidth="6" />
            {/* Cel-shaded highlight band across door */}
            <rect x="560" y="200" width="800" height="90" fill="url(#vaultDoorHighlight)" />
            <rect x="590" y="230" width="740" height="560" fill="#4B5563" stroke={ink} strokeWidth="4" />
            {/* Rivets around door edge (top & bottom) */}
            <g>
              {[580, 700, 820, 940, 1060, 1180, 1300].map((rx, i) => (
                <g key={`rvt-${i}`}>
                  <circle cx={rx} cy="216" r="5" fill="#9CA3AF" stroke={ink} strokeWidth="2" />
                  <circle cx={rx} cy="824" r="5" fill="#9CA3AF" stroke={ink} strokeWidth="2" />
                </g>
              ))}
              {[240, 380, 510, 640, 770, 900].map((ry, i) => (
                <g key={`rvs-${i}`}>
                  <circle cx="576" cy={ry} r="5" fill="#9CA3AF" stroke={ink} strokeWidth="2" />
                  <circle cx="1364" cy={ry} r="5" fill="#9CA3AF" stroke={ink} strokeWidth="2" />
                </g>
              ))}
            </g>
            {/* Locking wheel at center */}
            <g transform="translate(960, 510)">
              {/* Metallic rim highlight */}
              <circle cx="0" cy="0" r="46" fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.4" />
              <circle cx="0" cy="0" r="46" fill="#9CA3AF" stroke={ink} strokeWidth="5" />
              <circle cx="0" cy="0" r="20" fill="#4B5563" stroke={ink} strokeWidth="3" />
              <circle cx="0" cy="0" r="8" fill="#D97706" />
              {/* Wheel spokes */}
              <line x1="0" y1="-46" x2="0" y2="46" stroke={ink} strokeWidth="3" />
              <line x1="-46" y1="0" x2="46" y2="0" stroke={ink} strokeWidth="3" />
              <path d="M-32 -32 L32 32 M32 -32 L-32 32" stroke={ink} strokeWidth="3" />
              {/* Handle / key */}
              <rect x="-5" y="20" width="10" height="22" fill="#D97706" stroke={ink} strokeWidth="2" />
            </g>

            {/* Stacked green cash PALLETS on LEFT side of vault door - taller, wider stacks */}
            {[0, 1, 2, 3, 4].map(function (i) {
              const y = 560 + i * 42;
              return (
                <g key={"palletL-" + i}>
                  {/* Metallic highlight on top edge */}
                  <rect x="200" y={y} width="220" height="4" fill="#FFFFFF" opacity="0.3" />
                  {/* Pallet base */}
                  <rect x="200" y={y + 4} width="220" height="34" fill="#8B5A2B" stroke={ink} strokeWidth="2" />
                  {/* Green cash bundles stacked */}
                  <rect x="210" y={y + 8} width="200" height="26" fill="#10B981" stroke={ink} strokeWidth="2" />
                  <rect x="210" y={y + 8} width="200" height="6" fill="#059669" />
                  {(barGrow > 0.5) && <text x="310" y={y + 26} fontSize="16" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace" textAnchor="middle">$1M</text>}
                </g>
              );
            })}

            {/* Stacked gold BULLION PYRAMIDS on RIGHT side of vault door */}
            {[0, 1, 2, 3, 4].map(function (i) {
              const y = 560 + i * 42;
              const pyramidWidth = 140 - i * 20;
              return (
                <g key={"pyramidR-" + i}>
                  {/* Metallic highlight on top edge */}
                  <rect x={1580 + (140 - pyramidWidth) / 2} y={y} width={pyramidWidth} height="4" fill="#FFFFFF" opacity="0.35" />
                  {/* Pyramid row - decreasing width upward */}
                  <rect x={1580 + (140 - pyramidWidth) / 2} y={y + 4} width={pyramidWidth} height="28" fill="#FBBF24" stroke={ink} strokeWidth="3" />
                  <rect x={1580 + (140 - pyramidWidth) / 2} y={y + 4} width={pyramidWidth} height="6" fill="#F59E0B" />
                  {i === 0 && (barGrow > 0.5) && <text x="1650" y={y + 24} fontSize="14" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace" textAnchor="middle">BULLION</text>}
                </g>
              );
            })}

            {/* Additional side gold bar stacks inside vault (growing) */}
            {[0, 1, 2, 3].map(function (i) {
              return (
                <g key={i}>
                  <rect x="700" y={420 + i * 45} width={110 * barGrow} height="32" fill="#FBBF24" stroke={INK} strokeWidth="3" />
                  <rect x="700" y={420 + i * 45} width={110 * barGrow} height="6" fill="#F59E0B" />
                </g>
              );
            })}
            {[0, 1].map(function (i) {
              return (
                <g key={"top-" + i}>
                  <rect x="1120" y={420 + i * 45} width={110 * barGrow} height="32" fill="#FBBF24" stroke={INK} strokeWidth="3" />
                </g>
              );
            })}

            {/* Cash bundles inside vault */}
            {[0, 1, 2, 3].map(function (i) {
              return (
                <g key={"cash-" + i}>
                  <rect x="300" y={560 + i * 38} width={150 * barGrow} height="30" fill="#10B981" stroke={INK} strokeWidth="3" />
                  {(barGrow > 0.5) && <text x="320" y={576 + i * 38} fontSize="14" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace">$100</text>}
                </g>
              );
            })}
            {[0, 1].map(function (i) {
              return (
                <g key={"cash2-" + i}>
                  <rect x="1480" y={560 + i * 38} width={150 * barGrow} height="30" fill="#10B981" stroke={INK} strokeWidth="3" />
                  {(barGrow > 0.5) && <text x="1500" y={576 + i * 38} fontSize="14" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace">$100</text>}
                </g>
              );
            })}

            {/* Floor */}
            <rect x="0" y="860" width="1920" height="220" fill="#B8860B" stroke={ink} strokeWidth="5" />

          </g>
        );

      case "split_comparison":
        return (
          <g>
            {/* LEFT PANEL - Pale Red Background Wash (#FEE2E2) */}
            <rect x="0" y="0" width="960" height="1080" fill="#FEE2E2" />
            {/* Subtle bar-chart silhouettes in background (left panel) */}
            <g opacity="0.15" transform="translate(80, 200)">
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const heights = [300, 400, 350, 450, 380, 420];
                return (
                  <rect key={i} x={i * 140} y={400 - heights[i]} width="80" height={heights[i]} fill="#EF4444" />
                );
              })}
            </g>

            {/* RIGHT PANEL - Pale Blue Background Wash (#DBEAFE) */}
            <rect x="960" y="0" width="960" height="1080" fill="#DBEAFE" />
            {/* Subtle bar-chart silhouettes in background (right panel) */}
            <g opacity="0.15" transform="translate(1040, 200)">
              {[0, 1, 2, 3, 4, 5].map((i) => {
                const heights = [200, 280, 240, 320, 260, 300];
                return (
                  <rect key={i} x={i * 140} y={400 - heights[i]} width="80" height={heights[i]} fill="#2563EB" />
                );
              })}
            </g>

            {/* JAGGED TORN-PAPER EDGE DIVIDER with drop shadow */}
            {/* Shadow layer */}
            <path
              d="M958 0 Q952 90 964 180 Q952 270 964 360 Q952 450 964 540 Q952 630 964 720 Q952 810 964 900 Q952 990 958 1080"
              fill="none"
              stroke="#000000"
              strokeWidth={8}
              opacity="0.25"
              filter="url(#dropShadow)"
            />
            {/* Main torn edge */}
            <path
              d="M960 0 Q954 90 966 180 Q954 270 966 360 Q954 450 966 540 Q954 630 966 720 Q954 810 966 900 Q954 990 960 1080"
              fill="none"
              stroke={ink}
              strokeWidth={4}
            />
            {/* Torn paper fiber texture along the edge */}
            <g stroke={ink} strokeWidth="1.5" opacity="0.6">
              {[90, 180, 270, 360, 450, 540, 630, 720, 810, 900, 990].map((y, i) => (
                <path key={i} d={`M${960 + (i % 2 === 0 ? -12 : 12)} ${y} L${960 + (i % 2 === 0 ? -6 : 6)} ${y + 30} L${960 + (i % 2 === 0 ? -18 : 18)} ${y + 60}`} fill="none" />
              ))}
            </g>

            {/* LEFT PANEL CONTENT: Brass Scale (renders in MainVideo) */}

            {/* RIGHT PANEL: Desk + Laptop/Clipboard in front of analyst */}
            <g transform="translate(1040, 680)">
              {/* Wooden desk */}
              <rect x="0" y="0" width="720" height="140" fill="#8B5A2B" stroke={ink} strokeWidth="5" />
              <rect x="0" y="0" width="720" height="10" fill={ink} />
              {/* Wood grain */}
              <line x1="0" y1="30" x2="720" y2="30" stroke="#6B4A2B" strokeWidth="1.5" opacity="0.6" />
              <line x1="0" y1="60" x2="720" y2="60" stroke="#6B4A2B" strokeWidth="1.5" opacity="0.6" />
              <line x1="0" y1="90" x2="720" y2="90" stroke="#6B4A2B" strokeWidth="1.5" opacity="0.6" />
              {/* Laptop */}
              <rect x="80" y="10" width="220" height="120" fill="#2D3436" stroke={ink} strokeWidth="3" />
              <rect x="95" y="25" width="190" height="90" fill="#B2BEC3" />
              {/* Clipboard */}
              <rect x="420" y="15" width="140" height="100" fill="#FFFFFF" stroke={ink} strokeWidth="3" />
              <rect x="430" y="25" width="120" height="8" fill="#18181B" />
              <rect x="430" y="40" width="100" height="6" fill="#18181B" />
              <rect x="430" y="52" width="110" height="6" fill="#18181B" />
              <rect x="430" y="64" width="90" height="6" fill="#18181B" />
              {/* Clipboard clip */}
              <rect x="485" y="-5" width="30" height="15" fill="#6B7280" stroke={ink} strokeWidth="2" />
              <rect x="492" y="-3" width="16" height="10" fill="#9CA3AF" />
            </g>
          </g>
        );

      case "easel_chart":
        return (
          <g>
            {/* Stage floor */}
            <rect x="0" y="720" width="1920" height="360" fill="#8B5A2B" stroke={ink} strokeWidth="6" />
            {/* Stage wall / backdrop curtain */}
            <rect x="0" y="0" width="1920" height="720" fill="#D8C3A5" stroke={ink} strokeWidth="5" />
            {/* Standing wooden easel */}
            <g>
              {/* Easel legs (A-frame) */}
              <path d="M1320 720 L1260 180 L1340 720 Z" fill="#A67C52" stroke={ink} strokeWidth="5" />
              <path d="M1600 720 L1660 180 L1580 720 Z" fill="#A67C52" stroke={ink} strokeWidth="5" />
              {/* Cross bar */}
              <path d="M1260 300 L1660 300" stroke={ink} strokeWidth="6" strokeLinecap="round" />
              {/* Vertical support */}
              <rect x="1430" y="180" width="40" height="540" fill="#8B5A2B" stroke={ink} strokeWidth="4" />
            </g>
            {/* Whiteboard on easel */}
            <rect x="1290" y="150" width="340" height="240" fill="#FFFFFF" stroke={ink} strokeWidth="6" />
            <rect x="1310" y="170" width="300" height="200" fill="#FAF7F0" />
            {/* TOP 32% of whiteboard: hero metric with solid #FBBF24 highlighter badge */}
            <g>
              {trendDraw > 0.3 && (
                <rect x="1320" y="185" width="260" height="44" fill="#FBBF24" />
              )}
              {trendDraw > 0.3 && (
                <text
                  x="1450"
                  y="218"
                  fontSize="44"
                  fill="#18181B"
                  fontWeight="900"
                  fontFamily="Georgia, serif"
                  textAnchor="middle"
                >
                  {chart === "price_gap" ? "24% APR" : chart === "bar_drop" ? "14-YEAR HIGH" : "$19.1T"}
                </text>
              )}
            </g>
            {/* LOWER 65% of whiteboard: chart bars + trend line only (no text overlap) */}
            <g transform="translate(1330, 250)">
              <line x1="0" y1="100" x2="260" y2="100" stroke={ink} strokeWidth="4" />
              <rect x="20" y={100 - 70 * barGrow} width="40" height={70 * barGrow} fill="#FBBF24" stroke={ink} strokeWidth="3" />
              <rect x="80" y={100 - 110 * barGrow} width="40" height={110 * barGrow} fill="#10B981" stroke={ink} strokeWidth="3" />
              <rect x="140" y={100 - 150 * barGrow} width="40" height={150 * barGrow} fill="#EF4444" stroke={ink} strokeWidth="3" />
              <rect x="200" y={100 - 90 * barGrow} width="40" height={90 * barGrow} fill="#38BDF8" stroke={ink} strokeWidth="3" />
            </g>
            {/* Trend line drawing on in lower area */}
            <path
              d={`M1340 340 Q1450 ${340 - 40 * trendDraw} 1560 ${320 - 60 * trendDraw} Q1620 ${300 - 20 * trendDraw} 1680 ${290 - 10 * trendDraw}`}
              fill="none"
              stroke={INK}
              strokeWidth="5"
              strokeDasharray={`120 ${120 * (1 - trendDraw)}`}
            />
            {/* Character mark on floor where they stand (left of easel) */}
            <rect x="860" y="620" width="260" height="120" fill="#7A5C37" stroke={ink} strokeWidth="4" />
          </g>
        );

      case "city_crisis":
        return (
          <g>
            {/* Sky */}
            <rect x="0" y="0" width="1920" height="520" fill="#6B7280" />
            {/* Storm clouds - drifting */}
            <g fill="#4B5563" stroke={INK} strokeWidth="3">
              <ellipse cx={200 + cloudDrift} cy="180" rx="120" ry="60" />
              <ellipse cx={450 + cloudDrift2} cy="200" rx="140" ry="70" />
              <ellipse cx={800 + cloudDrift} cy="150" rx="160" ry="80" />
              <ellipse cx={1200 + cloudDrift2} cy="190" rx="130" ry="65" />
              <ellipse cx={1600 + cloudDrift} cy="170" rx="140" ry="70" />
            </g>
            {/* Warning triangles */}
            <g>
              {[100, 500, 900, 1300, 1700].map((x, i) => (
                <g key={i}>
                  <path d={`M${x} 280 L${x + 30} 360 L${x - 30} 360 Z`} fill="#EF4444" stroke={INK} strokeWidth="3" />
                </g>
              ))}
            </g>
            {/* Skyline */}
            <g fill="#18181B" opacity="0.9">
              <path d="M0 520 L150 420 L200 480 L350 340 L420 460 L520 300 L620 420 L720 280 L840 400 L940 320 L1060 260 L1160 380 L1280 300 L1400 420 L1520 280 L1640 400 L1740 340 L1860 290 L1920 520 Z" />
            </g>
            <g fill="#18181B" opacity="0.65">
              <path d="M0 620 L100 540 L180 590 L300 480 L400 560 L520 460 L640 540 L760 420 L880 520 L1000 460 L1140 400 L1280 480 L1420 440 L1560 500 L1700 440 L1820 420 L1920 620 Z" />
            </g>
            {/* Giant trend line - draws on */}
            <path
              d={`M100 600 Q${480 - 380 * trendDraw} ${300 + 400 * trendDraw} ${860 - 760 * trendDraw} ${700 - 200 * trendDraw} T${1620 - 1520 * trendDraw} ${500}`}
              fill="none"
              stroke={INK}
              strokeWidth="8"
              strokeDasharray={`40 ${40 * (1 - trendDraw)}`}
            />
            <path d={`M100 600 Q${480 - 380 * trendDraw} ${300 + 400 * trendDraw} ${860 - 760 * trendDraw} ${700 - 200 * trendDraw} T${1620 - 1520 * trendDraw} ${500}`} fill="none" stroke="#FBBF24" strokeWidth="4" />
            {/* Ground */}
            <rect x="0" y="820" width="1920" height="260" fill="#8B5A2B" stroke={ink} strokeWidth="5" />
          </g>
        );

      // ---- EpicInterior: stone/marble pillars, stained-glass/sky windows, hanging banners ----
      case "EpicInterior": {
        const isCastle = bgTheme === "castle";
        const isMuseum = bgTheme === "museum";
        const isBoardroom = bgTheme === "boardroom";
        const wallFill = isCastle ? "#8B7D6B" : isMuseum ? "#E8E4D9" : isBoardroom ? "#D4C9BD" : "#8B7D6B";
        const pillarFill = isCastle ? "#6B5B4B" : isMuseum ? "#C9C3B4" : isBoardroom ? "#8B7D6B" : "#6B5B4B";
        const bannerColor = isCastle ? "#EF4444" : isMuseum ? "#10B981" : isBoardroom ? "#DC2626" : "#EF4444";
        const windowFill = isCastle ? "#7C3AED" : isMuseum ? "#3B82F6" : isBoardroom ? "#F59E0B" : "#7C3AED";
        return (
          <g>
            {/* Walls */}
            <rect x="0" y="0" width="1920" height="700" fill={wallFill} stroke={ink} strokeWidth="4" />
            {/* Floor */}
            <rect x="0" y="700" width="1920" height="380" fill="#4A3F35" stroke={ink} strokeWidth="4" />
            {/* Marble pillars */}
            {[150, 550, 950, 1350, 1750].map((px, i) => (
              <g key={i}>
                <rect x={px - 30} y="100" width="60" height="500" fill={pillarFill} stroke={ink} strokeWidth="3" />
                <rect x={px - 36} y="80" width="72" height="24" fill={pillarFill} stroke={ink} strokeWidth="2" />
                <rect x={px - 36} y="600" width="72" height="24" fill={pillarFill} stroke={ink} strokeWidth="2" />
              </g>
            ))}
            {/* Stained-glass / sky windows */}
            <rect x="200" y="120" width="260" height="340" fill={windowFill} opacity="0.5" stroke={ink} strokeWidth="4" />
            <rect x="600" y="120" width="260" height="340" fill={windowFill} opacity="0.5" stroke={ink} strokeWidth="4" />
            <rect x="1000" y="120" width="260" height="340" fill={windowFill} opacity="0.5" stroke={ink} strokeWidth="4" />
            <rect x="1400" y="120" width="260" height="340" fill={windowFill} opacity="0.5" stroke={ink} strokeWidth="4" />
            {/* Hanging banners */}
            {[300, 700, 1100, 1500].map((bx, i) => (
              <g key={i}>
                <rect x={bx - 10} y="140" width="20" height="120" fill={INK} />
                <rect x={bx - 50} y="240" width="100" height="40" fill={bannerColor} stroke={ink} strokeWidth="2" />
                {isBoardroom && (
                  <text x={bx} y="265" fontSize="16" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                    EST. 2024
                  </text>
                )}
              </g>
            ))}
            {/* Center dais / table */}
            <rect x={810} y="620" width="300" height="60" fill={isBoardroom ? "#6B5B4B" : "#8B7D6B"} stroke={ink} strokeWidth="3" />
          </g>
        );
      }

      // ---- HighTechLab: dark metallic walls, glowing conduits, background monitors ----
      case "HighTechLab": {
        const conduitGlow = Math.sin(currentFrame / 30) * 0.3 + 0.7;
        return (
          <g>
            {/* Dark metallic walls */}
            <rect x="0" y="0" width="1920" height="1080" fill="#1E293B" stroke={ink} strokeWidth="4" />
            {/* Floor grid */}
            <rect x="0" y="700" width="1920" height="380" fill="#0F172A" stroke="#334155" strokeWidth="2" />
            {[0, 192, 384, 576, 768, 960, 1152, 1344, 1536, 1728].map((gx, i) => (
              <line key={i} x1={gx} y1="700" x2={gx} y2="1080" stroke="#334155" strokeWidth="1" opacity="0.4" />
            ))}
            {/* Glowing conduits */}
            <path d="M200 200 L400 200 L400 400 L600 400 L600 600" fill="none" stroke="#22D3EE" strokeWidth="6" opacity={conduitGlow} />
            <path d="M1400 200 L1200 200 L1200 400 L1000 400 L1000 600" fill="none" stroke="#22D3EE" strokeWidth="6" opacity={conduitGlow} />
            <path d="M800 100 L800 300 L1000 300 L1000 100" fill="none" stroke="#22D3EE" strokeWidth="6" opacity={conduitGlow} />
            {/* Background monitors */}
            <rect x="400" y="150" width="240" height="160" fill="#0B0C10" stroke={ink} strokeWidth="4" />
            <rect x="420" y="170" width="200" height="120" fill="#0F172A" />
            <rect x="440" y="190" width="40" height="30" fill="#22D3EE" opacity="0.8" />
            <rect x="500" y="190" width="40" height="30" fill="#EF4444" opacity="0.8" />
            <rect x="1200" y="150" width="240" height="160" fill="#0B0C10" stroke={ink} strokeWidth="4" />
            <rect x="1220" y="170" width="200" height="120" fill="#0F172A" />
            <rect x="1240" y="190" width="40" height="30" fill="#10B981" opacity="0.8" />
            <rect x="1300" y="190" width="40" height="30" fill="#38BDF8" opacity="0.8" />
            {/* Central console */}
            <rect x="790" y="720" width="340" height="80" fill="#334155" stroke={ink} strokeWidth="4" />
            <rect x="810" y="740" width="100" height="40" fill="#0B0C10" />
            <rect x="930" y="740" width="100" height="40" fill="#0B0C10" />
          </g>
        );
      }

      // ---- CityStreet: day | night | storm lighting ----
      case "CityStreet": {
        const skyFill = lighting === "night" ? "#1E1B4B" : lighting === "storm" ? "#334155" : "#B7D4F5";
        const buildingFill = lighting === "night" ? "#1E293B" : lighting === "storm" ? "#475569" : "#E2E8F0";
        const windowFill = lighting === "night" ? "#FACC15" : lighting === "storm" ? "#64748B" : "#FFFFFF";
        return (
          <g filter="url(#dropShadow)">
            {/* Sky */}
            <rect x="0" y="0" width="1920" height="420" fill={skyFill} />
            {/* Storm clouds */}
            {lighting === "storm" && (
              <g fill="#475569" stroke={INK} strokeWidth="3">
                <ellipse cx={300 + cloudDrift} cy="150" rx="140" ry="60" opacity="0.8" />
                <ellipse cx={900 + cloudDrift2} cy="180" rx="160" ry="70" opacity="0.8" />
                <ellipse cx={1500 + cloudDrift} cy="140" rx="140" ry="60" opacity="0.8" />
              </g>
            )}
            {/* Multi-story buildings with distinct windows, shop awnings, streetlamps */}
            <g>
              {/* Building 1 - BANK */}
              <rect x="0" y="420" width="400" height="380" fill={buildingFill} stroke={ink} strokeWidth="3.5" />
              <rect x="0" y="420" width="400" height="380" fill="url(#stoneTexture)" opacity="0.3" />
              <rect x="20" y="440" width="120" height="20" fill="#FACC15" stroke={ink} strokeWidth="2" />
              <text x="80" y="455" fontSize="13" fill={INK} fontWeight="bold" fontFamily="monospace" textAnchor="middle">BANK</text>
              <rect x="150" y="430" width="40" height="30" fill="#FBBF24" stroke={ink} strokeWidth="2" />
              <rect x="200" y="420" width="80" height="40" fill="#FBBF24" stroke={ink} strokeWidth="2" />
              {/* Windows */}
              {[50, 100, 150, 200].map((wx) => (
                <rect key={wx} x={wx} y="460" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
            </g>
            <g>
              {/* Building 2 - TECH HQ */}
              <rect x="400" y="340" width="300" height="460" fill={buildingFill} stroke={ink} strokeWidth="3.5" />
              <rect x="400" y="340" width="300" height="460" fill="url(#stoneTexture)" opacity="0.3" />
              <rect x="420" y="360" width="140" height="20" fill="#38BDF8" stroke={ink} strokeWidth="2" />
              <text x="490" y="374" fontSize="12" fill={INK} fontWeight="bold" fontFamily="monospace" textAnchor="middle">TECH HQ</text>
              {/* Windows */}
              {[450, 500, 550].map((wx) => (
                <rect key={wx} x={wx} y="380" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
              {[450, 500, 550].map((wx) => (
                <rect key={"w" + wx} x={wx} y="430" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
              {[450, 500, 550].map((wx) => (
                <rect key={"w2" + wx} x={wx} y="480" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
            </g>
            <g>
              {/* Building 3 - NEWS */}
              <rect x="700" y="380" width="400" height="420" fill={buildingFill} stroke={ink} strokeWidth="3.5" />
              <rect x="700" y="380" width="400" height="420" fill="url(#stoneTexture)" opacity="0.3" />
              <rect x="750" y="400" width="160" height="20" fill="#EF4444" stroke={ink} strokeWidth="2" />
              <text x="830" y="414" fontSize="13" fill={INK} fontWeight="bold" fontFamily="monospace" textAnchor="middle">NEWS</text>
              {/* Windows */}
              {[750, 800, 850, 900, 950, 1000].map((wx, i) => (
                <rect key={wx} x={wx} y="400" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
              {[750, 800, 850, 900, 950, 1000].map((wx, i) => (
                <rect key={"w" + wx} x={wx} y="450" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
            </g>
            <g>
              {/* Building 4 - tall */}
              <rect x="1100" y="300" width="250" height="500" fill={buildingFill} stroke={ink} strokeWidth="3.5" />
              <rect x="1100" y="300" width="250" height="500" fill="url(#stoneTexture)" opacity="0.3" />
              {[1150, 1200, 1250, 1300].map((wx) => (
                <rect key={wx} x={wx} y="320" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
              {[1150, 1200, 1250, 1300].map((wx) => (
                <rect key={"w" + wx} x={wx} y="370" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
              {[1150, 1200, 1250, 1300].map((wx) => (
                <rect key={"w2" + wx} x={wx} y="420" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
              {[1150, 1200, 1250, 1300].map((wx) => (
                <rect key={"w3" + wx} x={wx} y="470" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
            </g>
            <g>
              {/* Building 5 */}
              <rect x="1350" y="400" width="450" height="400" fill={buildingFill} stroke={ink} strokeWidth="3.5" />
              <rect x="1350" y="400" width="450" height="400" fill="url(#stoneTexture)" opacity="0.3" />
              {[1400, 1450, 1500, 1550, 1600, 1650, 1700].map((wx) => (
                <rect key={wx} x={wx} y="420" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
              {[1400, 1450, 1500, 1550, 1600, 1650, 1700].map((wx) => (
                <rect key={"w" + wx} x={wx} y="470" width="30" height="40" fill={windowFill} opacity="0.6" />
              ))}
            </g>
            {/* Streetlamps */}
            {[200, 600, 1000, 1400, 1800].map((sx, i) => (
              <g key={i}>
                <rect x={sx} y="100" width="6" height="340" fill="#18181B" />
                <circle cx={sx + 3} cy="100" r="10" fill="#FACC15" />
                <path d={`M${sx + 3} 110 Q${sx + 40} 150 ${sx + 80} 110`} fill="none" stroke="#18181B" strokeWidth="4" strokeLinecap="round" />
              </g>
            ))}
            {/* Sidewalk curbs */}
            <rect x="0" y="800" width="1920" height="20" fill="#334155" stroke={ink} strokeWidth="2" />
            {/* Street */}
            <rect x="0" y="820" width="1920" height="260" fill="#0F172A" stroke={ink} strokeWidth="3.5" />
            {/* Road lines */}
            <line x1="0" y1="940" x2="1920" y2="940" stroke="#FACC15" strokeWidth="4" strokeDasharray="40,40" />
          </g>
        );
      }

      // ---- WorldMap: toggleable day | night | storm + animated map pin callouts ----
      case "WorldMap": {
        const mapBg = lighting === "night" ? "#0F172A" : lighting === "storm" ? "#1E293B" : "#E2E8F0";
        const oceanFill = lighting === "night" ? "#1E293B" : lighting === "storm" ? "#334155" : "#3B82F6";
        const landFill = lighting === "night" ? "#064E3B" : lighting === "storm" ? "#3F6212" : "#10B981";
        const pinPulse = Math.sin(currentFrame / 20) * 0.3 + 0.7;
        return (
          <g>
            {/* Map background */}
            <rect x="0" y="0" width="1920" height="1080" fill={mapBg} />
            {/* Ocean */}
            <ellipse cx="960" cy="540" rx="860" ry="460" fill={oceanFill} />
            {/* Continents (stylized) */}
            <path d="M200 300 Q400 200 600 300 Q800 250 1000 350 Q1200 400 1400 450 Q1600 500 1700 600 Q1650 700 1400 700 Q1100 750 800 700 Q500 720 300 650 Q150 550 200 300 Z" fill={landFill} opacity="0.9" />
            <path d="M900 200 Q1100 150 1300 250 Q1450 350 1400 500 Q1200 450 950 400 Q850 300 900 200 Z" fill={landFill} opacity="0.9" />
            {/* Grid lines */}
            <line x1="0" y1="270" x2="1920" y2="270" stroke={INK} strokeWidth="1" opacity="0.2" />
            <line x1="0" y1="540" x2="1920" y2="540" stroke={INK} strokeWidth="1" opacity="0.2" />
            <line x1="0" y1="810" x2="1920" y2="810" stroke={INK} strokeWidth="1" opacity="0.2" />
            <line x1="480" y1="0" x2="480" y2="1080" stroke={INK} strokeWidth="1" opacity="0.2" />
            <line x1="960" y1="0" x2="960" y2="1080" stroke={INK} strokeWidth="1" opacity="0.2" />
            <line x1="1440" y1="0" x2="1440" y2="1080" stroke={INK} strokeWidth="1" opacity="0.2" />
            {/* Animated map pins */}
            {[400, 1000, 1500].map((mx, i) => {
              const my = 300 + i * 120;
              const pulseR = 12 + pinPulse * 6;
              return (
                <g key={i}>
                  <circle cx={mx} cy={my} r={pulseR} fill="#EF4444" opacity={pinPulse * 0.3} />
                  <circle cx={mx} cy={my} r={6} fill="#EF4444" stroke={INK} strokeWidth="2" />
                  <rect x={mx - 1} y={my - 20} width="2" height="20" fill="#EF4444" />
                  <text x={mx} y={my - 30} fontSize="14" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                    {i === 0 ? "NY" : i === 1 ? "LDN" : "TKY"}
                  </text>
                </g>
              );
            })}
          </g>
        );
      }

      // ---- SpaceAndCosmos: deep_space | orbit_planet | multiverse_rift ----
      case "SpaceAndCosmos": {
        const starField = Array.from({ length: 150 }, (_, i) => {
          const sx = (i * 37) % 1920;
          const sy = (i * 53) % 1080;
          const sz = Math.sin(i) * 0.5 + 0.5;
          const twinkle = Math.sin(currentFrame / 30 + i) * 0.3 + 0.7;
          return <circle key={i} cx={sx} cy={sy} r={sz * 2.5} fill="#FFFFFF" opacity={sz * twinkle} />;
        });
        const nebulaPulse = Math.sin(currentFrame / 40) * 0.3 + 0.7;
        return (
          <g>
            {/* Deep space background */}
            <rect x="0" y="0" width="1920" height="1080" fill="#020617" />
            {/* Dense multi-size starfield */}
            {starField}
            {/* Glowing nebula clouds */}
            <ellipse cx={400} cy={300} rx={260} ry={150} fill="#8B5CF6" opacity={nebulaPulse * 0.18} />
            <ellipse cx={1500} cy={700} rx={300} ry={180} fill="#3B82F6" opacity={nebulaPulse * 0.18} />
            <ellipse cx={960} cy={200} rx={200} ry={100} fill="#FBBF24" opacity={nebulaPulse * 0.12} />
            <ellipse cx={200} cy={850} rx={180} ry={90} fill="#EF4444" opacity={nebulaPulse * 0.1} />
            {/* Detailed planet curvature at the bottom */}
            <ellipse cx={960} cy="950" rx="500" ry="180" fill="#1E293B" opacity="0.95" />
            <ellipse cx={960} cy="940" rx="420" ry="140" fill="#334155" opacity="0.6" />
            <ellipse cx={960} cy="930" rx="360" ry="110" fill="#475569" opacity="0.3" />
            {variant === "orbit_planet" && (
              <>
                {/* Planet */}
                <circle cx={960} cy={540} r="110" fill="#1E293B" stroke={ink} strokeWidth="4" />
                <circle cx={920} cy={500} r="30" fill="#FBBF24" opacity="0.9" />
                {/* Rings */}
                <ellipse cx={960} cy={540} rx="160" ry="45" fill="none" stroke="#FACC15" strokeWidth="4" opacity="0.6" />
              </>
            )}
            {variant === "multiverse_rift" && (
              <>
                {/* Rift portal */}
                <ellipse cx={960} cy={540} rx="120" ry="75" fill="none" stroke="#EF4444" strokeWidth="6" strokeDasharray="20,20" />
                <ellipse cx={960} cy={540} rx="95" ry="50" fill="none" stroke="#FACC15" strokeWidth="4" strokeDasharray="10,10" />
                <circle cx={960} cy={540} r="25" fill="#FFFFFF" opacity={nebulaPulse} />
              </>
            )}
          </g>
        );
      }

      // ---- SciFiAndLabInterior: spaceship_bridge | secret_lab | factory_interior ----
      case "SciFiAndLabInterior": {
        const conduitGlow = Math.sin(currentFrame / 30) * 0.3 + 0.7;
        const isBridge = variant === "spaceship_bridge";
        const isLab = variant === "secret_lab";
        const wallFill = isBridge ? "#0F172A" : isLab ? "#1E293B" : "#334155";
        const accentColor = isBridge ? "#22D3EE" : isLab ? "#10B981" : "#FBBF24";
        return (
          <g filter="url(#dropShadow)">
            {/* Walls */}
            <rect x="0" y="0" width="1920" height="1080" fill={wallFill} stroke={ink} strokeWidth="3.5" />
            <rect x="0" y="0" width="1920" height="1080" fill="url(#stoneTexture)" opacity="0.12" />
            {/* Floor grid */}
            <rect x="0" y="720" width="1920" height="360" fill="#0B0C10" stroke="#334155" strokeWidth="2" />
            {[0, 192, 384, 576, 768, 960, 1152, 1344, 1536, 1728].map((gx, i) => (
              <line key={i} x1={gx} y1="720" x2={gx} y2="1080" stroke="#334155" strokeWidth="1" opacity="0.4" />
            ))}
            {/* Glowing conduits */}
            <path d="M200 200 L400 200 L400 400 L600 400 L600 600" fill="none" stroke={accentColor} strokeWidth="6" opacity={conduitGlow} />
            <path d="M1400 200 L1200 200 L1200 400 L1000 400 L1000 600" fill="none" stroke={accentColor} strokeWidth="6" opacity={conduitGlow} />
            {/* Multi-screen wall monitors with animated waveforms */}
            {[400, 1200].map((mx, i) => (
              <g key={i}>
                <rect x={mx} y="150" width="260" height="180" fill="#1E293B" stroke={ink} strokeWidth="3.5" />
                <rect x={mx + 20} y="170" width="220" height="140" fill="#0F172A" />
                {/* Waveform */}
                <path
                  d={`M${mx + 30} 240 Q${mx + 60} 220 ${mx + 90} 240 T${mx + 150} 240 T${mx + 210} 240`}
                  fill="none"
                  stroke={accentColor}
                  strokeWidth="3"
                  opacity={0.9}
                />
                <rect x={mx + 90} y="190" width="40" height="30" fill={accentColor} opacity="0.9" />
                <rect x={mx + 150} y="190" width="40" height="30" fill="#EF4444" opacity="0.8" />
              </g>
            ))}
            {/* Glowing server racks */}
            {[200, 1500].map((sx, i) => (
              <g key={i}>
                <rect x={sx} y="700" width="140" height="240" fill="#0B0C10" stroke={ink} strokeWidth="3.5" />
                <rect x={sx + 10} y="720" width="120" height="200" fill="#1E293B" />
                {[0, 1, 2, 3, 4].map((r) => (
                  <g key={r}>
                    <rect x={sx + 20} y={730 + r * 40} width="100" height="24" fill="#334155" stroke={ink} strokeWidth="1" />
                    <rect x={sx + 20} y={730 + r * 40} width="12" height="24" fill={accentColor} opacity="0.6" />
                  </g>
                ))}
              </g>
            ))}
            {/* Pipes */}
            <path d="M100 300 L200 300 L200 500 L900 500 L900 700" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
            <path d="M1100 280 L1200 280 L1200 480 L1800 480 L1800 700" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
            {/* Floor reflections */}
            <rect x="600" y="950" width="720" height="40" fill="#1E293B" opacity="0.3" />
            <rect x="620" y="955" width="680" height="10" fill="#22D3EE" opacity="0.15" />
            {/* Control panels */}
            <rect x="400" y="150" width="260" height="180" fill="#1E293B" stroke={ink} strokeWidth="3.5" />
            <rect x="420" y="170" width="220" height="140" fill="#0F172A" />
            <rect x="440" y="190" width="40" height="30" fill={accentColor} opacity="0.9" />
            <rect x="500" y="190" width="40" height="30" fill="#EF4444" opacity="0.8" />
            {/* Bridge window / lab glass */}
            {isBridge && (
              <>
                <rect x="600" y="100" width="720" height="200" fill="#0B0C10" stroke={ink} strokeWidth="3.5" />
                <rect x="620" y="120" width="680" height="160" fill="#1E293B" opacity="0.8" />
                {/* Planet curvature through window */}
                <ellipse cx={940} cy="220" rx="200" ry="120" fill="#1E293B" opacity="0.9" />
                <ellipse cx={940} cy="200" rx="160" ry="90" fill="#22D3EE" opacity="0.15" />
              </>
            )}
            {/* Central console */}
            <rect x="790" y="740" width="340" height="80" fill="#334155" stroke={ink} strokeWidth="3.5" />
            <rect x="810" y="760" width="100" height="40" fill="#0B0C10" />
            <rect x="930" y="760" width="100" height="40" fill="#0B0C10" />
            {/* Lab glass divider */}
            {isLab && (
              <rect x="850" y="200" width="220" height="400" fill="#0B0C10" stroke={ink} strokeWidth="3" opacity="0.6" />
            )}
          </g>
        );
      }

      // ---- VehiclePOV: car_interior_pov | cockpit_pov | train_window ----
      case "VehiclePOV": {
        const scrollX = (currentFrame * 2) % 200; // scrolling exterior
        const bounce = Math.sin(currentFrame / 8) * 2;
        const isCockpit = variant === "cockpit_pov";
        const isTrain = variant === "train_window";
        const dashboardFill = isCockpit ? "#1E293B" : isTrain ? "#334155" : "#0F172A";
        return (
          <g style={{ transform: `translateY(${bounce}px)` }}>
            {/* Dashboard */}
            <rect x="0" y="700" width="1920" height="380" fill={dashboardFill} stroke={ink} strokeWidth="4" />
            {/* Steering wheel / yoke / window frame */}
            {isCockpit && (
              <>
                <ellipse cx={400} cy={820} rx="120" ry="80" fill="none" stroke={ink} strokeWidth="8" />
                <path d="M300 820 L500 820" stroke={ink} strokeWidth="6" />
                <path d="M400 740 L400 900" stroke={ink} strokeWidth="6" />
              </>
            )}
            {isTrain && (
              <>
                <rect x="200" y="100" width="200" height="400" fill={ink} stroke={ink} strokeWidth="6" />
                <rect x="1520" y="100" width="200" height="400" fill={ink} stroke={ink} strokeWidth="6" />
              </>
            )}
            {/* Scrolling exterior scenery */}
            <rect x={-scrollX} y="0" width="1920" height="700" fill="#1E293B" />
            {/* Distant buildings/hills scrolling */}
            <rect x={-scrollX + 100} y="200" width="100" height="200" fill="#475569" opacity="0.8" />
            <rect x={-scrollX + 500} y="150" width="150" height="250" fill="#475569" opacity="0.8" />
            <rect x={-scrollX + 900} y="250" width="120" height="150" fill="#475569" opacity="0.8" />
            <rect x={-scrollX + 1300} y="180" width="180" height="220" fill="#475569" opacity="0.8" />
            <rect x={-scrollX + 1700} y="220" width="140" height="180" fill="#475569" opacity="0.8" />
            {/* Road lines */}
            <line x1={-scrollX} y1="680" x2={-scrollX + 1920} y2="680" stroke="#FACC15" strokeWidth="6" strokeDasharray="60,40" />
          </g>
        );
      }

      // ---- UrbanAndExterior: city_street | building_hq | factory_exterior | ocean_horizon ----
      case "UrbanAndExterior": {
        const isHQ = variant === "building_hq";
        const isFactory = variant === "factory_exterior";
        const isOcean = variant === "ocean_horizon";
        const skyFill = lighting === "night" ? "#1E1B4B" : lighting === "storm" ? "#334155" : lighting === "apocalypse" ? "#7F1D1D" : "#B7D4F5";
        const groundFill = isOcean ? "#0F172A" : lighting === "night" ? "#1E293B" : lighting === "storm" ? "#475569" : "#E2E8F0";
        return (
          <g>
            {/* Sky (extends down to street level so no cream paperTint shows through the gap) */}
            <rect x="0" y="0" width="1920" height="800" fill={skyFill} />
            {/* Storm clouds */}
            {lighting === "storm" && (
              <g fill="#475569" stroke={INK} strokeWidth="3">
                <ellipse cx={300 + cloudDrift} cy="150" rx="140" ry="60" opacity="0.8" />
                <ellipse cx={900 + cloudDrift2} cy="180" rx="160" ry="70" opacity="0.8" />
                <ellipse cx={1500 + cloudDrift} cy="140" rx="140" ry="60" opacity="0.8" />
              </g>
            )}
            {/* Apocalypse embers */}
            {lighting === "apocalypse" && (
              <g fill="#EF4444" opacity={0.6}>
                {[100, 500, 900, 1300, 1700].map((x, i) => (
                  <circle key={i} cx={x + cloudDrift} cy={200 + i * 40} r={8} />
                ))}
              </g>
            )}
            {isOcean ? (
              <>
                {/* Ocean horizon */}
                <rect x="0" y="400" width="1920" height="680" fill="#0F172A" />
                <ellipse cx="960" cy="450" rx="960" ry="200" fill="#1E293B" />
                <ellipse cx="960" cy="500" rx="900" ry="150" fill="#334155" opacity="0.6" />
              </>
            ) : (
              <>
                {/* Buildings */}
                {isHQ ? (
                  <>
                    <rect x="600" y="150" width="720" height="350" fill="#1E293B" stroke={ink} strokeWidth="5" />
                    <rect x="620" y="170" width="680" height="310" fill="#334155" />
                    {/* HQ logo */}
                    <rect x={920} y="280" width="80" height="80" fill="#FACC15" stroke={ink} strokeWidth="4" />
                  </>
                ) : isFactory ? (
                  <>
                    <rect x="200" y="300" width="400" height="200" fill="#475569" stroke={ink} strokeWidth="4" />
                    <rect x="1320" y="250" width="400" height="250" fill="#475569" stroke={ink} strokeWidth="4" />
                    {/* Smokestacks */}
                    <rect x="300" y="100" width="40" height="200" fill="#334155" stroke={ink} strokeWidth="3" />
                    <rect x="1580" y="80" width="40" height="220" fill="#334155" stroke={ink} strokeWidth="3" />
                    {/* Smoke */}
                    <ellipse cx={320} cy="80" rx="40" ry="30" fill="#64748B" opacity="0.5" />
                    <ellipse cx={1600} cy="60" rx="40" ry="30" fill="#64748B" opacity="0.5" />
                  </>
                ) : (
                  <>
                    <rect x="0" y="400" width="400" height="100" fill="#E2E8F0" stroke={ink} strokeWidth="4" />
                    <rect x="400" y="320" width="300" height="180" fill="#E2E8F0" stroke={ink} strokeWidth="4" />
                    <rect x="700" y="360" width="400" height="140" fill="#E2E8F0" stroke={ink} strokeWidth="4" />
                    <rect x="1100" y="280" width="250" height="220" fill="#E2E8F0" stroke={ink} strokeWidth="4" />
                    <rect x="1350" y="400" width="450" height="100" fill="#E2E8F0" stroke={ink} strokeWidth="4" />
                  </>
                )}
                {/* Street */}
                <rect x="0" y="800" width="1920" height="280" fill={groundFill} stroke={ink} strokeWidth="4" />
                <line x1="0" y1="940" x2="1920" y2="940" stroke="#FACC15" strokeWidth="4" strokeDasharray="40,40" />
              </>
            )}
          </g>
        );
      }

      // ---- EpicAndOfficialInterior: castle_throne | boardroom | courtroom_hall ----
      case "EpicAndOfficialInterior": {
        const isThrone = variant === "castle_throne";
        const isBoardroom = variant === "boardroom";
        const isCourt = variant === "courtroom_hall";
        const wallFill = isThrone ? "#8B7D6B" : isBoardroom ? "#D4C9BD" : isCourt ? "#E8E4D9" : "#8B7D6B";
        const bannerColor = isThrone ? "#EF4444" : isBoardroom ? "#DC2626" : isCourt ? "#10B981" : "#EF4444";
        return (
          <g filter="url(#dropShadow)">
            {/* Textured stone/wood walls */}
            <rect x="0" y="0" width="1920" height="700" fill={wallFill} stroke={ink} strokeWidth="3.5" />
            <rect x="0" y="0" width="1920" height="700" fill="url(#stoneTexture)" opacity="0.5" />
            {/* Floor */}
            <rect x="0" y="700" width="1920" height="380" fill="#4A3F35" stroke={ink} strokeWidth="3.5" />
            <rect x="0" y="700" width="1920" height="380" fill="url(#woodTexture)" opacity="0.5" />
            {/* Tall arched windows with light rays */}
            {[200, 700, 1200].map((wx, i) => (
              <g key={i}>
                <path
                  d={`M${wx} 100 Q${wx + 60} 100 ${wx + 120} 100 L${wx + 120} 460 Q${wx + 60} 460 ${wx} 460 Z`}
                  fill="#B7D4F5"
                  opacity="0.45"
                  stroke={ink}
                  strokeWidth="3.5"
                />
                {/* Light rays */}
                <rect x={wx + 55} y="70" width="10" height="30" fill="#FACC15" opacity="0.5" />
                <rect x={wx + 60} y="55" width="40" height="15" fill="#FACC15" opacity="0.5" />
              </g>
            ))}
            {/* Marble pillars */}
            {[150, 550, 950, 1350, 1750].map((px, i) => (
              <g key={i}>
                <rect x={px - 30} y="100" width="60" height="500" fill="#6B5B4B" stroke={ink} strokeWidth="3.5" />
                <rect x={px - 36} y="80" width="72" height="24" fill="#6B5B4B" stroke={ink} strokeWidth="2" />
                <rect x={px - 36} y="600" width="72" height="24" fill="#6B5B4B" stroke={ink} strokeWidth="2" />
                <rect x={px - 28} y="120" width="4" height="460" fill="#A67C52" opacity="0.4" />
              </g>
            ))}
            {/* Hanging banners */}
            {[300, 700, 1100, 1500].map((bx, i) => (
              <g key={i}>
                <rect x={bx - 10} y="140" width="20" height="120" fill={INK} />
                <rect x={bx - 50} y="240" width="100" height="40" fill={bannerColor} stroke={ink} strokeWidth="2" />
                {isBoardroom && (
                  <text x={bx} y="265" fontSize="16" fill="#FFFFFF" fontWeight="bold" fontFamily="monospace" textAnchor="middle">
                    EST. 2024
                  </text>
                )}
              </g>
            ))}
            {/* Bookshelves */}
            {isBoardroom && (
              <g>
                <rect x="80" y="300" width="260" height="380" fill="#6B5B4B" stroke={ink} strokeWidth="3.5" />
                <rect x="80" y="300" width="260" height="380" fill="url(#woodTexture)" opacity="0.6" />
                {[0, 1, 2, 3, 4].map((s) => (
                  <rect key={s} x="96" y={320 + s * 72} width="230" height="6" fill={INK} opacity="0.8" />
                ))}
                <rect x="100" y="310" width="40" height="40" fill="#F5F3E8" stroke={ink} strokeWidth="1" opacity="0.9" />
                <rect x="150" y="320" width="40" height="40" fill="#F5F3E8" stroke={ink} strokeWidth="1" opacity="0.9" />
                <rect x="200" y="330" width="40" height="40" fill="#F5F3E8" stroke={ink} strokeWidth="1" opacity="0.9" />
              </g>
            )}
            {/* Potted plant */}
            {isThrone && (
              <g>
                <rect x="1780" y="620" width="30" height="60" fill="#8B5A2B" stroke={ink} strokeWidth="2" />
                <ellipse cx={1795} cy="600" rx="40" ry="30" fill="#10B981" />
                <ellipse cx={1795} cy="580" rx="44" ry="34" fill="#059669" opacity="0.8" />
              </g>
            )}
            {/* Center dais / table */}
            {isThrone && (
              <g>
                <rect x={810} y="600" width="300" height="100" fill="#8B5A2B" stroke={ink} strokeWidth="4" />
                <rect x={810} y="450" width="40" height="150" fill="#8B5A2B" stroke={ink} strokeWidth="3" />
                <rect x={1070} y="450" width="40" height="150" fill="#8B5A2B" stroke={ink} strokeWidth="3" />
              </g>
            )}
            {isBoardroom && (
              <g>
                <rect x={810} y="620" width="300" height="60" fill="#6B5B4B" stroke={ink} strokeWidth="3.5" />
                <rect x={810} y="620" width="300" height="60" fill="url(#woodTexture)" opacity="0.6" />
                <rect x={900} y="630" width="120" height="40" fill="#F5F3E8" stroke={ink} strokeWidth="1" opacity="0.9" />
              </g>
            )}
            {isCourt && (
              <>
                <rect x={810} y="600" width="300" height="80" fill="#8B5A2B" stroke={ink} strokeWidth="4" />
                <rect x={600} y="500" width="180" height="100" fill="#FFFFFF" stroke={ink} strokeWidth="4" />
                <rect x={1140} y="500" width="180" height="100" fill="#FFFFFF" stroke={ink} strokeWidth="4" />
              </>
            )}
          </g>
        );
      }

      // ---- EverydayRoom: living_room | bedroom_desk | interrogation_room ----
      case "EverydayRoom": {
        const isLiving = variant === "living_room";
        const isBedroom = variant === "bedroom_desk";
        const isInterrogation = variant === "interrogation_room";
        const wallFill = isLiving ? "#E2E8F0" : isBedroom ? "#F5F3E8" : isInterrogation ? "#D4D4D4" : "#E2E8F0";
        return (
          <g>
            {/* Walls */}
            <rect x="0" y="0" width="1920" height="700" fill={wallFill} stroke={ink} strokeWidth="4" />
            {/* Floor */}
            <rect x="0" y="700" width="1920" height="380" fill="#8B5A2B" stroke={ink} strokeWidth="4" />
            {isLiving && (
              <>
                {/* Sofa */}
                <rect x="200" y="620" width="400" height="80" fill="#1E293B" stroke={ink} strokeWidth="4" />
                <rect x="200" y="580" width="400" height="40" fill="#1E293B" stroke={ink} strokeWidth="3" />
                {/* Coffee table */}
                <rect x="550" y="700" width="120" height="60" fill="#8B5A2B" stroke={ink} strokeWidth="4" />
                {/* TV */}
                <rect x="1400" y="450" width="300" height="200" fill="#0B0C10" stroke={ink} strokeWidth="5" />
                <rect x="1420" y="470" width="260" height="160" fill="#1E293B" />
              </>
            )}
            {isBedroom && (
              <>
                {/* Bed */}
                <rect x="1200" y="560" width="600" height="140" fill="#DC2626" stroke={ink} strokeWidth="5" />
                <rect x="1200" y="500" width="600" height="60" fill="#B91C1C" stroke={ink} strokeWidth="4" />
                {/* Nightstand */}
                <rect x="1120" y="620" width="80" height="80" fill="#8B5A2B" stroke={ink} strokeWidth="4" />
                {/* Desk */}
                <rect x="200" y="620" width="500" height="60" fill="#8B5A2B" stroke={ink} strokeWidth="4" />
                <rect x="200" y="560" width="500" height="60" fill="#8B5A2B" stroke={ink} strokeWidth="3" />
                {/* Lamp */}
                <rect x="620" y="540" width="10" height="80" fill={ink} />
                <circle cx={625} cy="540" r="20" fill="#FACC15" />
              </>
            )}
            {isInterrogation && (
              <>
                {/* Table */}
                <rect x="810" y="640" width="300" height="60" fill="#8B5A2B" stroke={ink} strokeWidth="6" />
                {/* Chairs */}
                <rect x="700" y="640" width="60" height="100" fill="#1E293B" stroke={ink} strokeWidth="4" />
                <rect x="1160" y="640" width="60" height="100" fill="#1E293B" stroke={ink} strokeWidth="4" />
                {/* One-way mirror */}
                <rect x="600" y="100" width="720" height="400" fill="#E2E8F0" stroke={ink} strokeWidth="6" />
                <rect x="620" y="120" width="680" height="360" fill="#CBD5E1" opacity="0.6" />
              </>
            )}
          </g>
        );
      }

      default:
        return null;
    }
  };

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 0 }}>
      {/* Full-bleed rich cartoon bgImage with Ken Burns drift (scale 1.0 -> 1.06).
          Uses CSS background-image so a missing asset degrades gracefully instead
          of crashing the Remotion render. */}
      {bgImage && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            backgroundImage: `url(${bgImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center center",
            transform: `scale(${1.0 + 0.06 * sceneProgress(t, durationInFrames)})`,
            transformOrigin: "center center",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />
      )}
      {!bgImage && (
        <div style={{ position: "absolute", inset: 0, background: paperTint, zIndex: 0 }} />
      )}
      {dotGrid}
      {vignette}
      <svg width="1920" height="1080" style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 2 }}>
        <defs>
          <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur in="SourceAlpha" stdDeviation="2" />
            <feOffset dx="1" dy="1" result="offsetblur" />
            <feComponentTransfer>
              <feFuncA type="table" tableValues="0 0.45 0.45 0.45 0.45" />
            </feComponentTransfer>
            <feMerge>
              <feMergeNode />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="stoneTexture" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
            <rect width="40" height="40" fill="none" stroke={ink} strokeWidth="0.5" opacity="0.12" />
            <circle cx="8" cy="8" r="1" fill={ink} opacity="0.1" />
            <circle cx="24" cy="16" r="0.8" fill={ink} opacity="0.08" />
            <circle cx="32" cy="32" r="1.2" fill={ink} opacity="0.1" />
          </pattern>
          <pattern id="woodTexture" x="0" y="0" width="60" height="24" patternUnits="userSpaceOnUse">
            <rect width="60" height="24" fill="none" stroke={ink} strokeWidth="0.5" opacity="0.15" />
            <path d="M0 12 Q30 2 60 12 M2 8 Q30 6 58 8 M5 16 Q30 14 55 16" fill="none" stroke={ink} strokeWidth="1" opacity="0.25" strokeLinecap="round" />
          </pattern>
        </defs>
        {environmentLayer()}
      </svg>
    </div>
  );
};

export default SceneBackdrops;
