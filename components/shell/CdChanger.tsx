'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { animate, motion, useMotionValue, type MotionValue } from 'motion/react';
import { ArrowLeftToLine, FolderCog, House, LibraryBig, Settings2, type LucideIcon } from 'lucide-react';

import { cn } from '@/lib/cn';
import { usePlayer } from '@/lib/player/store';
import { useSettings } from '@/lib/stores/settings';
import { useUi } from '@/lib/stores/ui';

/*
 * The main navigation, built like a wall-mounted CD changer: four discs
 * in machined wells, a teal LCD on top, and one arm on a rail that
 * rests on the disc you are on. Picking a disc lifts the arm, slides it
 * over, spins the disc up, and only then changes page.
 */

interface Disc {
  label: string;
  icon: LucideIcon;
  /** Where the disc takes you. Library resolves to its last section. */
  href: string;
  /** Path prefixes that belong to this disc. */
  matches: string[];
}

const DISCS: Disc[] = [
  { label: 'Home', icon: House, href: '/', matches: [] },
  { label: 'Library', icon: LibraryBig, href: '/library', matches: ['/library'] },
  { label: 'Manager', icon: FolderCog, href: '/manager', matches: ['/manager'] },
  { label: 'Settings', icon: Settings2, href: '/settings', matches: ['/settings', '/lab'] },
];

const UNIT_WIDTH = 116;
const WELL = 84;
const WELL_GAP = 10;
/** How much of the unit stays visible when tucked into the wall. */
const TUCKED_LIP = 10;
/** The arm reaches the new disc at about this point; then we navigate. */
const NAVIGATE_AFTER_MS = 420;

/** Space the page content leaves for the changer. */
export const CHANGER_SPACE = { open: UNIT_WIDTH + 16 + 28, tucked: 44 };

function activeIndex(pathname: string): number {
  const index = DISCS.findIndex((disc) =>
    disc.matches.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)),
  );
  return index === -1 ? 0 : index;
}

