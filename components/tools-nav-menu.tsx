'use client';

import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useRef, useState } from 'react';
import {
  ArrowUpDownIcon,
  BookOpenIcon,
  ChevronDownIcon,
  PlayIcon,
  ScanSearchIcon,
  StethoscopeIcon,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/cn';

interface ToolItem {
  href: string;
  title: string;
  description: string;
  icon: LucideIcon;
}

const columns: { heading: string; items: ToolItem[] }[] = [
  {
    heading: 'Run it',
    items: [
      {
        href: '/docs/playground',
        title: 'Playground',
        description: 'A full SQL editor running real SQLite in your browser.',
        icon: PlayIcon,
      },
      {
        href: '/fix',
        title: 'Query Doctor',
        description: 'Paste a broken query and its error, get the root cause.',
        icon: StethoscopeIcon,
      },
      {
        href: '/errors',
        title: 'Error Pages',
        description: 'Browse every specific error message, one page each.',
        icon: BookOpenIcon,
      },
    ],
  },
  {
    heading: 'Analyze it',
    items: [
      {
        href: '/tools/type-precedence',
        title: 'Type Precedence',
        description: 'Pick two T-SQL types, see which one wins and why.',
        icon: ArrowUpDownIcon,
      },
      {
        href: '/tools/execution-plan-explainer',
        title: 'Plan Explainer',
        description: "Paste a plan's XML, get Key Lookups and Spools flagged.",
        icon: ScanSearchIcon,
      },
    ],
  },
];

const triggerClass =
  'group inline-flex items-center gap-1 rounded-md p-2 text-sm text-fd-muted-foreground outline-none transition-colors hover:text-fd-accent-foreground focus-visible:ring-2 focus-visible:ring-fd-ring data-[state=open]:text-fd-accent-foreground';

const headingClass = 'mb-2 px-2.5 font-mono text-[0.68rem] tracking-[0.14em] text-fd-muted-foreground/80 uppercase';

export function ToolsNavMenu() {
  const pathname = usePathname();
  const active =
    pathname.startsWith('/tools') ||
    pathname.startsWith('/fix') ||
    pathname.startsWith('/errors') ||
    pathname.startsWith('/docs/playground');

  // Radix's DropdownMenu is click-only by default; a top-nav "mega menu"
  // is expected to open on hover too. Controlled `open` state driven by
  // pointer enter/leave on the wrapper, with a short close delay so moving
  // from the trigger down into the panel doesn't close it mid-transit.
  // Click still works as normal via Radix's own trigger handling.
  const [open, setOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearCloseTimer = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const handlePointerEnter = () => {
    clearCloseTimer();
    setOpen(true);
  };
  const handlePointerLeave = () => {
    clearCloseTimer();
    closeTimer.current = setTimeout(() => setOpen(false), 300);
  };

  return (
    <li className="list-none" onPointerEnter={handlePointerEnter} onPointerLeave={handlePointerLeave}>
      {/* modal (the default) sets document.body.style.pointerEvents = 'none'
          while open, which includes this trigger — since it sits outside the
          Content's own DOM branch, a stationary cursor over it gets a
          spurious pointerleave the instant the menu opens, closes it via our
          own timer, pointer-events get restored, re-enters, repeats forever.
          Non-modal is also the correct choice for a nav menu regardless. */}
      <DropdownMenu.Root open={open} onOpenChange={setOpen} modal={false}>
        <DropdownMenu.Trigger className={cn(triggerClass, active && 'text-fd-primary')}>
          Tools
          <ChevronDownIcon
            aria-hidden
            className="size-3.5 transition-transform duration-200 group-data-[state=open]:rotate-180"
          />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content
            align="start"
            sideOffset={4}
            collisionPadding={16}
            onPointerEnter={handlePointerEnter}
            onPointerLeave={handlePointerLeave}
            className="z-40 w-[min(32rem,calc(100vw-2rem))] rounded-xl border border-fd-border bg-fd-popover text-fd-popover-foreground shadow-2xl shadow-black/20"
          >
            <div className="grid grid-cols-1 gap-1 p-2 sm:grid-cols-2">
              {columns.map((col) => (
                <div key={col.heading} className="p-2">
                  <p className={headingClass}>{col.heading}</p>
                  <ul className="flex flex-col gap-0.5">
                    {col.items.map((item) => (
                      <li key={item.href}>
                        <DropdownMenu.Item asChild>
                          <Link
                            href={item.href}
                            className="group/item flex flex-col gap-0.5 rounded-lg px-2.5 py-2 text-sm text-fd-foreground outline-none transition-colors hover:bg-fd-accent focus-visible:bg-fd-accent"
                          >
                            <span className="flex items-center gap-2 font-medium">
                              <item.icon className="size-4 shrink-0 text-fd-muted-foreground transition-colors group-hover/item:text-fd-primary" />
                              {item.title}
                            </span>
                            <span className="pl-6 text-xs leading-relaxed text-fd-muted-foreground">
                              {item.description}
                            </span>
                          </Link>
                        </DropdownMenu.Item>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </li>
  );
}

/**
 * Mobile's collapsible nav sheet is itself a dismissable overlay, and nesting
 * Radix's DropdownMenu (with its own dismiss-layer/focus-scope logic) inside
 * it causes the two to fight over "did a click land outside me" — the sheet
 * closes itself within ~300ms of opening the dropdown, portal or not. So
 * mobile gets a plain inline list instead of the desktop dropdown.
 */
export function ToolsMobileList() {
  return (
    <div className="mb-4 flex flex-col">
      <p className={headingClass}>Tools</p>
      {columns.flatMap((col) => col.items).map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="inline-flex items-center gap-2 py-1.5 text-sm text-fd-muted-foreground transition-colors hover:text-fd-popover-foreground/50 [&_svg]:size-4"
        >
          <item.icon />
          {item.title}
        </Link>
      ))}
    </div>
  );
}
