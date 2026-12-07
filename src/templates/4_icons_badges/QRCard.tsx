// 4_icons_badges — QR card, CTA badge, highlighter, and icon overlays.
// Configurable via props (skin, color, label, theme) for easy theming.
import React from "react";
import { useCurrentFrame } from "remotion";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle,
  ChevronRight,
  Clock,
  Compass,
  Crown,
  Diamond,
  Eye,
  Film,
  Globe,
  Hammer,
  Heart,
  Home,
  Layout,
  Lightbulb,
  Lock,
  MapPin,
  Mic,
  Monitor,
  Award,
  Brain,
  Bug,
  Building2,
  Bus,
  Cake,
  Camera,
  Car,
  Cast,
  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Clock2,
  Cloud,
  CloudMoon,
  Code,
  Coffee,
  Columns,
  Command,
  Copy,
  Copyright,
  CornerLeftUp,
  CornerRightUp,
  CornerDownLeft,
  CornerDownRight,
  Cpu,
  CreditCard,
  Croissant,
  Database,
  Delete,
  Disc,
  Divide,
  DollarSign,
  Download,
  Droplet,
  Edit,
  Edit3,
  ExternalLink,
  EyeOff,
  FastForward,
  Feather,
  File,
  Filter,
  Flag,
  Folder,
  Gift,
  GitBranch,
  GitCommit,
  GitMerge,
  GitPullRequest,
  GraduationCap,
  Grid,
  HardDrive,
  Hash,
  Headphones,
  HelpCircle,
  Hexagon,
  History,
  Image,
  Inbox,
  Info,
  Key,
  LifeBuoy,
  Link,
  List,
  Loader,
  LogIn,
  LogOut,
  Mail,
  Map,
  Maximize,
  Maximize2,
  Menu,
  MessageCircle,
  MessageSquare,
  Minimize,
  Minimize2,
  Minus,
  Moon,
  MoreHorizontal,
  MoreVertical,
  Move,
  Music,
  Navigation,
  Navigation2,
  Network,
  Octagon,
  Option,
  Package,
  Paperclip,
  Pause,
  PauseCircle,
  PenTool,
  Percent,
  Phone,
  PhoneCall,
  PieChart,
  PiggyBank,
  Pin,
  Pipette,
  Plane,
  Play,
  PlayCircle,
  Plus,
  PlusCircle,
  Podcast,
  Pointer,
  Power,
  Presentation,
  Printer,
  RefreshCcw,
  RefreshCw,
  Regex,
  Repeat,
  Rewind,
  RotateCcw,
  RotateCw,
  Rss,
  Save,
  Search,
  Send,
  Server,
  Settings,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Shuffle,
  Sidebar,
  SkipBack,
  SkipForward,
  Slash,
  Sliders,
  Smartphone,
  Smile,
  Speaker,
  Star,
  StarHalf,
  StopCircle,
  StretchHorizontal,
  StretchVertical,
  Sun,
  Sunrise,
  Sunset,
  Table,
  Tablet,
  Tag,
  Target,
  Tent,
  Terminal,
  Thermometer,
  ThumbsDown,
  ThumbsUp,
  Ticket,
  Timer,
  ToggleLeft,
  ToggleRight,
  Trash2,
  Trash,
  TreePine,
  Triangle,
  Trophy,
  Truck,
  Tv,
  Type,
  Umbrella,
  Underline,
  Undo,
  Unlink,
  Unlock,
  Upload,
  User,
  UserCheck,
  UserCircle,
  UserMinus,
  UserPlus,
  UserX,
  Users,
  Video,
  VideoOff,
  View,
  Voicemail,
  Volume,
  Volume1,
  Volume2,
  VolumeX,
  Wallet,
  Watch,
  Wifi,
  Wind,
  WrapText,
  Wrench,
  X,
  Zap,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

const INK = "#18181B";
const GREEN = "#10B981";

