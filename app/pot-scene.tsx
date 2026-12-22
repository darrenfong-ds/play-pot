import type { CSSProperties } from "react";
import { useDancers } from "./dance";
import { Flower, Sprout } from "./flower";
import { useStill } from "./motion";
import { Bubbles, SeaCreature, Starfish } from "./sea-life";
import { tappedPerson } from "./tapped";

// The pot is decoration that also counts: one character per person, one stud
// per place. The numbers beside it carry the same facts for screen readers.

/** Who is in the pot: Theme 1 has characters, Theme 3 flowers, Theme 4 sea creatures. */
export type Cast = "people" | "flowers" | "sea";

export type PotFamily = {
  id: string;
  familyNumber: number;
  adults: number;
  children: number;
  overdue?: boolean;
  leaving?: boolean;
};

const TONES = 5;
const TOPPERS = 4;
const STUDS = 20;

function look(familyNumber: number) {
  const index = Math.max(0, familyNumber - 1);
  return { tone: index % TONES, topper: index % TOPPERS };
}

function Topper({ kind }: { kind: number }) {
  if (kind === 0) {
    return <path className="fig-line" d="M24 11c-1-6 2-9 5-9m1 9c0-6 3-8 7-7" />;
  }
  if (kind === 1) {
    return <path className="fig-hat" d="M12 21C12 9 20 5 30 5s18 5 19 14l9 3c1 3-2 4-6 3Z" />;
  }
  if (kind === 2) {
    return (
      <>
        <circle className="fig-hat" cx="16" cy="9" r="7" />
        <circle className="fig-hat" cx="44" cy="9" r="7" />
      </>
    );
  }
  return (
    <>
      <path className="fig-line" d="M30 12V6" />
      <path className="fig-hat" d="M30 7C22 8 19 4 19 0c7-1 11 2 11 7Zm0 0c0-5 4-8 11-7 0 4-3 8-11 7Z" />
    </>
  );
}

/** Googly whites, popping out behind the pupils. */
function DanceEyes() {
  return (
    <>
      <circle className="dance-eye" cx="22" cy="34" r="7.4" />
      <circle className="dance-eye" cx="38" cy="34" r="7.4" />
    </>
  );
}

function DanceMouth({ move }: { move: number }) {
  return (
    <g className="dance-mouth">
      {move % 2 === 0 ? (
        <ellipse className="dance-sing" cx="30" cy="50" rx="6.5" ry="7" />
      ) : (
        <>
          <path className="dance-grin" d="M18 44h24c0 9-5 13-12 13s-12-4-12-13Z" />
          <path className="dance-tongue" d="M25 51c0-3 10-3 10 0v9c0 7-10 7-10 0Z" />
        </>
      )}
    </g>
  );
}

/** Three joints and a mitten, so each part can trail the one before it. */
function ArmLayer({ layer }: { layer: "outline" | "colour" }) {
  return (
    <g className={`arm-grow arm-${layer}`}>
      <g className="arm-joint">
        <path className="arm-line" d="M0 0V-13" />
        <g transform="translate(0 -13)">
          <g className="arm-joint">
            <path className="arm-line" d="M0 0V-13" />
            <g transform="translate(0 -13)">
              <g className="arm-joint">
                <path className="arm-line" d="M0 0V-11" />
                <circle className="arm-hand" cy="-13" r="5.4" />
              </g>
            </g>
          </g>
        </g>
      </g>
    </g>
  );
}

/** The outline goes under the whole arm, so no joint shows a seam. */
function Arm() {
  return (
    <>
      <ArmLayer layer="outline" />
      <ArmLayer layer="colour" />
    </>
  );
}

/** Drawn over the whole crowd, so a neighbour never hides the arms. */
function DanceArms({ familyNumber }: { familyNumber: number }) {
  return (
    <svg className={`fig-arms fig-tone-${look(familyNumber).tone}`} viewBox="0 0 60 93" aria-hidden="true">
      <g className="arm-left" transform="translate(6 54)"><Arm /></g>
      <g className="arm-right" transform="translate(54 54) scale(-1 1)"><Arm /></g>
    </svg>
  );
}

function Figure({
  familyNumber,
  worried = false,
  move,
}: {
  familyNumber: number;
  worried?: boolean;
  move?: number;
}) {
  const { tone, topper } = look(familyNumber);
  return (
    <svg className={`fig-art fig-tone-${tone}`} viewBox="0 -3 60 93" aria-hidden="true">
      <path
        className="fig-arm"
        d={worried ? "M12 52C3 46 1 36 4 28M48 52c9-6 11-16 8-24" : "M11 54c-6 4-8 10-7 17M49 54c6 4 8 10 7 17"}
      />
      <path className="fig-body" d="M8 90V34C8 19 17 10 30 10s22 9 22 24v56Z" />
      <g className="fig-hair">
        <Topper kind={topper} />
      </g>
      <g className="fig-eyes">
        {move === undefined ? null : <DanceEyes />}
        <circle className="fig-pupil" cx="22" cy="35" r="3.6" />
        <circle className="fig-pupil fig-pupil-right" cx="38" cy="35" r="3.6" />
      </g>
      <g className="fig-cheeks">
        <circle cx="16" cy="43" r="3" />
        <circle cx="44" cy="43" r="3" />
      </g>
      {worried ? (
        <ellipse className="fig-mouth-open" cx="30" cy="47" rx="4" ry="5" />
      ) : (
        <path className="fig-line fig-smile" d="M24 44c3 4 9 4 12 0" />
      )}
      {move === undefined ? null : <DanceMouth move={move} />}
    </svg>
  );
}