export function CdChanger() {
  const pathname = usePathname();
  const router = useRouter();
  const tucked = useSettings((state) => state.changerTucked);
  const librarySection = useSettings((state) => state.librarySection);
  const motionLevel = useSettings((state) => state.motion);
  const updateSetting = useSettings((state) => state.update);
  const playing = usePlayer((state) => state.playing);

  const current = activeIndex(pathname);
  const [hovered, setHovered] = useState<number | null>(null);
  const [spinning, setSpinning] = useState<number | null>(null);

  // The arm's carriage position (px from the first well) and its reach.
  const carriageY = useMotionValue(current * (WELL + WELL_GAP));
  const armReach = useMotionValue(1);
  const armTarget = useRef(current);

  const moveArm = (index: number) => {
    if (armTarget.current === index) return;
    armTarget.current = index;
    const y = index * (WELL + WELL_GAP);

    if (motionLevel !== 'full') {
      carriageY.set(y);
      return;
    }

    // Lift off, slide along the rail, settle onto the new disc.
    animate(armReach, [1, 0.45, 0.45, 1], { duration: 0.62, times: [0, 0.2, 0.7, 1], ease: 'easeInOut' });
    animate(carriageY, y, { type: 'spring', bounce: 0.18, duration: 0.5, delay: 0.1 });
  };

  // Follow navigation from anywhere (links, search, back button).
  useEffect(() => {
    moveArm(current);
    // moveArm only reads refs and stable motion values.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);

  const hrefFor = (disc: Disc) => (disc.label === 'Library' ? `/library/${librarySection}` : disc.href);

  const choose = (event: MouseEvent<HTMLAnchorElement>, index: number) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    if (index === current) return;

    moveArm(index);
    if (motionLevel === 'full') {
      setSpinning(index);
      window.setTimeout(() => setSpinning(null), 900);
      window.setTimeout(() => router.push(hrefFor(DISCS[index])), NAVIGATE_AFTER_MS);
    } else {
      router.push(hrefFor(DISCS[index]));
    }
  };

  const shown = DISCS[hovered ?? current];

  return (
    <motion.nav
      aria-label="Main"
      initial={false}
      animate={{ x: tucked ? -(UNIT_WIDTH + 16 - TUCKED_LIP) : 0 }}
      transition={{ type: 'spring', bounce: 0.12, duration: 0.5 }}
      className="absolute top-1/2 left-4 z-30 -translate-y-1/2"
      style={{ width: UNIT_WIDTH }}
    >
      <div className="metal relative flex flex-col items-center gap-3 rounded-[26px] px-3 pt-3 pb-4">
        <Screws />

        <Lcd title={shown.label} playing={playing} inert={tucked} />

        <div className="relative flex flex-col" style={{ gap: WELL_GAP }}>
          {DISCS.map((disc, index) => (
            <DiscWell
              key={disc.label}
              disc={disc}
              href={hrefFor(disc)}
              active={index === current}
              turning={index === current && playing && motionLevel === 'full'}
              spinningUp={spinning === index}
              tabIndex={tucked ? -1 : undefined}
              onChoose={(event) => choose(event, index)}
              onHover={(isHovered) => setHovered(isHovered ? index : null)}
            />
          ))}

          <Arm carriageY={carriageY} armReach={armReach} />
        </div>

        {/* Tab that slides the unit into the wall and back out. */}
        <button
          type="button"
          onClick={() => updateSetting('changerTucked', !tucked)}
          aria-label={tucked ? 'Bring the changer out' : 'Tuck the changer into the wall'}
          aria-expanded={!tucked}
          title={tucked ? 'Bring the changer out' : 'Tuck the changer away'}
          className="metal absolute -right-[22px] bottom-6 flex h-12 w-6 items-center justify-center rounded-r-xl text-metal-ink-muted transition-colors hover:text-metal-ink"
        >
          <ArrowLeftToLine className={cn('size-3.5 transition-transform duration-300', tucked && 'rotate-180')} />
        </button>
      </div>
    </motion.nav>
  );
}

// ============================================================
// Pieces
// ============================================================

function Screws() {
  return (
    <>
      {['top-2 left-2', 'top-2 right-2', 'bottom-2 left-2', 'bottom-2 right-2'].map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={cn(
            'absolute size-1.5 rounded-full bg-metal-edge/60 shadow-[inset_0_1px_0_rgb(255_255_255/0.35)]',
            position,
          )}
        />
      ))}
    </>
  );
}

/**
 * The display. Shows the section (or the disc you point at), scrolls
 * the playing song, and opens search when pressed.
 */
function Lcd({ title, playing, inert }: { title: string; playing: boolean; inert: boolean }) {
  const openPalette = useUi((state) => state.setPaletteOpen);
  const track = usePlayer((state) => state.queue[state.index]?.track ?? null);

  const ticker = track ? `${track.title}${track.artistName ? `  /  ${track.artistName}` : ''}` : null;

  return (
    <button
      type="button"
      onClick={() => openPalette(true)}
      aria-label="Search your music (Ctrl+K)"
      title="Search (Ctrl+K)"
      aria-keyshortcuts="Control+K"
      tabIndex={inert ? -1 : undefined}
      className="lcd flex h-16 w-full flex-col justify-center overflow-hidden rounded-lg px-2 text-left transition-[filter] hover:brightness-125"
    >
      <span className="truncate text-[15px] leading-tight font-bold">{title}</span>
      <span className="relative mt-0.5 block h-4 overflow-hidden text-[10px] leading-4 opacity-80">
        {ticker && playing ? (
          <span
            aria-hidden="true"
            className="absolute inset-y-0 left-0 flex animate-[lcd-marquee_linear_infinite] whitespace-nowrap"
            style={{ animationDuration: `${Math.max(6, ticker.length * 0.35)}s` }}
          >
            <span className="pr-8">{ticker}</span>
            <span className="pr-8">{ticker}</span>
          </span>
        ) : (
          <span>Search</span>
        )}
      </span>
    </button>
  );
}

