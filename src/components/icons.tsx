import type { SVGProps } from "react";

const base: SVGProps<SVGSVGElement> = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
};

export const Icon = {
  Home: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M3 11l9-8 9 8" /><path d="M5 10v10h14V10" /></svg>
  ),
  Briefcase: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" /></svg>
  ),
  Users: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><circle cx="9" cy="8" r="3" /><path d="M2 21c0-3.9 3.1-7 7-7s7 3.1 7 7" /><circle cx="17" cy="6" r="2.5" /><path d="M22 19c0-2.8-2-5-5-5" /></svg>
  ),
  Building: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><rect x="4" y="3" width="16" height="18" rx="1" /><path d="M9 7h2M13 7h2M9 11h2M13 11h2M9 15h2M13 15h2M10 21v-3h4v3" /></svg>
  ),
  Calendar: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M16 3v4M8 3v4M3 11h18" /></svg>
  ),
  Clock: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
  ),
  Bell: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M6 8a6 6 0 1 1 12 0v4l2 3H4l2-3V8z" /><path d="M10 19a2 2 0 0 0 4 0" /></svg>
  ),
  Chat: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M21 12a8 8 0 1 1-3-6.2L21 4l-1 3.5A8 8 0 0 1 21 12z" /></svg>
  ),
  Dollar: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M12 3v18" /><path d="M17 7H9.5a2.5 2.5 0 0 0 0 5h5a2.5 2.5 0 0 1 0 5H7" /></svg>
  ),
  Doc: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><path d="M14 3v5h5" /></svg>
  ),
  Shield: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M12 3l8 3v5c0 5-3.5 9-8 10-4.5-1-8-5-8-10V6l8-3z" /></svg>
  ),
  Check: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M5 12l5 5 9-11" /></svg>
  ),
  X: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M6 6l12 12M18 6L6 18" /></svg>
  ),
  Plus: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M12 5v14M5 12h14" /></svg>
  ),
  Search: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></svg>
  ),
  Filter: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M3 5h18l-7 9v6l-4-2v-4z" /></svg>
  ),
  Settings: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.4.8a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.5a7 7 0 0 0-2 1.2L5 6 3 9.4l2 1.4a7 7 0 0 0 0 2.4l-2 1.4 2 3.4 2.5-.8a7 7 0 0 0 2 1.2L10 21h4l.5-2.6a7 7 0 0 0 2-1.2l2.4.8 2-3.4-2-1.5c.1-.4.1-.8.1-1.1z" /></svg>
  ),
  Star: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M12 3l2.9 6 6.6.6-5 4.5 1.5 6.5L12 17l-6 3.5L7.5 14 2.5 9.6l6.6-.6z" /></svg>
  ),
  StarFill: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p} fill="currentColor"><path d="M12 3l2.9 6 6.6.6-5 4.5 1.5 6.5L12 17l-6 3.5L7.5 14 2.5 9.6l6.6-.6z" /></svg>
  ),
  Phone: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M5 4h4l2 5-3 1.5a11 11 0 0 0 5.5 5.5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" /></svg>
  ),
  Upload: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M12 3v12" /><path d="M7 8l5-5 5 5" /><path d="M5 21h14" /></svg>
  ),
  Power: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M12 3v9" /><path d="M5.5 7.5a8 8 0 1 0 13 0" /></svg>
  ),
  Logo: (p: SVGProps<SVGSVGElement>) => (
    <svg width={28} height={28} viewBox="0 0 32 32" fill="none" {...p}>
      <rect width="32" height="32" rx="7" fill="#1a5af5" />
      <path d="M9 9h7a5 5 0 0 1 0 10h-3v4H9V9zm4 7h3a2 2 0 0 0 0-4h-3v4zm10-7h-2v14h2V19c4 0 6-1.8 6-5s-2-5-6-5z" fill="#fff" />
    </svg>
  ),
  Spark: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6" /></svg>
  ),
  Bolt: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z" /></svg>
  ),
  PlayCircle: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><circle cx="12" cy="12" r="9" /><path d="M10 9l5 3-5 3z" fill="currentColor" /></svg>
  ),
  ChevronRight: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M9 6l6 6-6 6" /></svg>
  ),
  ChevronLeft: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M15 6l-6 6 6 6" /></svg>
  ),
  Pin: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M12 21s7-7 7-12a7 7 0 0 0-14 0c0 5 7 12 7 12z" /><circle cx="12" cy="9" r="2.5" /></svg>
  ),
  Refresh: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M21 12a9 9 0 1 1-3-6.7" /><path d="M21 3v6h-6" /></svg>
  ),
  Trash: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M4 7h16" /><path d="M10 11v6M14 11v6" /><path d="M6 7l1 13a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-13" /><path d="M9 7V4h6v3" /></svg>
  ),
  Edit: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M12 20h9" /><path d="M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z" /></svg>
  ),
  Heart: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M20 8.5a5.5 5.5 0 0 0-9.5-3.8L12 4l-.5-1A5.5 5.5 0 1 0 4 8.5c0 4 4 7.5 8 11 4-3.5 8-7 8-11z" /></svg>
  ),
  Send: (p: SVGProps<SVGSVGElement>) => (
    <svg {...base} {...p}><path d="M21 3L3 11l8 3 3 8 7-19z" /></svg>
  ),
};