function Person({
  familyNumber,
  worried,
  move,
  cast,
}: {
  familyNumber: number;
  worried?: boolean;
  move?: number;
  cast?: Cast;
}) {
  if (cast === "sea") return <SeaCreature familyNumber={familyNumber} />;
  return cast === "flowers" ? (
    <Flower familyNumber={familyNumber} />
  ) : (
    <Figure familyNumber={familyNumber} worried={worried} move={move} />
  );
}

/** One small face, so a card can be matched to its characters in the pot. */
export function FamilyFace({
  familyNumber,
  cast,
}: {
  familyNumber: number;
  cast?: Cast;
}) {
  return (
    <span className="family-face" aria-hidden="true">
      <Person familyNumber={familyNumber} cast={cast} />
    </span>
  );
}

/** A family looking over the top edge of a confirmation sheet. */
export function FamilyPeek({ family, cast }: { family: PotFamily; cast?: Cast }) {
  const people = [
    ...Array.from({ length: family.adults }, () => "adult"),
    ...Array.from({ length: family.children }, () => "child"),
  ].slice(0, 7);
  return (
    <div className="family-peek" aria-hidden="true">
      {people.map((kind, index) => (
        <span key={index} className={`peek-${kind}`}>
          <Person familyNumber={family.familyNumber} cast={cast} />
        </span>
      ))}
    </div>
  );
}

export function PotScene({
  families,
  pax,
  normal = 15,
  cast = "people",
}: {
  families: PotFamily[];
  /** Lights one stud per person. Leave out where the pot is only a picture. */
  pax?: number;
  normal?: number;
  cast?: Cast;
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
  const still = useStill();
  // The flowers sway by themselves and do nothing when tapped.
  const flowers = cast === "flowers";
  const { dancers, dance } = useDancers(!flowers && !still);

  return (
    // Only a bit of fun, so it stays hidden from screen readers and the keyboard.
    <div
      className="pot-scene"
      aria-hidden="true"
      onClick={(event) => {
        const person = tappedPerson(event);
        if (person) dance(person);
      }}
    >
      <svg className="pot-rim pot-rim-back" viewBox="0 0 400 50" preserveAspectRatio="none">
        <path className="pot-hole" d="M-10 10Q200-22 410 10Q200 50-10 10Z" />
      </svg>
      <div
        className="pot-crowd"
        style={{
          "--count": Math.max(1, count),
          "--size": count <= 5 ? 1 : count <= 11 ? 0.86 : 0.74,
        } as CSSProperties}
      >
        {count === 0 && flowers ? (
          <Sprout />
        ) : count === 0 && cast === "sea" ? (
          <Starfish />
        ) : count === 0 ? (
          <span className="pot-eyes"><i /><i /></span>
        ) : (
          people.map(({ family, kind, key, order }, index) => {
            const seat = index - (count - 1) / 2;
            // The rim curves up towards the sides, so people there stand higher.
            const lift = ((2 * seat) / Math.max(count, 8)) ** 2;
            const move = family.leaving ? undefined : dancers[key];
            return (
              <span
                key={key}
                data-person={key}
                className={`fig fig-${kind} ${family.leaving ? "fig-leaving" : ""} ${
                  family.overdue ? "fig-overdue" : ""
                } ${move === undefined ? "" : `fig-dance dance-${move}`}`}
                style={{
                  "--seat": seat,
                  "--lift": lift.toFixed(3),
                  "--wait": `${order * 90}ms`,
                } as CSSProperties}
              >
                <span className="fig-hop">
                  <Person
                    familyNumber={family.familyNumber}
                    worried={family.overdue && move === undefined}
                    move={move}
                    cast={cast}
                  />
                </span>
                {move === undefined ? null : cast === "sea" ? (
                  <Bubbles />
                ) : (
                  <DanceArms familyNumber={family.familyNumber} />
                )}
              </span>
            );
          })
        )}
      </div>
      <svg className="pot-rim pot-rim-front" viewBox="0 0 400 50" preserveAspectRatio="none">
        <path className="pot-body" d="M-10 20Q200 60 410 20V51H-10Z" />
        <path className="pot-lip" d="M-10 10Q200 50 410 10V25Q200 65-10 25Z" />
        <path className="pot-shine" d="M-10 12Q200 52 410 12" />
      </svg>
      {pax === undefined ? null : (
        <div className="pot-studs">
          {Array.from({ length: STUDS }, (_, index) => {
            // A small gap after the normal limit separates the last five.
            const x = 5 + index * 4.6 + (index >= normal ? 2.6 : 0);
            const along = (x * 4 + 10) / 420;
            const y = 17.5 + 80 * along * (1 - along);
            return (
              <i
                key={index}
                className={`${index < pax ? "stud-on" : ""} ${index >= normal ? "stud-extra" : ""}`}
                style={{ left: `${x}%`, top: `${((y / 50) * 100).toFixed(1)}%` }}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}
