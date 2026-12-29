# SPI Campus 3D — real-map analysis for redesign

User supplied a Google Maps satellite screenshot (2026-12-28) and said the
current 3D campus does not match the map at all; analyse the map deeply
first, then redesign. Screenshot file:
`workspace/user/media_library/image/Screenshot_2026-12-28-23-53-38-111_com.google.android.apps.maps.jpg`

## Screenshot orientation (critical)
- The screenshot is ROTATED: the compass needle points to the upper-right,
  so screen-up is roughly north-west and screen-right is roughly north-east.
  Do not copy screen positions literally; convert to north-up first.
- Labels visible: Computer Building (upper centre), Sylhet Polytechnic
  Institute Jame Mosque (upper right), Cycle Stand (right, below mosque),
  Sylhet Polytechnic Institute main label + long main building roof
  (centre-right, roof running diagonally on screen), Vision Library and
  Stationery-2 (centre, below main label), Khojarkhola Government Primary
  School (left-centre, outside campus), Sylhet Polytechnic Institute Gate
  (bottom centre-right), Sylhet Technical School & College (bottom left),
  Sports Heaven / Fitness Heaven Gym + Technical Rd (bottom right),
  Surma River (bottom-right corner label).
- A wide road curves across the lower part of the screenshot past the gate.
- Dense tree cover over most of the campus; residential blocks west/north-west
  on screen.

## North-up ground truth (OpenStreetMap, checked 2026-12-28)
- Institute coordinate approx 24.88461, 91.85828, Technical Road, Sylhet.
- Surma River runs EAST-WEST NORTH of the campus.
- Kazir Bazar Bridge road runs NORTH-SOUTH along the EAST side of campus,
  then curves south-east. Technical Road / gate are on the EAST/SOUTH-EAST
  side, not the north.
- Largest campus building in OSM: long EAST-WEST block (about 99 x 36 m)
  just south of the institute coordinate — the main academic building.
- Campus pond in OSM: large water body (about 81 x 53 m) immediately
  SOUTH of that main academic building.
- Another large building cluster NORTH-WEST of the main building
  (about 67 x 43 m footprint) — consistent with the Computer/EMT building
  being north-west, not due west across the pond.
- Transforming screenshot label positions by the compass rotation puts:
  mosque north/north-east of the main building, cycle stand near the
  mosque/east side, computer building west-north-west, gate south-east,
  Khojarkhola school south-west outside, Technical School south across
  the road, sports/fitness south-east across the road.
  Verify mosque/cycle-stand/hostel positions against the screenshot and
  public map data before finalising; label pins are approximate.
- Campus facts: about 20 acres; one 3-storey academic building, one
  2-storey Computer & Electromedical building, two boys' hostels, one
  women's hostel, one mosque, two playgrounds, one deep pond, principal's
  bungalow, teachers'/staff quarters, dense mango/jackfruit/coconut/
  betelnut trees. Architects Muzharul Islam & Stanley Tigerman.

## What is wrong in the current 3D layout (must fix)
Current scene (workspace/spi-campus-3d/index.html) is invented:
gate on the north (z=-72, text even says "north Technical Road"), pond in
the centre, academic building as a long NORTH-SOUTH block east of the pond,
CST building due west of the pond, mosque south of the main building,
playground/hostels/railway placed by guesswork, no Surma River, no bridge
road curve, minimap drawn from the invented layout.
Descriptions in the place list repeat these wrong directions.

## Redesign requirements
1. Rebuild the campus layout NORTH-UP to match the real map: river along
   the north edge, bridge/Technical Road along the east curving south-east,
   main gate south-east on that road, main academic building as a long
   east-west block, pond immediately south of it, computer/EMT building
   north-west, mosque and cycle stand on the north/east side per the
   screenshot, playground(s) and hostels in map-consistent positions,
   dense tree cover, surrounding context (residential west, Technical
   School south across the road) where it helps orientation.
2. Update every place button, camera position/target, minimap drawing and
   Bengali description so directions (north/south/east/west) are correct.
3. Keep all existing features: auto tour, 14 place buttons, day/evening/
   night/cloudy, rain, walk mode, minimap, info panel, bundled Three.js.
