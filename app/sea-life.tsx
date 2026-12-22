// Theme 4's people: one sea creature each, and one kind and colour per family.
// Same frame as the pot's characters, so both share the scene's seating.

const TONES = 5;
const KINDS = 12;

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

function Jellyfish() {
  return (
    <>
      <path className="sea-ribbon" d="M18 36Q13 46 18 54T17 67M26 38Q22 48 27 56T25 69M34 38Q30 48 35 56T34 69M42 36Q38 46 43 54T43 67" />
      <path className="sea-skin" d="M11 36C8 9 52 9 49 36Q44 42 39.5 36Q35 42 30 36Q25 42 20.5 36Q16 42 11 36Z" />
      <circle className="sea-spot" cx="21" cy="19" r="2.4" />
      <circle className="sea-spot" cx="38" cy="18" r="2" />
      <Eye x={23} y={28} />
      <Eye x={37} y={28} />
      <path className="sea-line" d="M28 33Q30 35 32 33" />
    </>
  );
}

function BabyWhale() {
  return (
    <>
      <path className="sea-ribbon" d="M36 20V11M36 11Q30 4 26 10M36 11Q42 4 46 10" />
      <path className="sea-deep" d="M12 43Q9 34 1 25Q12 23 14 32Q19 25 26 30Q21 37 18 43Z" />
      <path className="sea-skin" d="M12 38C18 19 46 15 56 31C62 46 50 58 34 57C20 56 12 50 12 38Z" />
      <path className="sea-belly" d="M20 51Q40 53 57 42Q53 56 34 56Q25 55 20 51Z" />
      <path className="sea-deep" d="M29 46Q25 57 34 61Q41 56 38 47Z" />
      <Eye x={45} y={34} />
      <path className="sea-line" d="M47 43Q52 43 54 39" />
    </>
  );
}

function Axolotl() {
  const gills = "M14 30L3 20Q2 30 11 35ZM11 36L0 38Q4 46 12 42ZM15 44L6 53Q15 56 20 49Z";
  return (
    <>
      <path className="sea-skin" d="M21 44Q18 62 30 70Q42 62 39 44Z" />
      <path className="sea-deep" d={gills} />
      <path className="sea-deep" d={gills} transform="translate(60) scale(-1 1)" />
      <path className="sea-skin" d="M9 37C8 20 52 20 51 37C52 54 8 54 9 37Z" />
      <circle className="sea-spot" cx="16" cy="42" r="3" />
      <circle className="sea-spot" cx="44" cy="42" r="3" />
      <Eye x={20} y={34} />
      <Eye x={40} y={34} />
      <path className="sea-line" d="M23 42Q30 48 37 42" />
    </>
  );
}

function Seahorse() {
  return (
    <>
      <path className="sea-deep" d="M28 13L25 3L33 7L38 0L41 9Z" />
      <path className="sea-deep" d="M23 35L10 34Q10 47 22 48Z" />
      <path className="sea-skin" d="M25 20C24 5 44 4 46 16L58 19V26L45 27Q41 31 43 40Q45 53 33 58Q29 60 31 64Q34 65 35 61L40 63Q37 72 29 71Q20 68 23 58Q17 48 21 36Q26 30 25 20Z" />
      <path className="sea-line" d="M34 36L42 35M33 42L43 42M32 48L41 49" />
      <Eye x={37} y={17} />
    </>
  );
}

/** Slanted, glowing and far too awake. The other eye is the same one mirrored. */
function MonsterEye({ x, y }: { x: number; y: number }) {
  return (
    <>
      <path className="sea-glow" d={`M${x - 5} ${y - 5}L${x + 5} ${y}Q${x + 2} ${y + 5} ${x - 3} ${y + 3}Z`} />
      <circle className="sea-pupil" cx={x} cy={y} r="1.5" />
    </>
  );
}

function Kraken() {
  const arms =
    "M21 44Q3 48 5 30Q7 20 13 25M39 44Q57 48 55 30Q53 20 47 25M23 47Q9 54 12 65Q17 71 21 65M37 47Q51 54 48 65Q43 71 39 65M30 48V68";
  return (
    <>
      <path className="sea-arm-edge" d={arms} />
      <path className="sea-arm" d={arms} />
      <path className="sea-suckers" d="M5 36V37M9 43V44M55 36V37M51 43V44M13 58V59M47 58V59M30 58V59M30 65V66" />
      <path className="sea-skin" d="M30 1C45 12 48 26 44 41Q41 51 30 51T16 41C12 26 15 12 30 1Z" />
      <path className="sea-line" d="M30 9V17M24 15L26 21M36 15L34 21" />
      <MonsterEye x={23} y={33} />
      <g transform="translate(60) scale(-1 1)">
        <MonsterEye x={23} y={33} />
      </g>
      <path className="sea-fang" d="M22 42H38L35 48L32 43L30 48L28 43L25 48Z" />
    </>
  );
}

