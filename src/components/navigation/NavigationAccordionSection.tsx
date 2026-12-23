import React from 'react';
import { m, AnimatePresence } from 'motion/react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { DynamicIcon } from '../DynamicIcon';
import { useTOr } from '../../i18n/LanguageContext';
import {
  submenuContainerVariants,
  submenuItemVariants,
  type CanonicalNavTab,
  type SubmenuKey,
} from './navigationDrawerConfig';

export type AccordionAccentTone = 'blue' | 'amber' | 'indigo' | 'purple' | 'emerald';

export interface AccordionSubItem {
  id: string;
  label: string;
  icon: string | React.ComponentType<{ className?: string }>;
  badge: string;
  isAction?: boolean;
  onClick?: () => void;
}

export interface AccordionSubGroup {
  title: string;
  items: ReadonlyArray<AccordionSubItem>;
}

export interface NavigationAccordionSectionProps {
  menuKey: SubmenuKey;
  label: string;
  icon: string | React.ComponentType<{ className?: string }>;
  accent: AccordionAccentTone;
  badgeCount: number;
  isGroupActive: boolean;
  isExpanded: boolean;
  isDesktopCollapsed: boolean;
  isMobile: boolean;
  currentTab: CanonicalNavTab;
  firstTargetTab: CanonicalNavTab;
  items?: ReadonlyArray<AccordionSubItem>;
  groups?: ReadonlyArray<AccordionSubGroup>;
  onOpenExclusively: (key: SubmenuKey) => void;
  onToggleExclusively: (key: SubmenuKey) => void;
  onSelectTab: (tab: CanonicalNavTab) => void;
  onCloseMobile: () => void;
  onPreloadTab?: (tab: CanonicalNavTab) => void;
  formatItemLabel?: (sub: AccordionSubItem) => string;
  formatItemBadge?: (sub: AccordionSubItem) => string;
  formatGroupTitle?: (group: AccordionSubGroup) => string;
  useCompactItemLayout?: boolean;
}

const HEADER_ACTIVE_CLASSES: Record<AccordionAccentTone, string> = {
  blue: 'bg-blue-500/10 dark:bg-blue-500/15 text-blue-800 dark:text-blue-300 font-bold border border-blue-500/25',
  amber: 'bg-amber-500/10 dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 font-bold border border-amber-500/25',
  indigo: 'bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-800 dark:text-indigo-300 font-bold border border-indigo-500/25',
  purple: 'bg-purple-500/10 dark:bg-purple-500/15 text-purple-800 dark:text-purple-300 font-bold border border-purple-500/25',
  emerald: 'bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 font-bold border border-emerald-500/25',
};

const FOCUS_RING_CLASSES: Record<AccordionAccentTone, string> = {
  blue: 'focus-visible:ring-blue-500',
  amber: 'focus-visible:ring-amber-500',
  indigo: 'focus-visible:ring-indigo-500',
  purple: 'focus-visible:ring-purple-500',
  emerald: 'focus-visible:ring-emerald-500',
};

const HEADER_ICON_ACTIVE_CLASSES: Record<AccordionAccentTone, string> = {
  blue: 'text-blue-500',
  amber: 'text-amber-500',
  indigo: 'text-indigo-500',
  purple: 'text-purple-500',
  emerald: 'text-emerald-500',
};

const HEADER_BADGE_CLASSES: Record<AccordionAccentTone, string> = {
  blue: 'text-3xs font-mono text-zinc-600 dark:text-zinc-400 bg-black/5 dark:bg-white/5 px-1.5 py-0.5 rounded-md',
  amber: 'text-3xs font-mono font-bold text-amber-800 dark:text-amber-300 bg-amber-500/15 px-1.5 py-0.5 rounded-md border border-amber-500/25',
  indigo: 'text-3xs font-mono font-bold text-indigo-800 dark:text-indigo-200 bg-indigo-50 dark:bg-indigo-950/90 px-1.5 py-0.5 rounded-md border border-indigo-500/25',
  purple: 'text-3xs font-mono text-zinc-600 dark:text-zinc-400 bg-black/5 dark:bg-white/5 px-1.5 py-0.5 rounded-md',
  emerald: 'text-3xs font-mono text-zinc-600 dark:text-zinc-400 bg-black/5 dark:bg-white/5 px-1.5 py-0.5 rounded-md',
};