4. Verify with a top-down screenshot and compare side-by-side against the
   user's satellite screenshot (accounting for its rotation) and the
   north-up layout above; also verify desktop + mobile rendering and that
   tour/buttons still work. Report honestly anything that could not be
   verified from the map (e.g. exact hostel positions).

## Building appearance from online photos (checked 2026-12-29)
- Main gate: WHITE concrete archway across the road with large black
  Bengali lettering "সিলেট পলিটেকনিক ইনস্টিটিউট" on the lintel, two round
  emblems flanking the text, metal gate below, paved walkway with green
  hedges and trees inside, small flagpoles at the sides. Not red-brick
  pillars. (Photos: polytechnicinfo.com, steemitimages @mdjubair.)
- Pond + academic building: long 2-3 storey exposed-brick and concrete
  building across the pond, rows of windows, covered walkways; a weathered
  brick pillar with red-painted top rises from the pond; palms and dense
  trees on the banks; low fence/railing at the water edge.
  (Wikimedia Commons: Sylhet_Govt._Polytechnic_institute_-_01.jpg)
- Campus view: white/light concrete multi-storey blocks with repetitive
  grid windows and balconies behind trees across the pond, and a tall
  DARK BRICK TOWER rising above the tree line apart from the main block
  (modernist, Muzharul Islam era). Concrete benches and low brick walls
  at the pond edge. (Wikimedia Commons: Sylhet_polytechnic_institute.jpg;
  official site sylhet.polytech.gov.bd photo.)
- Orange/terracotta building visible behind the gate through trees.
- Mosque photo results were mostly other mosques — do not copy those;
  verify the campus mosque appearance from Google Maps photos if possible,
  otherwise keep it modest and say so.

## CORRECTION — Google Maps satellite + photos checked in browser 2026-12-29
This supersedes the direction guesses above where they conflict. Observed
north-up satellite + place photos (no sign-in), pin approx 24.88420,91.85805:
- Surma River immediately NORTH, east-west. Kazir Bazar Bridge north-south
  in the NE. Technical Road along the south bank, NW-SE; bridge-approach
  road curves in a broad arc southward along the EASTERN side.
- MAIN GATE: north-eastern edge of campus, south side of Technical Road,
  west of bridge junction. Long straight tree-lined internal drive runs
  SOUTH from gate to academic buildings. "Gate-2" just north/NE of main
  academic building. Green entrance field east of the drive.
  (NOT south-east as first guessed.)
- Main academic building: long east-west block, north-central campus,
  pale flat roof, set back south of Technical Road behind trees/drive.
  Photos: 3-storey white/off-white concrete, grey trim/columns, large
  dark louvered windows, colonnaded veranda fronts, flat roof + parapet.
  Red "SPI" letters in a planter by pond-side walkway.
- Pond: dark-green roughly rectangular, immediately SOUTH of main
  building, slightly east of centre, oriented roughly north-south,
  tree-lined banks, low red-and-white/grey railing. Green reflective water.
- JAME MOSQUE: south-western side of the pond, SW of main building,
  under trees, between pond and hostels/playground.
  Photo: single-storey TURQUOISE/AQUA concrete, shallow-arched entrance
  facade with calligraphy, three dark doors, flat roof slabs, corrugated
  lean-to verandas, NO dome visible, small loudspeaker/minaret-like
  structure behind right side, low white boundary wall + grille gate.
  (NOT north/east, no white dome/minaret as in old design.)
- COMPUTER BUILDING: SOUTH of pond/mosque, at north-western edge of the
  large southern playground; roof obscured by trees, footprint unverified.
  (NOT north-west of main building.)
- Cycle stand + parking: WEST/NORTH-WEST of main academic building,
  small paved area. Workshop label also west of main building.
- SPI PLAYGROUND: large bare tan/brown rectangular field in SOUTHERN
  campus, south of pond + Computer Building. Smaller green field SW;
  green entrance field NE.
- Hostels: western/south-western campus among trees, incl. Adarsha
  Chhatrabas SW of mosque; other hostel labels west/north-west.
