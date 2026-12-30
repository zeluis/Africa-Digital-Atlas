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

const makeScreen = (
  id: number,
  stageNumber: string,
  artTheme: 'history' | 'economy' | 'future',
  primaryTone: string,
  secondaryTone: string,
  backdrop: string,
  cardBg: string,
  btnTone: string,
  cardBorder: string,
  badgeBg: string,
  badgeBorder: string,
  badgeText: string,
  actionBtnBorder: string,
  actionBtnHover: string
): OnboardingScreenDef => ({
  id,
  stageNumber,
  stageBadge: `Step ${stageNumber}`,
  header: '',
  body: '',
  artTheme,
  regionFocus: '',
  primaryTone,
  secondaryTone,
  fullscreenBackdrop: backdrop,
  cardBg,
  cardBorder,
  headerColor: 'text-stone-900 dark:text-zinc-50',
  bodyColor: 'text-stone-700 dark:text-zinc-300',
  accentBadgeBg: badgeBg,
  accentBadgeBorder: badgeBorder,
  accentBadgeText: badgeText,
  actionBtnBg: btnTone,
  actionBtnBorder,
  actionBtnText: 'text-white',
  actionBtnHover: `${actionBtnHover} shadow-sm`,
});

// Quiet, calm, warm & inviting light palette with UN GeoScheme tonal variations.
// Full localized stageBadge/header/body/regionFocus strings load lazily from onboardingTranslations.json (incl. 'en').
export const ONBOARDING_SCREENS: OnboardingScreenDef[] = [
  makeScreen(
    1, '01', 'history', '#b47b4d', '#d4a373',
    'from-parchment-cream via-parchment-sepia to-stone-200 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-800',
    'bg-parchment/95 dark:bg-zinc-900/95',
    'bg-amber-700 dark:bg-amber-600',
    'border-amber-200/80 dark:border-amber-800/60',
    'bg-amber-50 dark:bg-amber-950/70',
    'border-amber-200 dark:border-amber-800/70',
    'text-amber-900 dark:text-amber-200',
    'border-amber-800/40 dark:border-amber-500/40',
    'hover:bg-amber-800 dark:hover:bg-amber-500'
  ),
  makeScreen(
    2, '02', 'economy', '#4a7c59', '#6b9e7c',
    'from-emerald-50/70 via-stone-50 to-emerald-100/50 dark:from-zinc-950 dark:via-emerald-950/30 dark:to-zinc-900',
    'bg-emerald-50/80 dark:bg-zinc-900/95',
    'bg-emerald-700 dark:bg-emerald-600',
    'border-emerald-200/80 dark:border-emerald-800/60',
    'bg-emerald-50 dark:bg-emerald-950/70',
    'border-emerald-200 dark:border-emerald-800/70',
    'text-emerald-900 dark:text-emerald-200',
    'border-emerald-800/40 dark:border-emerald-500/40',
    'hover:bg-emerald-800 dark:hover:bg-emerald-500'
  ),
  makeScreen(
    3, '03', 'future', '#6b668f', '#8e8ab5',
    'from-indigo-50/70 via-stone-50 to-indigo-100/50 dark:from-zinc-950 dark:via-indigo-950/30 dark:to-zinc-900',
    'bg-indigo-50/80 dark:bg-zinc-900/95',
    'bg-indigo-600 dark:bg-indigo-500',
    'border-indigo-200/80 dark:border-indigo-800/60',
    'bg-indigo-50 dark:bg-indigo-950/70',
    'border-indigo-200 dark:border-indigo-800/70',
    'text-indigo-900 dark:text-indigo-200',
    'border-indigo-700/30 dark:border-indigo-400/40',
    'hover:bg-indigo-700 dark:hover:bg-indigo-400'
  ),
  makeScreen(
    4, '04', 'economy', '#5c7f73', '#7fa497',
    'from-stone-50 via-parchment-muted to-stone-200/70 dark:from-zinc-950 dark:via-zinc-900 dark:to-zinc-800',
    'bg-parchment/95 dark:bg-zinc-900/95',
    'bg-stone-800 dark:bg-zinc-700',
    'border-stone-200 dark:border-zinc-800',
    'bg-stone-100 dark:bg-zinc-800',
    'border-stone-200 dark:border-zinc-700',
    'text-stone-800 dark:text-zinc-200',
    'border-stone-900 dark:border-zinc-600',
    'hover:bg-stone-900 dark:hover:bg-zinc-600'
  ),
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

const CTA_BASE_BG = 'bg-white dark:bg-zinc-900/90 shadow-xs';

export const TOPIC_CTAS: TopicCtaDef[] = [
  {
    id: 'explore',
    title: 'Explore',
    subtitle: '54 Sovereign Nations, 8 Thematic Pillars & Blocs',
    icon: Compass,
    tag: '54 Nations',
    microMetrics: '54 Countries • 8 Pillars • 1.4B Pop',
    cardBg: `${CTA_BASE_BG} hover:bg-emerald-50/40 dark:hover:bg-emerald-950/40`,
    cardBorder: 'border-emerald-200 dark:border-emerald-800/70',
    cardHoverBorder: 'hover:border-emerald-400 dark:hover:border-emerald-600',
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/70',
    badgeBorder: 'border-emerald-200 dark:border-emerald-800/70',
    badgeText: 'text-emerald-800 dark:text-emerald-200',
    iconBg: 'bg-emerald-100 dark:bg-emerald-950/80',
    iconColor: 'text-emerald-700 dark:text-emerald-300',
    titleHover: 'group-hover:text-emerald-900 dark:group-hover:text-emerald-300',
  },
  {
    id: 'slave-trade',
    title: 'History',
    subtitle: 'Atlantic Slave Trade Archive & Ethnic Tree',
    icon: TreeDeciduous,
    tag: 'TAST & Genetics',
    microMetrics: '36k+ Voyages • Ancestral Trees',
    cardBg: `${CTA_BASE_BG} hover:bg-rose-50/40 dark:hover:bg-rose-950/40`,
    cardBorder: 'border-rose-200 dark:border-rose-800/70',
    cardHoverBorder: 'hover:border-rose-400 dark:hover:border-rose-600',
    badgeBg: 'bg-rose-50 dark:bg-rose-950/70',
    badgeBorder: 'border-rose-200 dark:border-rose-800/70',
    badgeText: 'text-rose-800 dark:text-rose-200',
    iconBg: 'bg-rose-100 dark:bg-rose-950/80',
    iconColor: 'text-rose-700 dark:text-rose-300',
    titleHover: 'group-hover:text-rose-900 dark:group-hover:text-rose-300',
  },
  {
    id: 'research-directory',
    title: 'Reports',
    subtitle: 'Curated Syntheses & Reparatory Jurisprudence',
    icon: BookOpen,
    tag: 'Academic',
    microMetrics: 'Research Syntheses • AU Agenda 2063',
    cardBg: `${CTA_BASE_BG} hover:bg-indigo-50/40 dark:hover:bg-indigo-950/40`,
    cardBorder: 'border-indigo-200 dark:border-indigo-800/70',
    cardHoverBorder: 'hover:border-indigo-400 dark:hover:border-indigo-600',
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/70',
    badgeBorder: 'border-indigo-200 dark:border-indigo-800/70',
    badgeText: 'text-indigo-800 dark:text-indigo-200',
    iconBg: 'bg-indigo-100 dark:bg-indigo-950/80',
    iconColor: 'text-indigo-700 dark:text-indigo-300',
    titleHover: 'group-hover:text-indigo-900 dark:group-hover:text-indigo-300',
  },
  {
    id: 'regions',
    title: 'Regions',
    subtitle: '5 UN Macro-Regions & Living Mother Tongues',
    icon: Globe2,
    tag: '5 Ecosystems',
    microMetrics: '5 UN Zones • 2,000+ Tongues',
    cardBg: `${CTA_BASE_BG} hover:bg-amber-50/40 dark:hover:bg-amber-950/40`,
    cardBorder: 'border-amber-200 dark:border-amber-800/70',
    cardHoverBorder: 'hover:border-amber-400 dark:hover:border-amber-600',
    badgeBg: 'bg-amber-50 dark:bg-amber-950/70',
    badgeBorder: 'border-amber-200 dark:border-amber-800/70',
    badgeText: 'text-amber-800 dark:text-amber-200',
    iconBg: 'bg-amber-100 dark:bg-amber-950/80',
    iconColor: 'text-amber-700 dark:text-amber-300',
    titleHover: 'group-hover:text-amber-900 dark:group-hover:text-amber-300',
  },
  {
    id: 'analytics',
    title: 'Analytics',
    subtitle: 'Multilateral Indicators & Cartographic Trends',
    icon: BarChart3,
    tag: 'Live Feeds',
    microMetrics: 'WB, IMF & UNESCO Feeds',
    cardBg: `${CTA_BASE_BG} hover:bg-blue-50/40 dark:hover:bg-blue-950/40`,
    cardBorder: 'border-blue-200 dark:border-blue-800/70',
    cardHoverBorder: 'hover:border-blue-400 dark:hover:border-blue-600',
    badgeBg: 'bg-blue-50 dark:bg-blue-950/70',
    badgeBorder: 'border-blue-200 dark:border-blue-800/70',
    badgeText: 'text-blue-800 dark:text-blue-200',
    iconBg: 'bg-blue-100 dark:bg-blue-950/80',
    iconColor: 'text-blue-700 dark:text-blue-300',
    titleHover: 'group-hover:text-blue-900 dark:group-hover:text-blue-300',
  },
];