// Icon registry: maps icon name to lucide-react component
const LUCIDE_ICONS: Record<string, React.ComponentType<any>> = {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle,
  ChevronRight,
  Clock,

  Compass,
  Crown,
  Diamond,
  Eye,
  Film,
  Globe,
  Hammer,
  Heart,
  Home,
  Layout,
  Lightbulb,
  Lock,
  MapPin,
  Mic,
  Monitor,
  Award,
  Brain,
  Bug,
  Building2,
  Bus,
  Cake,
  Camera,
  Car,
  Cast,

  CheckCheck,
  CheckCircle2,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Clock2,
  Cloud,
  CloudMoon,
  Code,
  Coffee,
  Columns,
  Command,

  Copy,
  Copyright,
  CornerLeftUp,
  CornerRightUp,
  CornerDownLeft,
  CornerDownRight,
  Cpu,
  CreditCard,
  Croissant,

  Database,
  Delete,

  Disc,
  Divide,
  DollarSign,
  Download,
  Droplet,
  Edit,
  Edit3,
  ExternalLink,
  EyeOff,

  FastForward,
  Feather,
  File,

  Filter,
  Flag,
  Folder,
  Gift,
  GitBranch,
  GitCommit,
  GitMerge,
  GitPullRequest,

  GraduationCap,
  Grid,
  HardDrive,
  Hash,
  Headphones,

  HelpCircle,
  Hexagon,
  History,

  Image,
  Inbox,
  Info,

  Key,

  LifeBuoy,
  Link,

  List,
  Loader,

  LogIn,
  LogOut,
  Mail,
  Map,

  Maximize,
  Maximize2,
  Menu,
  MessageCircle,
  MessageSquare,

  Minimize,
  Minimize2,
  Minus,

  Moon,
  MoreHorizontal,
  MoreVertical,
  Move,
  Music,
  Navigation,
  Navigation2,
  Network,
  Octagon,
  Option,

  Package,
  Paperclip,
  Pause,
  PauseCircle,
  PenTool,
  Percent,
  Phone,
  PhoneCall,
  PieChart,
  PiggyBank,
  Pin,

  Pipette,
  Plane,
  Play,
  PlayCircle,
  Plus,
  PlusCircle,

  Podcast,
  Pointer,
  Power,
  Presentation,
  Printer,
  RefreshCcw,
  RefreshCw,
  Regex,
  Repeat,
  Rewind,

  RotateCcw,
  RotateCw,
  Rss,
  Save,
  Search,
  Send,
  Server,
  Settings,
  Share2,
  Shield,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
  Shirt,
  ShoppingBag,
  ShoppingCart,
  Shuffle,
  Sidebar,
  SkipBack,
  SkipForward,
  Slash,
  Sliders,
  Smartphone,
  Smile,
  Speaker,
  Star,
  StarHalf,
  StopCircle,
  StretchHorizontal,
  StretchVertical,

  Sun,
  Sunrise,
  Sunset,
  Table,
  Tablet,
  Tag,
  Target,
  Tent,
  Terminal,
  Thermometer,
  ThumbsDown,
  ThumbsUp,
  Ticket,
  Timer,
  ToggleLeft,
  ToggleRight,

  Trash2,
  Trash,
  TreePine,
  Triangle,
  Trophy,
  Truck,
  Tv,

  Type,
  Umbrella,
  Underline,
  Undo,
  Unlink,
  Unlock,
  Upload,
  User,
  UserCheck,
  UserCircle,
  UserMinus,
  UserPlus,
  UserX,
  Users,
  Video,
  VideoOff,
  View,
  Voicemail,
  Volume,
  Volume1,
  Volume2,
  VolumeX,
  Wallet,
  Watch,
  Wifi,
  Wind,
  WrapText,
  Wrench,
  X,

  Zap,
  ZoomIn,
  ZoomOut,
};

// Thick-bordered white QR card on the right side of dark #0F172A scenes.
// Parent supplies the QR code canvas and any inner content via children.
export type QRCardProps = {
  headline: string;
  cta: string;
  cardWidth?: number;
  cardHeight?: number;
  cardLeft?: number;
  cardTop?: number;
  borderColor?: string;
  shadowColor?: string;
  textColor?: string;
};