- Surroundings: Sylhet Technical School & College NORTH/NORTH-EAST of
  campus south of Technical Road, west of bridge-approach curve, long
  reddish/pale roofs. Shahparan Govt College east of curve. Khojarkhola
  east/south-east of pond in dense housing. Dense housing east/SE;
  greener/open west/SW.
- Gate photo (Mar 2024): rectangular flat-lintel concrete portal painted
  PALE BLUE + WHITE (not curved arch), gold/yellow Bengali lettering +
  "SYLHET POLYTECHNIC INSTITUTE" in English, Bangladesh emblem left,
  institute logo right, silver vehicle gate + green pedestrian gate with
  red circular motif, guard hut right, brick boundary wall left,
  tree-lined internal road. Caveat: photo may be Gate-2 vs main gate.

## User's own annotated screenshots (2026-12-29) — AUTHORITATIVE, overrides above
Files:
- workspace/user/media_library/image/Screenshot_2026-12-29-00-19-13-526_com.google.android.apps.maps-edit.jpg (southern part)
- workspace/user/media_library/image/Screenshot_2026-12-29-00-21-03-414_com.google.android.apps.maps-edit.jpg (northern part)
Orange Bengali numerals/arrows drawn by the user. User explained (Bengali):
"1 is the main gate, road goes beside it, in front trees and shops, then
the river. 2 is the old hall (পুরাতন হল). 3 is the playground (খেলার মাঠ).
Beside 2, that side was also a field before, now it has পানা (water
hyacinth / weed-covered water) there. 4 is an academic building; the name
is written above it there, give it that name."
What the screenshots themselves show (north-up, compass up):
- Pond labelled "Pond of Sylhet Polytechnic Institute" is NORTH of the big
  main academic building roof; Jame Mosque and Cycle Stand are EAST/
  north-east of the pond; Computer Building label is north-west of pond.
  This contradicts the earlier browser/OSM reading (pond south of main
  building, mosque SW of pond, computer south) — TRUST THE USER'S
  SCREENSHOTS + labels over that reading and re-verify on the map.
- Main academic building: very large flat roof, centre-right, label
  "Sylhet Polytechnic Institute" on its west side; Gate-2 label at its
  south-west, south of the building across trees; an east-west road/path
  and dense tree strip south of Gate-2.
- Southern screenshot: Technical Road runs east-west along the SOUTH;
  bridge-approach road curves on the WEST. Two big green fields centre:
  west field with a long old-hall building at its southern edge (dark
  rectangular courtyard/water inside its compound), east field =
  playground; কারিগরি আঞ্চলিক কার্যালয় (Regional Directorate office)
  north of the east field; shops/libraries/pharmacy along Technical Road
  south of the fields (Mukti Pharmacy, Anika Library etc.).
- User numbers drawn: ৬ -> pond, ৭ -> main academic building,
  ৪ -> Gate-2 area, ৫ -> tree strip/road south of Gate-2 (second image);
  ২ -> old hall, ৩ -> playground, ১ -> west field / regional office area
  (first image). User's spoken numbering may not perfectly match drawn
  numerals; follow his spoken descriptions + screenshot labels, and keep
  place names exactly as labelled on the map (e.g. academic building
  named "Sylhet Polytechnic Institute" as written above it).

User follow-up (2026-12-29, spoken numbering): 5 = RAILWAY LINE — the
white/light strip running east-west south of Gate-2 is a railway, NOT a
road; model it as railway tracks. 6 = second gate (Gate-2). 7 = academic
building. 8 = pond, in front of (north of) the academic building. To the
LEFT (west) of the 7/8 area are the TEACHERS' QUARTERS (শিক্ষকদের কোয়ার্টার)
— the building cluster west of the pond/academic building, near
শাপলা কোয়ার্টার label. Use these names/positions in the redesign.

User follow-up 2 (2026-12-29, northern screenshot
Screenshot_2026-12-29-00-22-23-963...maps-edit.jpg): 9 = another BIG
playground (the large tan/brown field north of the Computer Building).
10 = Computer Building (name labelled on map). 11 = Surma Chhatrabas
(সুরমা ছাত্রাবাস, hostel) beside the mosque/north-east of pond. Mosque on
one side of the pond, cycle stand beside the academic building on the
other side, Surma hostel beyond, pond in the middle, ROAD AROUND THE
POND on all sides. On the left/west there is a big WATER TANK (ট্যাংকি);
the road beside the tank leads to the teachers'/residential quarters.
Computer Building in front (north of pond), playground beyond it (north).
User: look carefully, stop messaging, then build.

