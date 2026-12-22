import type { CSSProperties } from "react";
import { AuraField, type AuraMood } from "./aura-field";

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

const TONES = 5;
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

function Silhouette({ familyNumber }: { familyNumber: number }) {
  const index = Math.max(0, familyNumber - 1);
  const outline = FIGURE + HAIR[index % HAIR.length];
  return (
    <svg className={`shade shade-${index % TONES}`} viewBox="-4 0 88 90" aria-hidden="true">
      <path className="shade-glow" d={outline} />
      <path className="shade-rim" d={outline} />
      <path className="shade-body" d={outline} />
      <path className="shade-coat" d="M31 47L40 68L49 47M40 68V90" />
      <path className="shade-eyes" d="M33.5 25.5L38 27.2M46.5 25.5L42 27.2" />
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

  return (
    <div className="aura-scene" aria-hidden="true">
      <AuraField
        mood={mood}
        fill={(pax ?? Math.max(count, 8)) / PLACES}
        resting={count === 0}
      />
      <div
        className="aura-crowd"
        style={{
          "--count": Math.max(1, count),
          "--size": count <= 5 ? 1 : count <= 11 ? 0.92 : 0.84,
        } as CSSProperties}
      >
        {people.map(({ family, kind, key, order }, index) => (
          <span
            key={key}
            className={`person person-${kind} ${family.leaving ? "person-leaving" : ""} ${
              family.overdue ? "person-overdue" : ""
            }`}
            style={{
              "--seat": index - (count - 1) / 2,
              "--wait": `${order * 80}ms`,
            } as CSSProperties}
          >
            <span className="person-rise">
              <Silhouette familyNumber={family.familyNumber} />
            </span>
          </span>
        ))}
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