export const QRCard = ({
  headline,
  cta,
  cardWidth = 720,
  cardHeight = 600,
  cardLeft = 960,
  cardTop = 240,
  borderColor = INK,
  shadowColor = GREEN,
  textColor = INK,
  children,
}: QRCardProps & { children?: React.ReactNode }) => (
  <div
    style={{
      position: "absolute",
      left: cardLeft,
      top: cardTop,
      width: cardWidth,
      height: cardHeight,
      background: "#FFFFFF",
      border: `5px solid ${borderColor}`,
      boxShadow: "10px 10px 0px " + shadowColor,
      overflow: "hidden",
      borderRadius: 8,
      zIndex: 10,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: 40,
    }}
  >
    <div
      style={{
        fontSize: 34,
        color: textColor,
        fontWeight: 900,
        fontFamily: "Georgia, serif",
        textAlign: "center",
        marginBottom: 24,
      }}
    >
      {headline}
    </div>
    {children}
    <div
      style={{
        marginTop: 32,
        background: shadowColor,
        color: "#FFFFFF",
        fontSize: 24,
        fontWeight: 900,
        fontFamily: "Georgia, serif",
        padding: "14px 48px",
        borderRadius: 9999,
        boxShadow: "6px 6px 0px " + borderColor,
      }}
    >
      {cta}
    </div>
  </div>
);

// Amber highlighter swipe behind hero numbers (from FinanceWidgets)
export type HighlighterSwipeProps = {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  color?: string;
  opacity?: number;
  zIndex?: number;
};

export const HighlighterSwipe = ({
  x = 40,
  y = 40,
  width = 760,
  height = 70,
  color = "#FBBF24",
  opacity = 0.95,
  zIndex = 0,
}: HighlighterSwipeProps) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: y,
      width,
      height,
      background: color,
      opacity,
      pointerEvents: "none",
      zIndex,
    }}
  />
);

// ---- SpeechThoughtBubble: speech or thought bubble with configurable tail ----
export type SpeechThoughtBubbleProps = {
  x?: number;
  y?: number;
  text: string;
  type?: "speech" | "thought";
  bubbleColor?: string;
  textColor?: string;
  fontSize?: number;
  tailDirection?: "up" | "down" | "left" | "right";
};

export const SpeechThoughtBubble = ({
  x = 500,
  y = 300,
  text,
  type = "speech",
  bubbleColor = "#FFFFFF",
  textColor = INK,
  fontSize = 24,
  tailDirection = "down",
}: SpeechThoughtBubbleProps) => {
  const pad = 16;
  const approxWidth = Math.max(120, text.length * (fontSize * 0.6) + pad * 2);
  const height = fontSize + pad * 2;
  const cx = x;
  const cy = y;

  const thoughtBubbles = type === "thought" ? (
    <>
      <circle cx={cx - 20} cy={cy - 30} r="6" fill={bubbleColor} stroke={INK} strokeWidth="2" />
      <circle cx={cx - 10} cy={cy - 22} r="4" fill={bubbleColor} stroke={INK} strokeWidth="2" />
      <circle cx={cx - 4} cy={cy - 16} r="3" fill={bubbleColor} stroke={INK} strokeWidth="2" />
    </>
  ) : null;

  return (
    <g transform={`translate(${cx - approxWidth / 2}, ${cy - height})`}>
      {thoughtBubbles}
      <rect
        x="0"
        y="0"
        width={approxWidth}
        height={height}
        fill={bubbleColor}
        stroke={INK}
        strokeWidth="3"
        rx={12}
      />
      {/* Tail */}
      {tailDirection === "down" && (
        <path d={`M${approxWidth / 2 - 12} ${height} L${approxWidth / 2} ${height + 16} L${approxWidth / 2 + 12} ${height} Z`} fill={bubbleColor} stroke={INK} strokeWidth="3" />
      )}
      {tailDirection === "up" && (
        <path d={`M${approxWidth / 2 - 12} 0 L${approxWidth / 2} -16 L${approxWidth / 2 + 12} 0 Z`} fill={bubbleColor} stroke={INK} strokeWidth="3" />
      )}
      {/* Text */}
      <text
        x={pad}
        y={pad + fontSize * 0.7}
        fill={textColor}
        fontSize={fontSize}
        fontWeight="600"
        fontFamily="Georgia, serif"
        textAnchor="start"
        dominantBaseline="middle"
      >
        {text}
      </text>
    </g>
  );
};

// ---- VersusBadge: "VS" clash graphic for face-offs ----
export type VersusBadgeProps = {
  x?: number;
  y?: number;
  size?: number;
  color?: string;
  textColor?: string;
};