User photo 2026-12-29 (Screenshot_2026-12-29-00-51-42-962_com.facebook.lite.png):
SURMA CHHATRABAS (সুরমা ছাত্রাবাস) — large RED-BRICK hostel, 4-5 storeys,
stepped/blocky modernist massing, recessed balconies/windows in vertical
bays, flat roofs with small rooftop structures, name written on side wall.
In front: the pond with a brick GHAT (steps/platform with low brick
benches/walls), TWO rectangular concrete blocks standing in the pond
water, palm trees and paved path along grassy bank. User: mosque is in
front of/near the hostel, playground to the left/beyond. Model hostel as
red brick (not white), pond ghat + two blocks in water, palms on bank.

User photo 2 (Screenshot_2026-12-29-00-52-25-403_com.facebook.lite.png):
wide view — red-brick Surma hostel centre-left across the pond, MOSQUE at
right: low single-storey building with WHITE arched facade/front, flat
roof, set among palms; playground green field at far left; pond foreground
with ghat + concrete blocks, pink/red flower beds and palms along bank
path. Mosque is low + white-arched in this photo (not turquoise dome).

User photos 3-4 (academic building, older photos): long 3-storey WHITE/
light-grey concrete academic building, strong vertical concrete fins/
columns forming grid bays, dark recessed windows, flat roof with small
parapet blocks, taller white stair tower at one end with flat canopy roof.
Narrow canal/pond strip directly in front, brick blocks in water, green
field foreground. Second photo: academic building along pond with bank
path + low railing, brick ghat with steps, two brick blocks in pond, and
at right a TALL RED-BRICK WATER TANK TOWER (পানির ট্যাংকি) with open
framework top; teachers' quarters beside/behind the tank.

User photo 5: pond foreground (ghat + blocks, palm bank, white boundary
wall), beyond it the tall WATER TANK tower — brown weathered concrete,
four massive legs/fins, square tank head with protruding beams at top —
and beside/behind it TEACHERS' QUARTERS: several red-brick 4-storey
residential blocks with plain brick end walls, recessed balcony bays,
green lawns and paths between. Academic building roof corner foreground.

User photo 6: COMPUTER BUILDING aerial — long flat-roofed block (pale
roof, central raised strip), 2-3 storeys, grid window bays partly hidden
by dense trees in front, pond directly in front (south), big playground
field behind (north-east), town buildings beyond. Model as long flat-roof
block behind trees facing pond, playground behind it.

User photo 7: MAIN GATE entrance road — long straight paved road into
campus, gate visible far centre under trees, water tank tower in distance.
Left side: big green field and a pink single-storey PRIMARY SCHOOL
building with rusty pitched roof and veranda columns. Right side:
building "4" — white/light-blue 3-storey block with tall columns/portico,
dark windows, pale green flat roof, red-brick end wall, walled garden.
Model entrance drive with field+primary school left, building 4 right.

User photo 8: building 4 close aerial — white/light-blue 3-storey,
brown/red vertical strips between window bays, tall white columns forming
deep central portico/entrance, pale green flat roof, red-brick end wall,
own white arched gate in boundary wall opening onto entrance road,
playground (wet green field) to its right, town buildings behind.

User photo 9: pond foreground (green reflective water), COMPUTER BUILDING
across the pond — long 2-storey white/grey block with veranda columns and
dark windows, heavily shaded by tall trees, bank road/railing in front;
playground field visible through trees to the right; Surma hostel at far
right edge. Computer building sits low behind trees facing pond.

User photo 10: academic building right (white fin-grid, louvered windows),
paved road directly in front with red-and-white railing/balustrade along
building, colourful alpana circle painted on road, bougainvillea pink
flowers over railing, big trees + lamp posts + banners left. User: at the
far end of this front road is the CYCLE STAND; turning left along road,
MOSQUE a little ahead. Place cycle stand at end of academic front road,
mosque left/ahead from there.

