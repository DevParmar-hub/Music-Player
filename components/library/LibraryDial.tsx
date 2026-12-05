'use client';

import { useEffect, useRef, type MouseEvent } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { animate, motion, useMotionValue } from 'motion/react';

import { cn } from '@/lib/cn';
import { useSettings, type LibrarySection } from '@/lib/stores/settings';

/*
 * The Library's section picker: one big disc peeking up from the bottom
 * edge, with the sections printed around its rim. A fixed arm points at
 * the active one. Choosing another spins the disc and settles the new
 * label under the arm, then the page changes.
 */

export const LIBRARY_SECTIONS: { id: LibrarySection; label: string }[] = [
  { id: 'songs', label: 'Songs' },
  { id: 'albums', label: 'Albums' },
  { id: 'artists', label: 'Artists' },
  { id: 'playlists', label: 'Playlists' },
];

const DIAMETER = 820;
/** How much of the disc shows above the bottom edge. */
const VISIBLE = 150;
/** Distance of the labels from the disc's centre. */
const LABEL_RADIUS = 362;
/** Degrees between neighbouring labels; all four stay in view. */
const STEP = 11;
const NAVIGATE_AFTER_MS = 380;

export function LibraryDial({ active }: { active: LibrarySection | null }) {
  const router = useRouter();
  const motionLevel = useSettings((state) => state.motion);
  const index = Math.max(0, LIBRARY_SECTIONS.findIndex((section) => section.id === active));

  const rotation = useMotionValue(-index * STEP);
  const target = useRef(index);

  const turnTo = (next: number, withSpin: boolean) => {
    const resting = -next * STEP;
    const previous = target.current;
    target.current = next;

    if (motionLevel !== 'full') {
      rotation.set(resting);
      return;
    }

    // A full extra turn in the direction of travel, then settle. The
    // end angle is the same either way, so it resets invisibly.
    const extra = withSpin ? (next > previous ? -360 : 360) : 0;
    animate(rotation, resting + extra, {
      duration: withSpin ? 0.95 : 0.5,
      ease: [0.22, 1, 0.36, 1],
    }).then(() => rotation.set(resting));
  };

  // Follow navigation that didn't come from the dial.
  useEffect(() => {
    if (target.current !== index) turnTo(index, false);
    // turnTo only reads refs and a stable motion value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  const choose = (event: MouseEvent<HTMLAnchorElement>, next: number) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
    event.preventDefault();
    if (next === target.current && active) return;

    turnTo(next, true);
    const href = `/library/${LIBRARY_SECTIONS[next].id}`;
    if (motionLevel === 'full') window.setTimeout(() => router.push(href), NAVIGATE_AFTER_MS);
    else router.push(href);
  };

  const labelCentreY = DIAMETER / 2 - LABEL_RADIUS;

  return (
    <nav
      aria-label="Library sections"
      className="pointer-events-none sticky bottom-0 z-10 mt-6 flex justify-center overflow-hidden"
      style={{ height: VISIBLE }}
    >
      <div className="relative shrink-0" style={{ width: DIAMETER, height: DIAMETER }}>
        <motion.div
          className="disc pointer-events-auto absolute inset-0 rounded-full"
          style={{ rotate: rotation }}
        >
          {/* Pressed grooves. */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full bg-[repeating-radial-gradient(circle,transparent_0_3px,rgb(0_0_0/0.035)_3px_4px)]"
          />
          {/* The printed label band the section names sit on. */}
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full"
            style={{
              background: `radial-gradient(circle, transparent ${LABEL_RADIUS - 32}px, rgb(255 255 255 / 0.55) ${LABEL_RADIUS - 31}px ${LABEL_RADIUS + 30}px, transparent ${LABEL_RADIUS + 31}px)`,
            }}
          />

          {LIBRARY_SECTIONS.map((section, position) => {
            const isActive = active === section.id;
            return (
              <Link
                key={section.id}
                href={`/library/${section.id}`}
                onClick={(event) => choose(event, position)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'absolute top-1/2 left-1/2 rounded-full px-3 py-2.5 text-base whitespace-nowrap transition-colors',
                  isActive ? 'font-extrabold text-teal-800' : 'font-semibold text-[#1e242b] hover:text-teal-800',
                )}
                style={{
                  transform: `translate(-50%, -50%) rotate(${position * STEP}deg) translateY(-${LABEL_RADIUS}px)`,
                }}
              >
                {section.label}
              </Link>
            );
          })}
        </motion.div>

        {/* The fixed arm, rising from below toward the active label. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 w-2.5 -translate-x-1/2 rounded-t-full bg-gradient-to-r from-[#3a3f45] to-[#121417] shadow-[0_2px_6px_rgb(0_0_0/0.45)]"
          style={{ top: labelCentreY + 26, height: VISIBLE - labelCentreY - 26 }}
        />
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 size-1.5 -translate-x-1/2 rounded-full bg-lcd shadow-[0_0_8px_2px_rgb(0_207_196/0.6)]"
          style={{ top: labelCentreY + 18 }}
        />
      </div>
    </nav>
  );
}