export const VersusBadge = ({
  x = 960,
  y = 400,
  size = 140,
  color = "#EF4444",
  textColor = "#FFFFFF",
}: VersusBadgeProps) => {
  const r = size / 2;
  return (
    <g transform={`translate(${x - r}, ${y - r})`}>
      {/* Outer circle */}
      <circle cx={r} cy={r} r={r} fill={color} stroke={INK} strokeWidth="4" />
      {/* Inner ring */}
      <circle cx={r} cy={r} r={r * 0.7} fill="none" stroke="#FFFFFF" strokeWidth="2" opacity="0.5" />
      {/* VS text */}
      <text
        x={r}
        y={r + size * 0.1}
        fill={textColor}
        fontSize={size * 0.565}
        fontWeight="900"
        fontFamily="Georgia, serif"
        textAnchor="middle"
        dominantBaseline="middle"
      >
        VS
      </text>
      {/* Clash spark lines */}
      <path d={`M${r - size * 0.35} ${r} L${r + size * 0.35} ${r}`} stroke="#FFFFFF" strokeWidth="3" opacity="0.7" />
      <path d={`M${r} ${r - size * 0.25} L${r} ${r + size * 0.25}`} stroke="#FFFFFF" strokeWidth="3" opacity="0.7" />
    </g>
  );
};

// ---- ReactionBadge: !, ?, sweat drop, anger mark ----
export type ReactionBadgeProps = {
  x?: number;
  y?: number;
  type?: "exclamation" | "question" | "sweat" | "anger";
  size?: number;
  color?: string;
};

export const ReactionBadge = ({
  x = 900,
  y = 100,
  type = "exclamation",
  size = 48,
  color = "#EF4444",
}: ReactionBadgeProps) => {
  return (
    <g transform={`translate(${x - size / 2}, ${y - size / 2})`}>
      {/* Badge background */}
      <rect x="0" y="0" width={size} height={size} fill="#FFFFFF" stroke={INK} strokeWidth="3" rx={size / 4} />
      {/* Symbol */}
      {type === "exclamation" && (
        <text x={size / 2} y={size * 0.6} fill={color} fontSize={size * 0.7} fontWeight="900" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">
          !
        </text>
      )}
      {type === "question" && (
        <text x={size / 2} y={size * 0.6} fill={color} fontSize={size * 0.7} fontWeight="900" fontFamily="Georgia, serif" textAnchor="middle" dominantBaseline="middle">
          ?
        </text>
      )}
      {type === "sweat" && (
        <ellipse cx={size / 2} cy={size * 0.55} rx={size * 0.12} ry={size * 0.22} fill="#38BDF8" stroke={INK} strokeWidth="2" />
      )}
      {type === "anger" && (
        <>
          <path d={`M${size * 0.25} ${size * 0.25} L${size * 0.35} ${size * 0.45}`} stroke={color} strokeWidth="4" strokeLinecap="round" />
          <path d={`M${size * 0.35} ${size * 0.25} L${size * 0.25} ${size * 0.45}`} stroke={color} strokeWidth="4" strokeLinecap="round" />
          <path d={`M${size * 0.65} ${size * 0.25} L${size * 0.75} ${size * 0.45}`} stroke={color} strokeWidth="4" strokeLinecap="round" />
          <path d={`M${size * 0.75} ${size * 0.25} L${size * 0.65} ${size * 0.45}`} stroke={color} strokeWidth="4" strokeLinecap="round" />
        </>
      )}
    </g>
  );
};

// ---- HandGlowAura: animated glowing aura around a hand position ----
export type HandGlowAuraProps = {
  x?: number;
  y?: number;
  color?: string;
  size?: number;
  pulse?: boolean;
};

export const HandGlowAura = ({
  x = 500,
  y = 400,
  color = "#FACC15",
  size = 32,
  pulse = true,
}: HandGlowAuraProps) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame;
  const pulseVal = pulse ? Math.sin(t / 12) * 0.3 + 0.7 : 1.0;
  const r = size * pulseVal;
  return (
    <g transform={`translate(${x - r / 2}, ${y - r / 2})`}>
      <circle cx={r / 2} cy={r / 2} r={r / 2} fill={color} opacity={pulseVal * 0.4} />
      <circle cx={r / 2} cy={r / 2} r={r / 4} fill={color} opacity={pulseVal * 0.8} />
      <circle cx={r / 2} cy={r / 2} r={r / 8} fill="#FFFFFF" opacity={pulseVal} />
    </g>
  );
};