User photo 11: GATE-2 (দ্বিতীয় গেট) — white rectangular portal, Bengali
"সিলেট পলিটেকনিক ইনস্টিটিউট" on lintel, Bangladesh emblem left + institute
logo right, slatted pergola under lintel, silver metal sliding gate,
colourful flags + posters, building immediately right, trees inside.
User sequence: road crosses OVER the railway, then Gate-2, then straight
road: RIGHT = academic building, LEFT = teachers' quarters + water tank,
then SHAHID MINAR, and pond in front of Shahid Minar. Model Shahid Minar
between quarters/tank area and pond; Gate-2 as described.

User correction 2026-12-29 (screenshot of current 3D): building 4 beside
playground does not look good — rebuild it beautifully exactly like his
photo (white/light-blue 3-storey, brown vertical strips, tall white
columns, deep portico, pale green roof, red-brick end wall, arched gate).
Between that building and the railway there is another house: the CANTEEN
(ক্যান্টিন) — add it in that gap. User will give remaining corrections next.
Note: caption in screenshot wrongly reads "৮ · পুকুর" over playground view —
check stop captions match what camera shows.

User correction 2: move building 4 FORWARD to the road — no gap/trees
between road and building; small gate right at road, then building
immediately behind it. Canteen on left LONG and BIGGER, with a proper
gap between canteen and building. May shrink the school/playground field
to make room.

User correction 3 (2026-12-29): canteen seating area is on the wrong
side — flip it: seating/umbrellas on the RAILWAY side of the canteen,
not the building side. Just mirror it.

User correction 4 (2026-12-29, satellite vs design): between road and
railway, playground/building 4/canteen are OK, but LEFT/west side extra
buildings in design are wrong/too many — remove them, match his map:
west = curved bridge road, east of it open green field with only a small
L-shaped building at its NW corner, U-shaped old hall at SW, entrance
road centre N-S, main gate at south end on Technical Road, building 4 +
canteen east of entrance road, sports field SE. No invented blocks west.
User correction 5: the road on the left curves away to the LEFT (west/
north-west, bridge approach), but design bends it right/inward — fix
curve direction to match map.
User correction 6: boundary must NOT be square/rectangular — boundary
follows the actual area shape from the map. The পানা area should look
like a field — just grass (green field surface, not lily-pad water).
User correction 7: road from Gate-2 to Computer Building must be
STRAIGHT. Academic building moves further RIGHT (east) and slightly
angled/tilted upward, with much more space on its right side.
User correction 8: buildings are glued to the pond — wrong. Narrow
walking path/road around the pond on all sides for people, with students
walking on it visible (animated people).
User correction 9 (annotated screenshots): small building south of
railway marked X = REMOVE. Building north of railway marked 1 = POWER
STATION / substation (label it). C = Computer Building moves further
RIGHT (east). Spot marked 2 (grass west of pond, south of computer
building, near Shahid Minar) = GIRLS' HOSTEL building there.
User correction 10: remove the veranda/canopy structure in front of
academic building. Front must match his real image: road directly in
front, red-and-white railing/balustrade along building, alpana circle
on road, bougainvillea, big trees, lamp posts/banners, students.
User correction 11: flower line/beds go WITH THE BUILDING side, not
pond side. Beside the pond is the ROAD. Order from pond: pond -> road
-> flower line -> building.
User correction 12: make Gate-2 more beautiful; lintel text =
"সিলেট সরকারি পলিটেকনিক ইনস্টিটিউট"; add institute LOGO (user image:
workspace/user/media_library/image/Screenshot_2026-12-29-11-02-13-123_com.facebook.lite.png
— shield crest, book, stars, laurel, Sylhet Govt. Polytechnic Institute).
User correction 13: Shahid Minar off the road, inside marked area at
pond SW bank (circled). Pond size bigger. Computer Building further
right (east) again.
User request: when work finished, give FULL PROJECT as ZIP file; user
will work on it with Antigravity IDE. Package source + assets + README
(run instructions) after current edit completes.