const SUBMENU_RAIL_BORDER_CLASSES: Record<AccordionAccentTone, string> = {
  blue: 'border-zinc-200 dark:border-zinc-800/80 space-y-1',
  amber: 'border-amber-300/40 dark:border-amber-500/30 space-y-1',
  indigo: 'border-indigo-200 dark:border-indigo-800/80 space-y-3',
  purple: 'border-purple-300/40 dark:border-purple-800/80 space-y-1',
  emerald: 'border-zinc-200 dark:border-zinc-800/80 space-y-1',
};

const SUBITEM_ACTIVE_CLASSES: Record<AccordionAccentTone, string> = {
  blue: 'bg-blue-500/15 border border-blue-500/30 text-blue-800 dark:text-blue-300 font-bold',
  amber: 'bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 font-bold',
  indigo: 'bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 font-bold',
  purple: 'bg-purple-500/15 border border-purple-500/30 text-purple-800 dark:text-purple-300 font-bold',
  emerald: 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-800 dark:text-emerald-300 font-bold',
};

const SUBITEM_ICON_ACTIVE_CLASSES: Record<AccordionAccentTone, string> = {
  blue: 'text-blue-400',
  amber: 'text-amber-400',
  indigo: 'text-amber-400',
  purple: 'text-purple-400',
  emerald: 'text-emerald-600 dark:text-emerald-400',
};

const SUBITEM_DOT_CLASSES: Record<AccordionAccentTone, string> = {
  blue: 'w-1.5 h-1.5 rounded-full bg-blue-400 shrink-0',
  amber: 'w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0',
  indigo: 'w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0',
  purple: 'w-1.5 h-1.5 rounded-full bg-purple-400 shrink-0',
  emerald: 'w-1.5 h-1.5 rounded-full bg-emerald-500 dark:bg-emerald-400 shrink-0',
};

function renderAccordionIcon(
  icon: string | React.ComponentType<{ className?: string }>,
  className: string
): React.ReactNode {
  if (typeof icon === 'string') {
    return <DynamicIcon icon={icon} className={className} />;
  }
  const IconComp = icon;
  return <IconComp className={className} />;
}