interface DiscWellProps {
  disc: Disc;
  href: string;
  active: boolean;
  /** Slow continuous turn while music plays. */
  turning: boolean;
  /** One quick turn as the arm lands. */
  spinningUp: boolean;
  tabIndex?: number;
  onChoose: (event: MouseEvent<HTMLAnchorElement>) => void;
  onHover: (hovered: boolean) => void;
}

function DiscWell({ disc, href, active, turning, spinningUp, tabIndex, onChoose, onHover }: DiscWellProps) {
  const Icon = disc.icon;
  const arcId = `disc-arc-${disc.label.toLowerCase()}`;

  return (
    <Link
      href={href}
      onClick={onChoose}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      onFocus={() => onHover(true)}
      onBlur={() => onHover(false)}
      aria-current={active ? 'page' : undefined}
      aria-label={disc.label}
      tabIndex={tabIndex}
      className={cn(
        'recess relative flex items-center justify-center rounded-full outline-offset-4 transition-shadow duration-500',
        active && 'shadow-[inset_0_2px_4px_rgb(0_0_0/0.35),0_0_0_2px_rgb(0_207_196/0.75),0_0_16px_2px_rgb(0_207_196/0.35)]',
      )}
      style={{ width: WELL, height: WELL }}
    >
      <motion.span
        className="block"
        animate={spinningUp ? { rotate: [0, 360] } : { rotate: 0 }}
        transition={spinningUp ? { duration: 0.85, ease: [0.3, 0.6, 0.2, 1] } : { duration: 0 }}
      >
        <span
          className={cn('disc relative block size-[76px] rounded-full', turning && 'animate-[disc-spin_7s_linear_infinite]')}
        >
          {/* The disc's name, printed around its lower rim. */}
          <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden="true">
            <defs>
              <path id={arcId} d="M 15,50 A 35,35 0 0,0 85,50" />
            </defs>
            <text className="fill-[#1e242b] text-[13px] font-bold" style={{ letterSpacing: '0.02em' }}>
              <textPath href={`#${arcId}`} startOffset="50%" textAnchor="middle">
                {disc.label}
              </textPath>
            </text>
          </svg>

          {/* Metal hub with the section engraved on it. */}
          <span className="absolute top-1/2 left-1/2 flex size-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffffff,#b8bfc6_70%)] text-[#3a424b] shadow-[0_1px_2px_rgb(0_0_0/0.4)]">
            <Icon className="size-3.5" strokeWidth={2.2} />
          </span>
        </span>
      </motion.span>
    </Link>
  );
}

/**
 * The black bar on its carriage. It rides a rail down the right side of
 * the stack and reaches in to the centre of the active disc.
 */
function Arm({
  carriageY,
  armReach,
}: {
  carriageY: MotionValue<number>;
  armReach: MotionValue<number>;
}) {
  return (
    <>
      {/* The rail. */}
      <span
        aria-hidden="true"
        className="absolute top-2 -right-2 bottom-2 w-1 rounded-full bg-metal-edge/50 shadow-[inset_0_1px_2px_rgb(0_0_0/0.4)]"
      />
      <motion.span
        aria-hidden="true"
        className="pointer-events-none absolute -right-3 h-[84px] w-[60px]"
        style={{ y: carriageY, top: 0 }}
      >
        {/* Carriage block on the rail. */}
        <span className="metal absolute top-1/2 right-0 h-6 w-3.5 -translate-y-1/2 rounded-[5px]" />
        {/* The bar, ending at the hub. */}
        <motion.span
          className="absolute top-1/2 right-2.5 h-[9px] w-[50px] -translate-y-1/2 rounded-full bg-gradient-to-b from-[#3a3f45] to-[#121417] shadow-[0_2px_4px_rgb(0_0_0/0.45)]"
          style={{ scaleX: armReach, originX: 1 }}
        />
      </motion.span>
    </>
  );
}