// ---- UniversalIconBadge: renders large, bold lucide-react icons inside thick-bordered comic badges ----
// Styles: "comic_circle" | "floating_glow" | "stamp"
export type UniversalIconBadgeProps = {
  x?: number;
  y?: number;
  name: string; // lucide-react icon name (e.g. "Heart", "Shield", "Zap")
  size?: number; // badge circle size (default 116)
  iconSize?: number; // inner lucide icon size (default 72)
  color?: string; // icon fill color
  inkColor?: string; // outline color
  bgColor?: string; // badge background color
  style?: "comic_circle" | "floating_glow" | "stamp";
  pulse?: boolean;
};

// Spring pop-in: 0.7 -> 1.0 over ~8 frames
const badgePopIn = (t: number) => {
  if (t < 0) return 0;
  const spring = Math.min(1, t / 8);
  return 0.7 + 0.3 * Math.sin(spring * (Math.PI / 2));
};

export const UniversalIconBadge = ({
  x = 960,
  y = 540,
  name = "Heart",
  size = 116, // large bold icon badge (116px circle)
  iconSize = 72, // inner lucide-react icon size
  color = "#FACC15",
  inkColor = INK,
  bgColor = "#FFFFFF",
  style = "comic_circle",
  pulse = true,
}: UniversalIconBadgeProps) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame;
  const pulseVal = pulse ? Math.sin(t / 12) * 0.3 + 0.7 : 1.0;
  const Icon = LUCIDE_ICONS[name] || LUCIDE_ICONS.Heart;
  const badgeSize = style === "stamp" ? size * 1.1 : size;
  const r = badgeSize / 2;
  const glowR = badgeSize * pulseVal;
  const pop = badgePopIn(t);

  return (
    <g
      transform={`translate(${x - r}, ${y - r}) scale(${pop})`}
      style={{ transformOrigin: "center center" }}
    >
      {style === "comic_circle" && (
        <>
          {/* Outer comic circle (112px thick-bordered badge) */}
          <circle cx={r} cy={r} r={r} fill={bgColor} stroke={inkColor} strokeWidth="4" />
          {/* Inner accent ring */}
          <circle cx={r} cy={r} r={r * 0.85} fill="none" stroke={color} strokeWidth="3" opacity="0.6" />
        </>
      )}
      {style === "floating_glow" && (
        <>
          {/* Glowing aura */}
          <circle cx={r} cy={r} r={glowR * 0.6} fill={color} opacity={pulseVal * 0.3} />
          <circle cx={r} cy={r} r={glowR * 0.3} fill={color} opacity={pulseVal * 0.6} />
          {/* Inner badge */}
          <circle cx={r} cy={r} r={r * 0.9} fill={bgColor} stroke={inkColor} strokeWidth="3" />
        </>
      )}
      {style === "stamp" && (
        <>
          {/* Stamp border with rounded corners */}
          <rect
            x="0"
            y="0"
            width={badgeSize}
            height={badgeSize}
            rx={badgeSize * 0.15}
            fill={bgColor}
            stroke={inkColor}
            strokeWidth="6"
          />
          {/* Inner stamp fill */}
          <rect
            x={badgeSize * 0.1}
            y={badgeSize * 0.1}
            width={badgeSize * 0.8}
            height={badgeSize * 0.8}
            rx={badgeSize * 0.1}
            fill="none"
            stroke={color}
            strokeWidth="2"
            strokeDasharray="10,10"
          />
        </>
      )}
      {/* The lucide-react icon centered */}
      <Icon
        cx={r}
        cy={r}
        size={iconSize}
        color={color}
        stroke={inkColor}
        strokeWidth={2}
        fill="none"
      />
    </g>
  );
};

// ---- PriceTagBadge: angled price/tag callout (tilted -4deg, thick ink border, bold uppercase text) ----
export type PriceTagBadgeProps = {
  x?: number;
  y?: number;
  left?: number; // top-left corner position (overrides center x/y)
  top?: number; // top-left corner position (overrides center x/y)
  text: string; // e.g. "$40 TRILLION", "CLASSIFIED", "CRITICAL"
  size?: number;
  fontSize?: number; // explicit font size (SafePriceTagBadge auto-scales this)
  color?: string;
  textColor?: string;
  rotate?: number;
};