function Leviathan() {
  const coils = "M5 60Q7 36 16 46T28 56Q40 56 36 32";
  return (
    <>
      <path className="sea-deep" d="M8 56L-1 52L1 69L12 63Z" />
      <path className="sea-deep" d="M6 45L8 31L17 42ZM29 45L20 37L29 33ZM27 32L16 24L28 22ZM30 22L23 8L38 15Z" />
      <path className="sea-coil-edge" d={coils} />
      <path className="sea-coil" d={coils} />
      <path className="sea-suckers" d="M7 53V54M11 45V46M18 50V51M26 55V56M34 50V51M37 41V42" />
      <path className="sea-maw" d="M41 27L58 21L57 42L42 36Z" />
      <path className="sea-skin" d="M27 30C26 13 44 8 60 21L43 28L40 32L45 35L58 41C47 50 29 46 27 30Z" />
      <path className="sea-fang" d="M57 22L55 29L51 24.5L49 31L45 27ZM55 40L53 33L50 38L47 33L45 35Z" />
      <MonsterEye x={39} y={21} />
    </>
  );
}

function LochNess() {
  return (
    <>
      <path className="sea-deep" d="M14 53Q8 66 18 69Q25 63 24 54ZM36 54Q34 67 44 69Q50 62 46 53Z" />
      <path className="sea-deep" d="M10 42L13 32L19 39ZM21 37L27 27L32 37ZM37 28L30 21L39 18Z" />
      <path className="sea-skin" d="M1 45Q8 45 13 41Q20 34 27 38Q38 42 38 28C35 8 46 5 53 9Q61 14 58 21Q55 25 48 23Q46 30 50 42Q53 58 32 59Q8 61 1 45Z" />
      <path className="sea-line" d="M44 7L42 0M50 7L52 0" />
      <path className="sea-suckers" d="M18 47V48M27 46V47M36 48V49M43 34V35" />
      <MonsterEye x={49} y={15} />
      <path className="sea-fang" d="M50 22.5L52 28L54 22.5L56 26L57.5 21Z" />
    </>
  );
}

function Anglerfish() {
  return (
    <>
      <path className="sea-deep" d="M14 40L1 27Q7 40 1 54Z" />
      <path className="sea-deep" d="M16 27L17 14L25 21L29 13L33 20ZM22 54L21 66L34 58Z" />
      <path className="sea-line" d="M32 20Q34 3 47 7" />
      <circle className="sea-halo" cx="50" cy="9" r="8" />
      <circle className="sea-glow" cx="50" cy="9" r="4" />
      <path className="sea-maw" d="M50 25L34 40L54 53Q61 38 50 25Z" />
      <path className="sea-skin" d="M10 40C11 18 38 12 53 26L37 39L57 52C43 65 13 62 10 40Z" />
      <path className="sea-fang" d="M52 27L52 37L47 31L46 40L42 35L40 38.5L38 38ZM56 51L54 42L50 47L47 40L44 44L41 40L38 40Z" />
      <MonsterEye x={31} y={31} />
      <path className="sea-line" d="M18 38Q22 43 18 48" />
    </>
  );
}

// Friends and monsters take turns, so a busy tank always has some of both.
const CREATURES = [
  StripedFish, Kraken, Turtle, LochNess, Jellyfish, Leviathan,
  Octopus, Anglerfish, Axolotl, Puffer, BabyWhale, Seahorse
];
const MONSTERS: unknown[] = [Kraken, LochNess, Leviathan, Anglerfish];

export function SeaCreature({ familyNumber }: { familyNumber: number }) {
  const index = Math.max(0, familyNumber - 1);
  const Creature = CREATURES[index % KINDS];
  const shade = MONSTERS.includes(Creature) ? "dark" : "tone";
  return (
    <svg className={`fig-art sea-${shade}-${index % TONES}`} viewBox="0 -3 60 93" aria-hidden="true">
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
