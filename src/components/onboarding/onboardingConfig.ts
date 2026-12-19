import React from 'react';
import {
  Compass,
  BookOpen,
  Globe2,
  BarChart3,
  TreeDeciduous,
} from 'lucide-react';
import type { CanonicalNavTab } from '../NavigationDrawer';

export interface OnboardingScreenDef {
  id: number;
  stageNumber: string;
  stageBadge: string;
  header: string;
  body: string;
  artTheme: 'history' | 'economy' | 'future';
  regionFocus: string;
  primaryTone: string;
  secondaryTone: string;
  fullscreenBackdrop: string;
  cardBg: string;
  cardBorder: string;
  headerColor: string;
  bodyColor: string;
  accentBadgeBg: string;
  accentBadgeBorder: string;
  accentBadgeText: string;
  actionBtnBg: string;
  actionBtnBorder: string;
  actionBtnText: string;
  actionBtnHover: string;
}

// Quiet, calm, warm & inviting light palette with UN GeoScheme tonal variations
export const ONBOARDING_SCREENS: OnboardingScreenDef[] = [
  {
    id: 1,
    stageNumber: '01',
    stageBadge: 'Screen 1: The Foundation (History & Heritage)',
    header: 'Discover the Diaspora',
    body: 'Welcome to Afriata, a curated gateway honoring the Atlantic Ethnic Explorer. Immerse yourself in the profound histories, resilience, and interconnected heritages that bridge Europe, Africa, and the Americas.',
    artTheme: 'history',
    regionFocus: 'Eastern & Northern Africa Tonal Axis',
    primaryTone: '#b47b4d',
    secondaryTone: '#d4a373',
    fullscreenBackdrop: 'from-parchment-cream via-parchment-sepia to-stone-200 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-800',
    cardBg: 'bg-parchment/95 dark:bg-zinc-900/95',
    cardBorder: 'border-amber-200/80 dark:border-amber-800/60',
    headerColor: 'text-stone-900 dark:text-zinc-50',
    bodyColor: 'text-stone-700 dark:text-zinc-300',
    accentBadgeBg: 'bg-amber-50 dark:bg-amber-950/70',
    accentBadgeBorder: 'border-amber-200 dark:border-amber-800/70',
    accentBadgeText: 'text-amber-900 dark:text-amber-200',
    actionBtnBg: 'bg-amber-700 dark:bg-amber-600',
    actionBtnBorder: 'border-amber-800/40 dark:border-amber-500/40',
    actionBtnText: 'text-white',
    actionBtnHover: 'hover:bg-amber-800 dark:hover:bg-amber-500 shadow-sm'
  },
  {
    id: 2,
    stageNumber: '02',
    stageBadge: 'Screen 2: The Evolution (Socioeconomic Reality)',
    header: 'Shaping Development',
    body: 'Engage deeply with the complex socioeconomic forces, structural realities, and local innovations defining the continent today. Move beyond single narratives to understand Africa’s true economic landscape.',
    artTheme: 'economy',
    regionFocus: 'Western & Southern Africa Tonal Axis',
    primaryTone: '#4a7c59',
    secondaryTone: '#6b9e7c',
    fullscreenBackdrop: 'from-emerald-50/70 via-stone-50 to-emerald-100/50 dark:from-zinc-950 dark:via-emerald-950/30 dark:to-zinc-900',
    cardBg: 'bg-emerald-50/80 dark:bg-zinc-900/95',
    cardBorder: 'border-emerald-200/80 dark:border-emerald-800/60',
    headerColor: 'text-stone-900 dark:text-zinc-50',
    bodyColor: 'text-stone-700 dark:text-zinc-300',
    accentBadgeBg: 'bg-emerald-50 dark:bg-emerald-950/70',
    accentBadgeBorder: 'border-emerald-200 dark:border-emerald-800/70',
    accentBadgeText: 'text-emerald-900 dark:text-emerald-200',
    actionBtnBg: 'bg-emerald-700 dark:bg-emerald-600',
    actionBtnBorder: 'border-emerald-800/40 dark:border-emerald-500/40',
    actionBtnText: 'text-white',
    actionBtnHover: 'hover:bg-emerald-800 dark:hover:bg-emerald-500 shadow-sm'
  },
  {
    id: 3,
    stageNumber: '03',
    stageBadge: 'Screen 3: The Horizon (The Future)',
    header: 'A Dynamic Tomorrow',
    body: "Discover a forward-looking, rising Africa driven by vibrant youth demographics, tech-driven markets, and a sustainable future. Join us as we explore the continent's next chapter.",
    artTheme: 'future',
    regionFocus: 'Central Africa & Pan-African Innovation Axis',
    primaryTone: '#6b668f',
    secondaryTone: '#8e8ab5',
    fullscreenBackdrop: 'from-indigo-50/70 via-stone-50 to-indigo-100/50 dark:from-zinc-950 dark:via-indigo-950/30 dark:to-zinc-900',
    cardBg: 'bg-indigo-50/80 dark:bg-zinc-900/95',
    cardBorder: 'border-indigo-200/80 dark:border-indigo-800/60',
    headerColor: 'text-stone-900 dark:text-zinc-50',
    bodyColor: 'text-stone-700 dark:text-zinc-300',
    accentBadgeBg: 'bg-indigo-50 dark:bg-indigo-950/70',
    accentBadgeBorder: 'border-indigo-200 dark:border-indigo-800/70',
    accentBadgeText: 'text-indigo-900 dark:text-indigo-200',
    actionBtnBg: 'bg-indigo-600 dark:bg-indigo-500',
    actionBtnBorder: 'border-indigo-700/30 dark:border-indigo-400/40',
    actionBtnText: 'text-white',
    actionBtnHover: 'hover:bg-indigo-700 dark:hover:bg-indigo-400 shadow-sm'
  },
  {
    id: 4,
    stageNumber: '04',
    stageBadge: 'Screen 4: Academic Integrity & Dual Space Entry',
    header: 'Historical Context & Content Continuity',
    body: 'Afriata operates under rigorous scholarly and socio-educational protocols. Review the ethical research framework and data provenance below, then choose your curated entry destination.',
    artTheme: 'economy',
    regionFocus: 'Scholarly Integrity & Transatlantic Synthesis',
    primaryTone: '#5c7f73',
    secondaryTone: '#7fa497',
    fullscreenBackdrop: 'from-stone-50 via-parchment-muted to-stone-200/70 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-800',
    cardBg: 'bg-parchment/95 dark:bg-zinc-900/95',
    cardBorder: 'border-stone-200 dark:border-zinc-800',
    headerColor: 'text-stone-900 dark:text-zinc-50',
    bodyColor: 'text-stone-700 dark:text-zinc-300',
    accentBadgeBg: 'bg-stone-100 dark:bg-zinc-800',
    accentBadgeBorder: 'border-stone-200 dark:border-zinc-700',
    accentBadgeText: 'text-stone-800 dark:text-zinc-200',
    actionBtnBg: 'bg-stone-800 dark:bg-zinc-700',
    actionBtnBorder: 'border-stone-900 dark:border-zinc-600',
    actionBtnText: 'text-white',
    actionBtnHover: 'hover:bg-stone-900 dark:hover:bg-zinc-600 shadow-sm'
  }
];