export const PriceTagBadge = ({
  x = 960,
  y = 540,
  left,
  top,
  text = "$0",
  size = 200,
  fontSize,
  color = "#FACC15",
  textColor = "#18181B",
  rotate = -4,
}: PriceTagBadgeProps) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame;
  const pop = badgePopIn(t);
  const r = size / 2;
  const tx = left != null ? left : x - r;
  const ty = top != null ? top : y - r;
  const origin = left != null || top != null ? "top left" : "center center";

  return (
    <g
      transform={`translate(${tx}, ${ty}) rotate(${rotate}deg) scale(${pop})`}
      style={{ transformOrigin: origin }}
    >
      {/* Tag background (angled rectangle) */}
      <rect
        x="0"
        y="0"
        width={size}
        height={size * 0.5}
        rx={size * 0.08}
        fill={color}
        stroke={INK}
        strokeWidth="5"
      />
      {/* Tag point (ribbon cut) */}
      <path
        d={`M${size * 0.55} ${size * 0.5} L${size * 0.75} ${size * 0.3} L${size * 0.55} ${size * 0.1} Z`}
        fill={color}
        stroke={INK}
        strokeWidth="3"
      />
      {/* Bold uppercase text — left-aligned with safe padding so it never clips the left viewport edge */}
      <text
        x={size * 0.12}
        y={size * 0.34}
        fill={textColor}
        fontSize={fontSize ?? size * 0.22}
        fontWeight="900"
        fontFamily="Georgia, serif"
        textAnchor="start"
        letterSpacing="1"
      >
        {text}
      </text>
    </g>
  );
};

// ---- RubberStamp: slamming red stamp (DENIED / EXPOSED / TOP SECRET) ----
export type RubberStampProps = {
  x?: number;
  y?: number;
  left?: number; // top-left corner position (overrides center x/y)
  top?: number; // top-left corner position (overrides center x/y)
  text: string; // e.g. "DENIED", "EXPOSED", "TOP SECRET"
  size?: number;
  color?: string; // stamp ink color
  textColor?: string;
  rotate?: number;
  slam?: boolean; // animate a quick slam scale on entry
};

// Spring slam: small -> 1.0 over 10 frames
const stampSlam = (t: number) => {
  if (t < 0) return 0;
  const phase = Math.min(1, t / 10);
  return 0.5 + 0.6 * Math.sin(phase * (Math.PI / 2));
};

export const RubberStamp = ({
  x = 960,
  y = 540,
  left,
  top,
  text = "STAMP",
  size = 260,
  color = "#EF4444",
  textColor = "#FFFFFF",
  rotate = -6,
  slam = true,
}: RubberStampProps) => {
  const currentFrame = useCurrentFrame();
  const t = currentFrame;
  const pop = slam ? stampSlam(t) : badgePopIn(t);
  const r = size / 2;
  const tx = left != null ? left : x - r;
  const ty = top != null ? top : y - r;
  const origin = left != null || top != null ? "top left" : "center center";

  return (
    <g
      transform={`translate(${tx}, ${ty}) rotate(${rotate}deg) scale(${pop})`}
      style={{ transformOrigin: origin }}
    >
      {/* Outer thick ink border */}
      <rect
        x="0"
        y="0"
        width={size}
        height={size * 0.62}
        rx={size * 0.12}
        fill={color}
        stroke={INK}
        strokeWidth="7"
      />
      {/* Inner dashed border for stamp texture */}
      <rect
        x={size * 0.08}
        y={size * 0.08}
        width={size * 0.84}
        height={size * 0.46}
        rx={size * 0.08}
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="2"
        strokeDasharray="12,12"
        opacity="0.9"
      />
      {/* Bold centered stamp text */}
      <text
        x={size * 0.5}
        y={size * 0.34}
        fill={textColor}
        fontSize={size * 0.28}
        fontWeight="900"
        fontFamily="Georgia, serif"
        textAnchor="middle"
        letterSpacing="2"
      >
        {text}
      </text>
    </g>
  );
};
