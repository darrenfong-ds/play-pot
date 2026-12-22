import type { CSSProperties } from "react";
import { AuraField, type AuraMood } from "./aura-field";
import { useAwakening } from "./awakening";
import { useStill } from "./motion";

// The scene is decoration that also counts: one silhouette per person, one bar
// segment per place. The numbers beside it say the same to screen readers.

export type AuraFamily = {
  id: string;
  familyNumber: number;
  adults: number;
  children: number;
  overdue?: boolean;
  leaving?: boolean;
};

// Each family's edge colour, for its column of flame. The same as --rim on
// .shade-0 to .shade-4 in globals.css.
const RIMS = ["#b98cff", "#5c9dff", "#f08bff", "#7fe3ff", "#efe8ff"];
const TONES = RIMS.length;
const PLACES = 20;
// A long coat with a raised collar, then the head.
const FIGURE =
  "M1 92C2 68 6 57 20 52L31 47L29 37L36 42H44L51 37L49 47L60 52C74 57 78 68 79 92Z" +
  "M34 34H46V52H34ZM30 24C30 14 34 9 40 9S50 14 50 24C50 33 45 40 40 42C35 40 30 33 30 24Z";
const HAIR = [
  "M30 31L24 25L28 24L24 16L30 16C31 7 38 3 45 5L46 2C52 5 55 11 53 18L58 17L53 25L55 31L50 28H30Z",
  "M30 29L23 34L27 22C25 11 31 4 40 5C50 3 56 12 53 22L58 33L50 29Z",
  "M26 47C24 36 25 5 40 5S56 36 54 47L49 40V24H31V40Z",
  "M30 29L21 23L28 21L22 12L31 13L33 3L40 9L48 1L49 12L58 10L52 20L59 24L50 29Z",
];

// Awake: hair standing straight up, and a coat blown open from below.
const HAIR_UP =
  "M29 31L17 20L26 21L19 5L29 12L28-5L36 6L41-12L45 6L54-4L52 12L62 6L55 21L64 20L51 31Z";
const COAT_UP =
  "M22 53L6 57L-13 41L-6 58L-22 58L-6 73L-16 80L2 92H78L96 80L86 73L102 58L86 58L93 41L74 57L58 53Z";

function rimColour(familyNumber: number) {
  const hex = RIMS[Math.max(0, familyNumber - 1) % TONES];
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as [number, number, number];
}

/** Rocks hanging in the air and lightning over the outline. */
function Charge({ familyNumber }: { familyNumber: number }) {
  return (
    <svg className={`charge shade-${Math.max(0, familyNumber - 1) % TONES}`} viewBox="-4 0 88 90" aria-hidden="true">
      <path className="rock rock-1" d="M-12 62l7-5 6 3 1 7-7 4-7-3Z" />
      <path className="rock rock-2" d="M88 50l6-4 6 4-1 7-8 2Z" />
      <path className="rock rock-3" d="M-7 30l5-3 4 4-3 5-6-1Z" />
      <path className="rock rock-4" d="M78 24l5-3 4 3-1 5-6 1Z" />
      <path className="rock rock-5" d="M4 12l3-2 3 3-2 3-4-1Z" />
      <path className="bolt bolt-1" d="M12 78L20 64L14 60L25 45L19 42L28 30" />
      <path className="bolt bolt-2" d="M70 82L61 66L68 62L57 48L64 43L55 28" />
      <path className="bolt bolt-3" d="M30 86L36 72L31 68L43 56L37 52L46 40" />
    </svg>
  );
}

function Silhouette({ familyNumber, awake = false }: { familyNumber: number; awake?: boolean }) {
  const index = Math.max(0, familyNumber - 1);
  const outline = FIGURE + HAIR[index % HAIR.length];
  return (
    <svg className={`shade shade-${index % TONES}`} viewBox="-4 0 88 90" aria-hidden="true">
      {awake ? (
        <g className="shade-flare">
          <g className="flare-coat">
            <path className="shade-rim" d={COAT_UP} />
            <path className="shade-body" d={COAT_UP} />
          </g>
          <g className="flare-hair">
            <path className="shade-glow" d={HAIR_UP} />
            <path className="shade-rim" d={HAIR_UP} />
            <path className="shade-body" d={HAIR_UP} />
          </g>
        </g>
      ) : null}
      <path className="shade-glow" d={outline} />
      <path className="shade-rim" d={outline} />
      <path className="shade-body" d={outline} />
      <path className="shade-coat" d="M31 47L40 68L49 47M40 68V90" />
      <path className="shade-eyes" d="M33.5 25.5L38 27.2M46.5 25.5L42 27.2" />
      {awake ? (
        <g className="eyes-lit">
          <path className="eyes-halo" d="M33 25L38.5 27.4M47 25L41.5 27.4" />
          <path className="eyes-core" d="M33 25L38.5 27.4M47 25L41.5 27.4" />
          <path className="eyes-trail" d="M46 24.6C58 21 68 26 92 17C70 30 58 25 46 27Z" />
        </g>
      ) : null}
    </svg>
  );
}