export interface TopicCtaDef {
  id: CanonicalNavTab;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
  microMetrics: string;
  cardBg: string;
  cardBorder: string;
  cardHoverBorder: string;
  badgeBg: string;
  badgeBorder: string;
  badgeText: string;
  iconBg: string;
  iconColor: string;
  titleHover: string;
}

export const TOPIC_CTAS: TopicCtaDef[] = [
  {
    id: 'explore',
    title: 'Explore',
    subtitle: '54 Sovereign Nations, 8 Thematic Pillars & Blocs',
    icon: Compass,
    tag: '54 Nations',
    microMetrics: '54 Countries • 8 Pillars • 1.4B Pop',
    cardBg: 'bg-white dark:bg-zinc-900/90 hover:bg-emerald-50/40 dark:hover:bg-emerald-950/40 shadow-xs',
    cardBorder: 'border-emerald-200 dark:border-emerald-800/70',
    cardHoverBorder: 'hover:border-emerald-400 dark:hover:border-emerald-600',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/70',
    badgeBorder: 'border-emerald-200 dark:border-emerald-800/70',
    badgeText: 'text-emerald-800 dark:text-emerald-200',
    iconBg: 'bg-emerald-100 dark:bg-emerald-950/80',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
    titleHover: 'group-hover:text-emerald-900 dark:group-hover:text-emerald-300'
  },
  {
    id: 'slave-trade',
    title: 'History',
    subtitle: 'Atlantic Slave Trade Archive & Ethnic Tree',
    icon: TreeDeciduous,
    tag: 'TAST & Genetics',
    microMetrics: '36k+ Voyages • Ancestral Trees',
    cardBg: 'bg-white dark:bg-zinc-900/90 hover:bg-rose-50/40 dark:hover:bg-rose-950/40 shadow-xs',
    cardBorder: 'border-rose-200 dark:border-rose-800/70',
    cardHoverBorder: 'hover:border-rose-400 dark:hover:border-rose-600',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/70',
    badgeBorder: 'border-rose-200 dark:border-rose-800/70',
    badgeText: 'text-rose-800 dark:text-rose-200',
    iconBg: 'bg-rose-100 dark:bg-rose-950/80',
    iconColor: 'text-rose-700 dark:text-rose-300',
    titleHover: 'group-hover:text-rose-900 dark:group-hover:text-rose-300'
  },
  {
    id: 'research-directory',
    title: 'Reports',
    subtitle: 'Curated Syntheses & Reparatory Jurisprudence',
    icon: BookOpen,
    tag: 'Academic',
    microMetrics: 'Research Syntheses • AU Agenda 2063',
    cardBg: 'bg-white dark:bg-zinc-900/90 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/40 shadow-xs',
    cardBorder: 'border-indigo-200 dark:border-indigo-800/70',
    cardHoverBorder: 'hover:border-indigo-400 dark:hover:border-indigo-600',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/70',
    badgeBorder: 'border-indigo-200 dark:border-indigo-800/70',
    badgeText: 'text-indigo-800 dark:text-indigo-200',
    iconBg: 'bg-indigo-100 dark:bg-indigo-950/80',
    iconColor: 'text-indigo-700 dark:text-indigo-300',
    titleHover: 'group-hover:text-indigo-900 dark:group-hover:text-indigo-300'
  },
  {
    id: 'regions',
    title: 'Regions',
    subtitle: '5 UN Macro-Regions & Living Mother Tongues',
    icon: Globe2,
    tag: '5 Ecosystems',
    microMetrics: '5 UN Zones • 2,000+ Tongues',
    cardBg: 'bg-white dark:bg-zinc-900/90 hover:bg-amber-50/40 dark:hover:bg-amber-950/40 shadow-xs',
    cardBorder: 'border-amber-200 dark:border-amber-800/70',
    cardHoverBorder: 'hover:border-amber-400 dark:hover:border-amber-600',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/70',
    badgeBorder: 'border-amber-200 dark:border-amber-800/70',
    badgeText: 'text-amber-800 dark:text-amber-200',
    iconBg: 'bg-amber-100 dark:bg-amber-950/80',
    iconColor: 'text-amber-700 dark:text-amber-300',
    titleHover: 'group-hover:text-amber-900 dark:group-hover:text-amber-300'
  },
  {
    id: 'analytics',
    title: 'Analytics',
    subtitle: 'Multilateral Indicators & Cartographic Trends',
    icon: BarChart3,
    tag: 'Live Feeds',
    microMetrics: 'WB, IMF & UNESCO Feeds',
    cardBg: 'bg-white dark:bg-zinc-900/90 hover:bg-blue-50/40 dark:hover:bg-blue-950/40 shadow-xs',
    cardBorder: 'border-blue-200 dark:border-blue-800/70',
    cardHoverBorder: 'hover:border-blue-400 dark:hover:border-blue-600',
    badgeBg: 'bg-blue-50 dark:bg-blue-950/70',
    badgeBorder: 'border-blue-200 dark:border-blue-800/70',
    badgeText: 'text-blue-800 dark:text-blue-200',
    iconBg: 'bg-blue-100 dark:bg-blue-950/80',
    iconColor: 'text-blue-700 dark:text-blue-300',
    titleHover: 'group-hover:text-blue-900 dark:group-hover:text-blue-300'
  }
];