export const NavigationAccordionSection: React.FC<NavigationAccordionSectionProps> = ({
  menuKey,
  label,
  icon,
  accent,
  badgeCount,
  isGroupActive,
  isExpanded,
  isDesktopCollapsed,
  isMobile,
  currentTab,
  firstTargetTab,
  items,
  groups,
  onOpenExclusively,
  onToggleExclusively,
  onSelectTab,
  onCloseMobile,
  onPreloadTab,
  formatItemLabel,
  formatItemBadge,
  formatGroupTitle,
  useCompactItemLayout = false,
}) => {
  const tOr = useTOr();
  const renderSubItem = (sub: AccordionSubItem) => {
    const isSubActive = !sub.isAction && currentTab === sub.id;
    const displayLabel = formatItemLabel ? formatItemLabel(sub) : sub.label;
    const displayBadge = formatItemBadge ? formatItemBadge(sub) : sub.badge;
    const iconSizeClass = useCompactItemLayout ? 'w-3.5 h-3.5' : 'w-4 h-4';
    const inactiveIconClass =
      accent === 'emerald'
        ? 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-800 dark:group-hover:text-zinc-200'
        : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-800 dark:group-hover:text-zinc-200';

    return (
      <m.div key={sub.id} variants={submenuItemVariants}>
        <button
          type="button"
          onClick={() => {
            if (sub.onClick) {
              sub.onClick();
            } else {
              onSelectTab(sub.id as CanonicalNavTab);
            }
            if (isMobile) onCloseMobile();
          }}
          onPointerEnter={() => {
            if (!sub.isAction) onPreloadTab?.(sub.id as CanonicalNavTab);
          }}
          onFocus={() => {
            if (!sub.isAction) onPreloadTab?.(sub.id as CanonicalNavTab);
          }}
          className={`relative w-full flex items-center justify-between text-start rounded-xl transition-all cursor-pointer px-3 ${
            useCompactItemLayout ? 'py-1.5' : 'py-2'
          } text-xs group ${
            isSubActive
              ? SUBITEM_ACTIVE_CLASSES[accent]
              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-black/[0.04] dark:hover:bg-white/[0.04]'
          }`}
        >
          <div className={`flex items-center ${useCompactItemLayout ? 'gap-2' : 'gap-2.5'} min-w-0 pe-1`}>
            {renderAccordionIcon(
              sub.icon,
              `${iconSizeClass} shrink-0 ${isSubActive ? SUBITEM_ICON_ACTIVE_CLASSES[accent] : inactiveIconClass}`
            )}
            <div className="flex flex-col min-w-0">
              <span className={`truncate ${useCompactItemLayout ? 'leading-tight' : ''}`}>{displayLabel}</span>
              <span
                className={`${
                  useCompactItemLayout ? 'text-4xs' : 'text-3xs'
                } font-mono text-zinc-700 dark:text-zinc-300 truncate`}
              >
                {displayBadge}
              </span>
            </div>
          </div>
          {isSubActive && <span className={SUBITEM_DOT_CLASSES[accent]} />}
        </button>
      </m.div>
    );
  };

  return (
    <div className="pt-0.5">
      <div
        className={`relative w-full flex items-center rounded-2xl transition-all group ${
          isGroupActive
            ? HEADER_ACTIVE_CLASSES[accent]
            : 'text-zinc-600 dark:text-zinc-400 hover:bg-black/[0.04] dark:hover:bg-white/[0.04] hover:text-zinc-900 dark:hover:text-zinc-200'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onOpenExclusively(menuKey);
            onSelectTab(firstTargetTab);
            if (isMobile) onCloseMobile();
          }}
          onPointerEnter={() => onPreloadTab?.(firstTargetTab)}
          onFocus={() => onPreloadTab?.(firstTargetTab)}
          aria-label={label}
          title={label}
          className={`flex-1 min-w-0 flex items-center ${
            isDesktopCollapsed ? 'justify-center p-2.5 rounded-2xl' : 'gap-3 py-2.5 ps-3.5 pe-1 text-sm rounded-s-2xl'
          } text-start cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset ${FOCUS_RING_CLASSES[accent]}`}
        >
          {renderAccordionIcon(
            icon,
            `w-5 h-5 shrink-0 ${isGroupActive ? HEADER_ICON_ACTIVE_CLASSES[accent] : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-800 dark:group-hover:text-zinc-200'}`
          )}
          {!isDesktopCollapsed && <span className="truncate">{label}</span>}
        </button>
        {!isDesktopCollapsed && (
          <button
            type="button"
            onClick={() => onToggleExclusively(menuKey)}
            aria-expanded={isExpanded}
            aria-label={(isExpanded
              ? tOr('nav.collapse_submenu', 'Collapse {label} submenu')
              : tOr('nav.expand_submenu', 'Expand {label} submenu')
            ).replace('{label}', label)}
            className={`flex items-center gap-1.5 py-2 pe-3 ps-1.5 me-0.5 rounded-xl hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 ${FOCUS_RING_CLASSES[accent]}`}
            title={(isExpanded
              ? tOr('nav.collapse_submenu', 'Collapse {label} submenu')
              : tOr('nav.expand_submenu', 'Expand {label} submenu')
            ).replace('{label}', label)}
          >
            <span className={HEADER_BADGE_CLASSES[accent]}>{badgeCount}</span>
            {isExpanded ? (
              <ChevronDown className="w-4 h-4 text-zinc-400" />
            ) : (
              <ChevronRight className="w-4 h-4 text-zinc-400 rtl:rotate-180" />
            )}
          </button>
        )}
      </div>

      {!isDesktopCollapsed && (
        <AnimatePresence initial={false}>
          {isExpanded && (
            <m.div
              variants={submenuContainerVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className={`overflow-hidden ms-4 ps-3 border-s-2 ${SUBMENU_RAIL_BORDER_CLASSES[accent]} my-1.5`}
            >
              {groups
                ? groups.map((group) => (
                    <div key={group.title} className="space-y-1">
                      <div className="text-3xs uppercase font-mono tracking-wider text-zinc-500 dark:text-zinc-400 px-2 pt-1 font-semibold">
                        {formatGroupTitle ? formatGroupTitle(group) : group.title}
                      </div>
                      {group.items.map(renderSubItem)}
                    </div>
                  ))
                : (items || []).map(renderSubItem)}
            </m.div>
          )}
        </AnimatePresence>
      )}
    </div>
  );
};

export default NavigationAccordionSection;