/** One small emblem, so a card can be matched to its people in the scene. */
export function FamilyMark({ familyNumber }: { familyNumber: number }) {
  return (
    <span className="family-mark" aria-hidden="true">
      <Silhouette familyNumber={familyNumber} />
    </span>
  );
}

/** A family standing behind a confirmation sheet. */
export function FamilyStand({ family }: { family: AuraFamily }) {
  const people = [
    ...Array.from({ length: family.adults }, () => "adult"),
    ...Array.from({ length: family.children }, () => "child"),
  ].slice(0, 7);
  return (
    <div className="family-stand" aria-hidden="true">
      {people.map((kind, index) => (
        <span key={index} className={`stand-${kind}`}>
          <Silhouette familyNumber={family.familyNumber} />
        </span>
      ))}
    </div>
  );
}

export function AuraScene({
  families,
  mood,
  pax,
  normal = 15,
}: {
  families: AuraFamily[];
  mood?: AuraMood;
  /** Lights one segment per person. Leave out where the scene is only a picture. */
  pax?: number;
  normal?: number;
}) {
  const people = [...families]
    .sort((left, right) => left.familyNumber - right.familyNumber)
    .flatMap((family) => [
      ...Array.from({ length: family.adults }, (_, index) => ({
        family, kind: "adult", key: `${family.id}-a${index}`, order: index,
      })),
      ...Array.from({ length: family.children }, (_, index) => ({
        family, kind: "child", key: `${family.id}-c${index}`, order: family.adults + index,
      })),
    ]);
  const count = people.length;
  // Overdue families already burn gold on their own, so they only join the full pot.
  const still = useStill();
  const awakening = useAwakening(
    people.filter(({ family }) => !family.overdue && !family.leaving).map(({ key }) => key),
    pax !== undefined && pax >= normal,
    !still,
  );
  const all = awakening?.who === "all";
  const middle = all ? (count - 1) / 2 : people.findIndex(({ key }) => key === awakening?.who);
  // Someone who has just left takes the awakening with them.
  const active = awakening && (all || middle >= 0) ? awakening : null;

  return (
    <div className="aura-scene" aria-hidden="true">
      <AuraField
        mood={mood}
        fill={(pax ?? Math.max(count, 8)) / PLACES}
        resting={count === 0}
        still={still}
        surge={active && {
          turn: active.turn,
          length: active.length,
          tint: all ? undefined : rimColour(people[middle].family.familyNumber),
        }}
      />
      <div
        className={`aura-crowd ${active && !all ? "crowd-hushed" : ""}`}
        style={{
          "--count": Math.max(1, count),
          "--size": count <= 5 ? 1 : count <= 11 ? 0.92 : 0.84,
          "--awake": `${active?.length ?? 0}ms`,
        } as CSSProperties}
      >
        {people.map(({ family, kind, key, order }, index) => {
          const awake = active !== null && !family.leaving && (all || index === middle);
          return (
          <span
            key={key}
            className={`person person-${kind} ${family.leaving ? "person-leaving" : ""} ${
              family.overdue ? "person-overdue" : ""
            } ${awake ? "person-awake" : ""}`}
            style={{
              "--seat": index - (count - 1) / 2,
              "--wait": `${order * 80}ms`,
              "--far": active ? Math.abs(index - middle) : 0,
              "--side": index < middle ? -1 : 1,
            } as CSSProperties}
          >
            <span className="person-rise">
              <Silhouette familyNumber={family.familyNumber} awake={awake} />
            </span>
            {/* Every third figure is enough when all of them awaken. */}
            {awake && (!all || index % 3 === 1) ? <Charge familyNumber={family.familyNumber} /> : null}
          </span>
          );
        })}
      </div>
      {pax === undefined ? null : (
        <div className="aura-gauge">
          {Array.from({ length: PLACES }, (_, index) => (
            <i
              key={index}
              className={`${index < pax ? "gauge-on" : ""} ${index >= normal ? "gauge-extra" : ""}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
