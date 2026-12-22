// Theme 4's people: one sea creature each, and one kind and colour per family.
// Same frame as the pot's characters, so both share the scene's seating.

const TONES = 5;
const KINDS = 4;

function Eye({ x, y }: { x: number; y: number }) {
  return (
    <>
      <circle className="sea-eye" cx={x} cy={y} r="4.8" />
      <circle className="sea-pupil" cx={x + 0.9} cy={y + 0.3} r="2.7" />
    </>
  );
}

function StripedFish() {
  return (
    <>
      <path className="sea-deep" d="M15 38L2 25Q8 38 2 51Z" />
      <path className="sea-deep" d="M20 27Q28 11 43 24ZM24 50Q28 60 37 53Z" />
      <path className="sea-skin" d="M9 38C16 20 43 17 57 37C44 58 17 56 9 38Z" />
      <path className="sea-band" d="M22 28.5Q18 38 22 48M36 25.5Q32 38 36 51" />
      <path className="sea-deep" d="M29 40Q21 47 30 50Q36 45 29 40Z" />
      <Eye x={46} y={34} />
      <path className="sea-line" d="M47 44Q50 45 52 42" />
    </>
  );
}

function Turtle() {
  return (
    <>
      <path className="sea-skin" d="M15 42Q5 42 3 51Q12 54 20 45ZM39 38C40 28 57 26 58 37C58 45 48 48 39 45Z" />
      <path className="sea-deep" d="M9 45C9 17 42 17 45 45Q27 51 9 45Z" />
      <path className="sea-pale" d="M27 25L34 31L31 39H23L20 31Z" />
      <path className="sea-line" d="M34 31L41 32M31 39L34 46M23 39L20 46M20 31L13 32" />
      <path className="sea-skin" d="M27 45Q25 61 36 62Q42 54 38 44Z" />
      <Eye x={50} y={35} />
      <path className="sea-line" d="M51 42Q54 42 55 40" />
    </>
  );
}

function Octopus() {
  const arms = "M18 42Q17 54 8 54M26 45Q26 57 20 61M34 45Q34 57 40 61M42 42Q43 54 52 54";
  return (
    <>
      <path className="sea-arm-edge" d={arms} />
      <path className="sea-arm" d={arms} />
      <path className="sea-skin" d="M13 37C10 10 50 10 47 37C47 50 13 50 13 37Z" />
      <path className="sea-arm" d="M18 44V46M26 46V48M34 46V48M42 44V46" />
      <circle className="sea-spot" cx="22" cy="22" r="2.6" />
      <circle className="sea-spot" cx="29" cy="19" r="1.8" />
      <Eye x={23} y={34} />
      <Eye x={37} y={34} />
      <path className="sea-line" d="M27 42Q30 45 33 42" />
    </>
  );
}

function Puffer() {
  return (
    <>
      <path className="sea-deep" d="M14 38L3 29Q7 38 3 47Z" />
      {[-80, -50, -20, 10, 40, 70, 110, 140, 170, 200, 230].map((turn) => (
        <path key={turn} className="sea-deep" d="M28 21L32 13L36 21Z" transform={`rotate(${turn} 32 38)`} />
      ))}
      <circle className="sea-skin" cx="32" cy="38" r="18.5" />
      <path className="sea-belly" d="M15.5 43Q32 50 48.5 43Q44 55 32 55T15.5 43Z" />
      <path className="sea-deep" d="M21 37Q12 40 18 46Q25 45 21 37Z" />
      <Eye x={31} y={33} />
      <Eye x={44} y={33} />
      <ellipse className="sea-mouth" cx="38.5" cy="42" rx="2.6" ry="2.2" />
    </>
  );
}

const CREATURES = [StripedFish, Turtle, Octopus, Puffer];

export function SeaCreature({ familyNumber }: { familyNumber: number }) {
  const index = Math.max(0, familyNumber - 1);
  const Creature = CREATURES[index % KINDS];
  return (
    <svg className={`fig-art sea-tone-${index % TONES}`} viewBox="0 -3 60 93" aria-hidden="true">
      <g className="sea-body">
        <Creature />
      </g>
    </svg>
  );
}

/** Blown by a creature that someone tapped. */
export function Bubbles() {
  return (
    <svg className="sea-bubbles" viewBox="0 -3 60 93" aria-hidden="true">
      <circle cx="44" cy="24" r="4" />
      <circle cx="52" cy="28" r="2.6" />
      <circle cx="36" cy="20" r="3.2" />
      <circle cx="48" cy="18" r="5" />
    </svg>
  );
}

/** Nobody inside yet: a starfish waits on the sand. */
export function Starfish() {
  return (
    <svg className="sea-star" viewBox="0 0 60 56" aria-hidden="true">
      <path
        className="sea-star-body"
        d="M30 5L37 21L54 23L41 35L45 52L30 43L15 52L19 35L6 23L23 21Z"
      />
      <Eye x={25} y={28} />
      <Eye x={35} y={28} />
      <path className="sea-line" d="M27 36Q30 39 33 36" />
    </svg>
  );
}
