// Theme 3's people: one bloom each, and one kind of flower per family. Same frame
// as the pot's characters, so both share the scene's seating.

const TONES = 5;
const KINDS = 4;

function Petals({ d, turns, className }: { d: string; turns: number[]; className: string }) {
  return turns.map((turn) => (
    <path key={turn} className={className} d={d} transform={`rotate(${turn} 30 26)`} />
  ));
}

function Peony() {
  return (
    <>
      <Petals className="bloom-deep" turns={[0, 45, 90, 135, 180, 225, 270, 315]} d="M30 26C17 19 18 3 26 2Q30 5 34 2C42 3 43 19 30 26Z" />
      <Petals className="bloom" turns={[22, 82, 142, 202, 262, 322]} d="M30 26C20 21 21 10 27 8Q30 10 33 8C39 10 40 21 30 26Z" />
      <Petals className="bloom-soft" turns={[0, 72, 144, 216, 288]} d="M30 26C24 23 25 16 30 15C35 16 36 23 30 26Z" />
      <circle className="bloom-heart" cx="30" cy="26" r="2.6" />
    </>
  );
}

function Orchid() {
  return (
    <>
      <Petals className="bloom-soft" turns={[0, 128, 232]} d="M30 26C22 18 23 5 30 1C37 5 38 18 30 26Z" />
      <Petals className="bloom" turns={[66, 294]} d="M30 26C15 20 16 4 30 2C44 4 45 20 30 26Z" />
      <path className="bloom-deep" d="M30 24C21 27 20 38 25 41Q30 37 35 41C40 38 39 27 30 24Z" />
      <circle className="bloom-heart" cx="30" cy="25" r="3" />
    </>
  );
}

function Hibiscus() {
  return (
    <>
      <Petals className="bloom" turns={[36, 108, 180, 252, 324]} d="M30 26C13 19 14 3 25 1Q30 4 35 1C46 3 47 19 30 26Z" />
      <Petals className="bloom-vein" turns={[36, 108, 180, 252, 324]} d="M30 22V9M28 20L25 12M32 20L35 12" />
      <circle className="bloom-deep" cx="30" cy="26" r="5" />
      <path className="bloom-stamen" d="M30 26Q36 20 42 10" />
      <path className="bloom-heart" d="M42 10m-2.6 0a2.6 2.6 0 1 0 5.2 0a2.6 2.6 0 1 0-5.2 0M37.5 13a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0M41 15a1.8 1.8 0 1 0 3.6 0a1.8 1.8 0 1 0-3.6 0" />
    </>
  );
}

function Frangipani() {
  return (
    <>
      <Petals className="bloom-soft" turns={[0, 72, 144, 216, 288]} d="M30 26C16 22 15 6 26 1C38 1 42 14 30 26Z" />
      <Petals className="bloom" turns={[0, 72, 144, 216, 288]} d="M30 26C24 23 23 15 27 12C32 13 34 19 30 26Z" />
      <circle className="bloom-heart" cx="30" cy="26" r="2" />
    </>
  );
}

const BLOOMS = [Peony, Orchid, Hibiscus, Frangipani];

export function Flower({ familyNumber }: { familyNumber: number }) {
  const index = Math.max(0, familyNumber - 1);
  const Bloom = BLOOMS[index % KINDS];
  return (
    <svg className={`fig-art bloom-tone-${index % TONES}`} viewBox="0 -3 60 93" aria-hidden="true">
      <path className="bloom-stem" d="M30 34C31 54 29 72 30 90" />
      <path className="bloom-leaf" d="M30 72C18 72 10 64 8 53C20 53 29 60 30 72ZM30 80C42 79 50 71 52 60C40 60 31 68 30 80Z" />
      <g className="bloom-head">
        <Bloom />
      </g>
    </svg>
  );
}

/** Nobody inside yet: a seedling waits in the pot. */
export function Sprout() {
  return (
    <svg className="pot-sprout" viewBox="0 0 60 40" aria-hidden="true">
      <path className="bloom-stem" d="M30 14V40" />
      <path className="bloom-leaf" d="M30 24C17 25 8 17 6 5C20 5 29 12 30 24ZM30 24C43 25 52 17 54 5C40 5 31 12 30 24Z" />
    </svg>
  );
}
