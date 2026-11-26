import { BirdSpecies } from '../types/bird';

const IMG_YELLOW_WARBLER = '/src/assets/images/bird_yellow_warbler_1795727603070.jpg';
const IMG_GREAT_BLUE_HERON = '/src/assets/images/bird_great_blue_heron_1795727604577.jpg';
const IMG_RED_TAILED_HAWK = '/src/assets/images/bird_red_tailed_hawk_1795727605603.jpg';
const IMG_PILEATED_WOODPECKER = '/src/assets/images/bird_pileated_woodpecker_1795727607132.jpg';
const IMG_NORTHERN_CARDINAL = '/src/assets/images/bird_northern_cardinal_1795727608614.jpg';
const IMG_RUBY_THROATED_HUMMINGBIRD =
  '/src/assets/images/bird_ruby_throated_hummingbird_1795727608580.jpg';

export const SAMPLE_SPECIES: BirdSpecies[] = [
  {
    id: 'sample-yellow-warbler',
    commonName: 'Yellow Warbler',
    scientificName: 'Setophaga petechia',
    category: 'Warblers & Songbirds',
    sizeSilhouette:
      'Sparrow-sized (4.7–5.1 in) · Plump, active willow-gleaning warbler with a rounded head and bold dark eye',
    yearsSeen: [2019, 2021, 2023, 2024, 2026],
    coverPhotoId: 'yw-1',
    photos: [
      {
        id: 'yw-1',
        dataUrl: IMG_YELLOW_WARBLER,
        year: 2026,
        dateTaken: '2026-05-14',
        location: 'Magee Marsh Boardwalk, OH',
        plumageTag: 'Adult Male · Breeding',
        caption: 'Singing from emerging spring willow twigs at first light.',
        isFeatured: true,
      },
      {
        id: 'yw-2',
        dataUrl: IMG_YELLOW_WARBLER,
        year: 2024,
        dateTaken: '2024-05-19',
        location: 'Point Pelee National Park, ON',
        plumageTag: 'Head & Eye-Ring Study',
        caption: 'Close view of the plain golden face and dark bead-like eye.',
        focalCrop: { objectPosition: '54% 36%', scale: 1.75 },
        isFeatured: true,
      },
      {
        id: 'yw-3',
        dataUrl: IMG_YELLOW_WARBLER,
        year: 2023,
        dateTaken: '2023-06-03',
        location: 'Montezuma Wetlands, NY',
        plumageTag: 'Breast Streaking Study',
        caption: 'Crisp chestnut-rufous vertical streaks across the bright golden chest.',
        focalCrop: { objectPosition: '50% 56%', scale: 1.65 },
        isFeatured: true,
      },
      {
        id: 'yw-4',
        dataUrl: IMG_YELLOW_WARBLER,
        year: 2021,
        dateTaken: '2021-05-22',
        location: 'Horicon Marsh, WI',
        plumageTag: 'Wing & Tail Detail',
        caption: 'Yellow-edged flight feathers and bright yellow inner tail spots.',
        focalCrop: { objectPosition: '32% 62%', scale: 1.55 },
        isFeatured: true,
      },
      {
        id: 'yw-5',
        dataUrl: IMG_YELLOW_WARBLER,
        year: 2019,
        dateTaken: '2019-05-28',
        location: 'Bear River Migratory Bird Refuge, UT',
        plumageTag: 'Willow Habitat Context',
        caption: 'Typical streamside willow thickets favored during spring migration.',
        focalCrop: { objectPosition: '58% 45%', scale: 1.12 },
        isFeatured: true,
      },
    ],
    plumageVariations: {
      adultMale:
        'Unmistakably radiant golden-yellow from crown to tail with crisp chestnut-red streaks along the breast and flanks. Plain yellow face emphasizes a contrasting black eye.',
      adultFemale:
        'Warm lemon-yellow below and slightly olive-yellow above with faint or absent reddish breast streaks. Retains the signature blank yellow face and bright yellow spots on the underside of the tail.',
      immature:
        'First-year birds (especially immature females) appear duller greenish-yellow or even grayish-olive above with pale buttery underparts, yet still show yellow tail spots and a clean unstreaked face.',
      nonBreeding:
        'In autumn, males keep faint cinnamon chest streaks under slightly greener upperparts, while females and hatch-year birds shift to softer chartreuse tones before migrating to Central and South America.',
    },
    callsAndSongs: {
      mnemonic: '“Sweet, sweet, sweet, I’m so sweet!”',
      earIdTips:
        'A bright, rapid, musical series of 6–9 clear whistled notes that accelerates slightly and finishes with a sharp rising inflection. Listen along sunny willow edges and wet shrubby thickets; flight call is a crisp, buzzy “tzip.”',
    },
    fieldMarks: [
      'Entirely yellow appearance — the only North American warbler with yellow spots inside the tail feathers.',
      'Plain, unmarked yellow face makes the dark glossy eye stand out sharply.',
      'Adult males display fine chestnut-rufous streaks down the breast and sides.',
      'Thick-necked, compact posture with yellow edging on the wing feathers.',
    ],
    lookAlikes: [
      {
        species: 'Wilson’s Warbler',
        howToDistinguish:
          'Slightly smaller with a longer dark tail lacking yellow spots; adult males wear a neat black cap and never have chestnut breast streaks.',
      },
      {
        species: 'American Goldfinch',
        howToDistinguish:
          'Shows bold black wings with white wingbars, a conical seed-eating bill, and a black forehead cap in breeding males.',
      },
      {
        species: 'Orange-crowned Warbler',
        howToDistinguish:
          'Duller olive-yellow overall with a faint dark eye-line, finely blurry streaks, and dark undertail without yellow tail spots.',
      },
    ],
    habitatAndFeeder:
      'Strongly tied to wet deciduous thickets, streamside willows, alder swamps, and lakeside shrub borders. Rarely visits seed feeders, though may pause at shallow backyard birdbaths with moving water during May migration.',
    funFacts: [
      'Yellow Warblers are frequent hosts to Brown-headed Cowbirds — and often outsmart them by weaving a brand-new nest floor right over the intruder’s egg, sometimes stacking up to six stories high.',
      'Males sing up to 3,200 songs in a single day during peak spring courtship.',
      'Across their huge range from Alaska to the Galapagos, coastal mangrove populations develop entirely chestnut-red hoods.',
    ],
    fieldNotes: [
      {
        id: 'fn-yw-1',
        date: '2026-05-14',
        location: 'Magee Marsh Boardwalk, OH',
        text: 'Found three singing males chasing each other through the budding willows just after sunrise. John caught this one pausing for two seconds in golden sidelight right after snatching a midge.',
        createdAt: '2026-05-14T11:30:00.000Z',
      },
      {
        id: 'fn-yw-2',
        date: '2024-05-19',
        location: 'Point Pelee, ON',
        text: 'Heard the classic “sweet-sweet-sweet-I’m-so-sweet” song long before spotting the flash of gold in the shoreline dogwoods.',
        createdAt: '2024-05-19T14:15:00.000Z',
      },
    ],
    createdAt: '2026-01-10T09:00:00.000Z',
    updatedAt: '2026-05-14T11:30:00.000Z',
    isSample: true,
  },
  {
    id: 'sample-great-blue-heron',
    commonName: 'Great Blue Heron',
    scientificName: 'Ardea herodias',
    category: 'Waterfowl, Herons & Shorebirds',
    sizeSilhouette:
      'Very large wader (38–54 in tall, 6 ft wingspan) · Long S-curved neck, dagger bill, slow deep wingbeats',
    yearsSeen: [2018, 2020, 2022, 2024, 2026],
    coverPhotoId: 'gbh-1',
    photos: [
      {
        id: 'gbh-1',
        dataUrl: IMG_GREAT_BLUE_HERON,
        year: 2026,
        dateTaken: '2026-04-06',
        location: 'Bolinas Lagoon, CA',
        plumageTag: 'Adult · Breeding Plumes',
        caption: 'Stalking shallow dawn waters with mirror-still reflections.',
        isFeatured: true,
      },
      {
        id: 'gbh-2',
        dataUrl: IMG_GREAT_BLUE_HERON,
        year: 2024,
        dateTaken: '2024-03-18',
        location: 'Wakodahatchee Wetlands, FL',
        plumageTag: 'Head & Crown Plume Detail',
        caption: 'Trailing black occipital plumes and bright yellow dagger bill.',
        focalCrop: { objectPosition: '46% 42%', scale: 2.0 },
        isFeatured: true,
      },
      {
        id: 'gbh-3',
        dataUrl: IMG_GREAT_BLUE_HERON,
        year: 2022,
        dateTaken: '2022-08-11',
        location: 'Skagit Bay Estuary, WA',
        plumageTag: 'Slate Scapular Plumes',
        caption: 'Delicate lacy gray-blue scapular feathers draped over the folded wing.',
        focalCrop: { objectPosition: '66% 48%', scale: 1.85 },
        isFeatured: true,
      },
      {
        id: 'gbh-4',
        dataUrl: IMG_GREAT_BLUE_HERON,
        year: 2020,
        dateTaken: '2020-10-04',
        location: 'Chincoteague NWR, VA',
        plumageTag: 'Reflection Study',
        caption: 'Patient slow-motion wading across glassy tidal mudflats.',
        focalCrop: { objectPosition: '56% 74%', scale: 1.5 },
        isFeatured: true,
      },
      {
        id: 'gbh-5',
        dataUrl: IMG_GREAT_BLUE_HERON,
        year: 2018,
        dateTaken: '2018-07-22',
        location: 'Bosque del Apache, NM',
        plumageTag: 'Morning Mist Habitat',
        caption: 'Early fog lifting over marsh reeds as the heron scans for minnows.',
        focalCrop: { objectPosition: '52% 48%', scale: 1.1 },
        isFeatured: true,
      },
    ],
    plumageVariations: {
      adultMale:
        'Tall slate-blue body with a white crown bordered by a bold black stripe extending into long trailing plumes. Shaggy gray-white breast plumes and rusty-tinted thighs.',
      adultFemale:
        'Virtually identical to the adult male in coloration and plumes, though averaging slightly smaller with subtly shorter head plumes during the nesting season.',
      immature:
        'Duller gray-brown overall with a solid dark slate crown (lacking the clean white center stripe and long trailing plumes) and more heavily streaked neck.',
      nonBreeding:
        'Adults lose their longest filamentous chest and back plumes in late summer and autumn, and the bill shifts from warm orange-yellow back to duller straw yellow.',
    },
    callsAndSongs: {
      mnemonic: '“Frahnk! Frahnk! Kraaak!”',
      earIdTips:
        'A startlingly deep, guttural, prehistoric-sounding squawk often given when flushed from a marsh edge. At nesting rookeries, pairs exchange soft clacking bill snaps and low groaning contact calls.',
    },
    fieldMarks: [
      'North America’s largest heron: towering blue-gray silhouette with stilt-like legs.',
      'White head with a broad black eyebrow stripe sweeping into trailing black plumes.',
      'Heavy, straight yellowish dagger bill built for lightning-fast strikes.',
      'Flies with neck tucked tightly in an “S” curve and long legs trailing straight behind.',
    ],
    lookAlikes: [
      {
        species: 'Sandhill Crane',
        howToDistinguish:
          'Flies with its neck stretched straight out (never tucked in an S-curve), sports a crimson forehead patch, and gives a rolling musical bugle rather than a harsh squawk.',
      },
      {
        species: 'Little Blue Heron',
        howToDistinguish:
          'Half the size with a sleek dark purplish-maroon neck, two-toned bluish-gray bill with a black tip, and no white crown stripe.',
      },
      {
        species: 'Great Egret',
        howToDistinguish:
          'Similar large stature and slow flight, but completely snow-white with black legs and feet.',
      },
    ],
    habitatAndFeeder:
      'Found across nearly all freshwater and saltwater shorelines — marshes, tidal estuaries, riverbanks, ponds, and even wet meadows hunting voles and gophers.',
    funFacts: [
      'Specialized “powder down” feathers on the chest continually crumble into fine dust that the heron combs through its plumage with a serrated middle claw to clean off fish slime.',
      'Despite standing four feet tall with a six-foot wingspan, hollow bones keep an adult Great Blue Heron weighing only 5 to 6 pounds.',
      'In coastal South Florida, an all-white color morph (Great White Heron) shares the same species identity.',
    ],
    fieldNotes: [
      {
        id: 'fn-gbh-1',
        date: '2026-04-06',
        location: 'Bolinas Lagoon, CA',
        text: 'We stood motionless in the mist for nearly twenty minutes while this heron crept two feet forward, step by agonizingly slow step. The mirror reflection held steady until it speared a small sculpin.',
        createdAt: '2026-04-06T09:45:00.000Z',
      },
    ],
    createdAt: '2026-01-11T09:00:00.000Z',
    updatedAt: '2026-04-06T09:45:00.000Z',
    isSample: true,
  },
  {
    id: 'sample-red-tailed-hawk',
    commonName: 'Red-tailed Hawk',
    scientificName: 'Buteo jamaicensis',
    category: 'Birds of Prey & Owls',
    sizeSilhouette:
      'Large broad-winged hawk (18–26 in, 4 ft wingspan) · Stocky soaring buteo with wide rounded tail',
    yearsSeen: [2018, 2019, 2021, 2023, 2025],
    coverPhotoId: 'rth-1',
    photos: [
      {
        id: 'rth-1',
        dataUrl: IMG_RED_TAILED_HAWK,
        year: 2025,
        dateTaken: '2025-10-21',
        location: 'Hawk Mountain Sanctuary, PA',
        plumageTag: 'Adult · Light Morph',
        caption: 'Scanning autumn meadow grass from a weathered cedar snag.',
        isFeatured: true,
      },
      {
        id: 'rth-2',
        dataUrl: IMG_RED_TAILED_HAWK,
        year: 2023,
        dateTaken: '2023-11-04',
        location: 'Marin Headlands, CA',
        plumageTag: 'Head & Hooked Bill Study',
        caption: 'Sharp yellow cere, intense dark-amber eye, and finely barred crown.',
        focalCrop: { objectPosition: '64% 28%', scale: 2.05 },
        isFeatured: true,
      },
      {
        id: 'rth-3',
        dataUrl: IMG_RED_TAILED_HAWK,
        year: 2021,
        dateTaken: '2021-09-29',
        location: 'Shenandoah Valley, VA',
        plumageTag: 'Russet Tail & Talons',
        caption: 'Warm cinnamon-red upper tail feathers peeking below the folded primaries.',
        focalCrop: { objectPosition: '74% 64%', scale: 1.85 },
        isFeatured: true,
      },
      {
        id: 'rth-4',
        dataUrl: IMG_RED_TAILED_HAWK,
        year: 2019,
        dateTaken: '2019-11-12',
        location: 'Skagit Flats, WA',
        plumageTag: 'Back Scapular V-Pattern',
        caption: 'Mottled white-and-chocolate scapulars visible from perched behind.',
        focalCrop: { objectPosition: '68% 46%', scale: 1.65 },
        isFeatured: true,
      },
      {
        id: 'rth-5',
        dataUrl: IMG_RED_TAILED_HAWK,
        year: 2018,
        dateTaken: '2018-10-15',
        location: 'Cape May Hawkwatch, NJ',
        plumageTag: 'Autumn Meadow Perch',
        caption: 'Classic roadside and meadow-edge hunting vantage point.',
        focalCrop: { objectPosition: '58% 52%', scale: 1.1 },
        isFeatured: true,
      },
    ],
    plumageVariations: {
      adultMale:
        'Rich chocolate-brown back mottled with pale V-shaped scapular patches, clean cream chest above a streaked dark belly band, and the signature brick-red upper tail.',
      adultFemale:
        'Same plumage pattern as the male across regional morphs, but noticeably larger and heavier — often up to 25% heavier in body mass.',
      immature:
        'Lacks the red tail during its first year! Instead wears a pale brown tail with many narrow dark bands, pale yellowish eyes, and clean dark patagial bars along the leading edge of the underwing.',
      nonBreeding:
        'Plumage does not change seasonally, though western migrants introduce extraordinary regional variety including dark-morph birds, rufous-morphs, and pale “Krider’s” Red-tails.',
    },
    callsAndSongs: {
      mnemonic: '“Keee-eeeee-arr!”',
      earIdTips:
        'A piercing, hoarse, descending 2–3 second raspy scream — famously dubbed over Bald Eagles in Hollywood films! Often heard while soaring high on warm midday thermals or defending a nesting grove.',
    },
    fieldMarks: [
      'Dark patagial bars along the leading edge of the underwing (most reliable ID mark in flight for all ages).',
      'Clean pale chest separated by a dark streaked band across the belly.',
      'Adults feature a glowing cinnamon-red upper tail that glows orange when backlit.',
      'Broad, rounded wings held in a slight shallow “V” (dihedral) while soaring.',
    ],
    lookAlikes: [
      {
        species: 'Red-shouldered Hawk',
        howToDistinguish:
          'Slimmer with rusty-barred underparts, bold black-and-white banded tail, and translucent crescent “windows” near the wingtips in flight.',
      },
      {
        species: 'Swainson’s Hawk',
        howToDistinguish:
          'Longer, narrower pointed wings with dark flight feathers contrasting against pale wing linings, plus a dark chest bib rather than a belly band.',
      },
      {
        species: 'Rough-legged Hawk',
        howToDistinguish:
          'Winters in open country; shows a clean white tail base with a broad black terminal band and bold dark wrist commas on the underwing.',
      },
    ],
    habitatAndFeeder:
      'Open fields, farmland, desert scrub, parks, and woodland edges overlooking meadows. Hunts voles, rabbits, squirrels, and snakes from tall solitary perches or soaring patrols.',
    funFacts: [
      'A Red-tailed Hawk’s visual acuity is roughly eight times sharper than a human’s — able to spot a mouse moving in grass from 100 feet overhead.',
      'Courting pairs perform dramatic sky-dances, diving from great heights and locking talons while spiraling together toward the earth.',
      'Mated pairs often stay together for life and reuse the same bulky stick nest year after year.',
    ],
    fieldNotes: [
      {
        id: 'fn-rth-1',
        date: '2025-10-21',
        location: 'Hawk Mountain Sanctuary, PA',
        text: 'Strong northwest winds brought dozens of migrants past the ridge, and this local adult held tight to a dead cedar overlooking the goldenrod meadow below.',
        createdAt: '2025-10-21T16:40:00.000Z',
      },
    ],
    createdAt: '2026-01-12T09:00:00.000Z',
    updatedAt: '2025-10-21T16:40:00.000Z',
    isSample: true,
  },
  {
    id: 'sample-pileated-woodpecker',
    commonName: 'Pileated Woodpecker',
    scientificName: 'Dryocopus pileatus',
    category: 'Woodpeckers & Bark Foragers',
    sizeSilhouette:
      'Crow-sized woodpecker (16–19 in) · Flaming triangular red crest, chisel bill, sweeping white wing patches in flight',
    yearsSeen: [2019, 2020, 2022, 2024, 2026],
    coverPhotoId: 'pw-1',
    photos: [
      {
        id: 'pw-1',
        dataUrl: IMG_PILEATED_WOODPECKER,
        year: 2026,
        dateTaken: '2026-03-15',
        location: 'Hoh Rain Forest, WA',
        plumageTag: 'Adult Male',
        caption: 'Excavating carpenter ants from a moss-draped old-growth hemlock.',
        isFeatured: true,
      },
      {
        id: 'pw-2',
        dataUrl: IMG_PILEATED_WOODPECKER,
        year: 2024,
        dateTaken: '2024-04-28',
        location: 'Adirondack Park, NY',
        plumageTag: 'Crest & Mustache Study',
        caption: 'Red malar (mustache) stripe and full red forehead confirm an adult male.',
        focalCrop: { objectPosition: '37% 30%', scale: 2.0 },
        isFeatured: true,
      },
      {
        id: 'pw-3',
        dataUrl: IMG_PILEATED_WOODPECKER,
        year: 2022,
        dateTaken: '2022-02-19',
        location: 'Great Smoky Mountains, TN',
        plumageTag: 'Excavation & Claws',
        caption: 'Fresh wood chips scattered across mossy bark from chisel-like strikes.',
        focalCrop: { objectPosition: '47% 54%', scale: 1.75 },
        isFeatured: true,
      },
      {
        id: 'pw-4',
        dataUrl: IMG_PILEATED_WOODPECKER,
        year: 2020,
        dateTaken: '2020-05-09',
        location: 'Algonquin Provincial Park, ON',
        plumageTag: 'Tail Prop & Posture',
        caption: 'Stiff, spiny tail feathers brace the body vertically against the trunk.',
        focalCrop: { objectPosition: '42% 68%', scale: 1.55 },
        isFeatured: true,
      },
      {
        id: 'pw-5',
        dataUrl: IMG_PILEATED_WOODPECKER,
        year: 2019,
        dateTaken: '2019-10-12',
        location: 'Cuyahoga Valley, OH',
        plumageTag: 'Old-Growth Woodland',
        caption: 'Mature standing snags provide year-round foraging and roost cavities.',
        focalCrop: { objectPosition: '50% 48%', scale: 1.08 },
        isFeatured: true,
      },
    ],
    plumageVariations: {
      adultMale:
        'Sooty-black body with bold white neck stripes, a dramatic crimson crest extending all the way to the forehead, and a bright red mustache (malar) stripe on the cheek.',
      adultFemale:
        'Equally striking, but easily distinguished by her black-gray forehead (red crest starts behind the eye) and completely black mustache stripe.',
      immature:
        'Resembles adults by autumn, though juveniles show a slightly shorter, paler coral-red crest and softer brownish-black plumage with darker brown irises before turning pale yellow.',
      nonBreeding:
        'Non-migratory year-round resident; plumage remains bold black, white, and crimson throughout winter and summer.',
    },
    callsAndSongs: {
      mnemonic: '“Wuk-wuk-wuk-wuk-wuk!” (deep resonant jungle laugh)',
      earIdTips:
        'A loud, ringing, undulating series of resonant piping notes that rises and falls like a louder, slower Northern Flicker. Listen also for its booming, accelerating-then-slowing territorial drum lasting up to 3 seconds.',
    },
    fieldMarks: [
      'Unmistakably huge — nearly the size of an American Crow.',
      'Flaming triangular red crest paired with crisp zebra-like black-and-white facial stripes.',
      'Rectangular, deep box-shaped feeding holes chiseled into dead trees and fallen logs.',
      'Broad white underwing linings flash dramatically during deep, bounding flight.',
    ],
    lookAlikes: [
      {
        species: 'Northern Flicker',
        howToDistinguish:
          'Much smaller with warm barred brown upperparts, spotted belly, bright white rump patch, and no pointed red crest.',
      },
      {
        species: 'Red-headed Woodpecker',
        howToDistinguish:
          'Half the size with an entirely crimson hood (no crest or cheek stripes) and bold white secondary wing panels.',
      },
    ],
    habitatAndFeeder:
      'Mature deciduous and mixed conifer forests with large standing dead trees and downed logs rich in carpenter ants. Occasionally visits large suet feeders in wooded backyards during winter.',
    funFacts: [
      'A keystone forest engineer: abandoned Pileated Woodpecker roost and nest cavities become vital homes for Wood Ducks, Screech-Owls, Pine Martens, and flying squirrels.',
      'Its rectangular excavations into dead timber can be so deep and forceful that weakened trees occasionally snap in half.',
      'A barbed, sticky tongue wraps around the back of its skull and extends nearly four inches past its bill tip to probe ant tunnels.',
    ],
    fieldNotes: [
      {
        id: 'fn-pw-1',
        date: '2026-03-15',
        location: 'Hoh Rain Forest, WA',
        text: 'We followed the unmistakable echoing thunk-thunk-thunk of chips hitting fern fronds from 80 yards away. Watching wood shavings rain down in quiet old-growth light felt timeless.',
        createdAt: '2026-03-15T10:12:00.000Z',
      },
    ],
    createdAt: '2026-01-13T09:00:00.000Z',
    updatedAt: '2026-03-15T10:12:00.000Z',
    isSample: true,
  },
  {
    id: 'sample-northern-cardinal',
    commonName: 'Northern Cardinal',
    scientificName: 'Cardinalis cardinalis',
    category: 'Backyard Finches, Cardinals & Sparrows',
    sizeSilhouette:
      'Medium songbird (8.3–9.1 in) · Pointed crest, stout triangular coral bill, long tail',
    yearsSeen: [2018, 2019, 2020, 2022, 2024, 2026],
    coverPhotoId: 'nc-1',
    photos: [
      {
        id: 'nc-1',
        dataUrl: IMG_NORTHERN_CARDINAL,
        year: 2026,
        dateTaken: '2026-01-24',
        location: 'Shenandoah Valley, VA',
        plumageTag: 'Adult Male · Winter',
        caption: 'Brilliant scarlet against frost-rimed eastern redcedar berries.',
        isFeatured: true,
      },
      {
        id: 'nc-2',
        dataUrl: IMG_NORTHERN_CARDINAL,
        year: 2024,
        dateTaken: '2024-02-11',
        location: 'Cuyahoga Valley, OH',
        plumageTag: 'Crest & Mask Detail',
        caption: 'Jet-black facial mask framing the stout seed-cracking coral bill.',
        focalCrop: { objectPosition: '50% 28%', scale: 1.9 },
        isFeatured: true,
      },
      {
        id: 'nc-3',
        dataUrl: IMG_NORTHERN_CARDINAL,
        year: 2022,
        dateTaken: '2022-12-18',
        location: 'Blue Ridge Foothills, NC',
        plumageTag: 'Wing & Feather Texture',
        caption: 'Subtle dusty-gray winter feather tips soften the male’s crimson back.',
        focalCrop: { objectPosition: '62% 52%', scale: 1.75 },
        isFeatured: true,
      },
      {
        id: 'nc-4',
        dataUrl: IMG_NORTHERN_CARDINAL,
        year: 2020,
        dateTaken: '2020-01-30',
        location: 'Central Park Ramble, NY',
        plumageTag: 'Juniper Perch Study',
        caption: 'Winter redcedar cones provide shelter and high-energy berries.',
        focalCrop: { objectPosition: '46% 70%', scale: 1.5 },
        isFeatured: true,
      },
      {
        id: 'nc-5',
        dataUrl: IMG_NORTHERN_CARDINAL,
        year: 2018,
        dateTaken: '2018-02-07',
        location: 'Backyard Sanctuary, PA',
        plumageTag: 'Frosty Morning Frame',
        caption: 'First bird at the hedgerow each snowy dawn.',
        focalCrop: { objectPosition: '54% 48%', scale: 1.1 },
        isFeatured: true,
      },
    ],
    plumageVariations: {
      adultMale:
        'Unmistakably brilliant crimson-red from pointed crest to tail tip, accented by a crisp jet-black facial mask and a thick reddish-orange conical bill.',
      adultFemale:
        'Elegantly understated warm fawn-brown and soft buff with warm reddish highlights washed across her crest, wings, and long tail, plus the same bright coral-orange bill.',
      immature:
        'Juveniles look similar to adult females in warm brown, but have a dusky blackish-gray bill until their first autumn molt turns it coral-red.',
      nonBreeding:
        'Cardinals do not molt into a dull winter plumage; fresh autumn feathers simply carry narrow pale grayish fringes that wear away by spring to reveal blazing scarlet.',
    },
    callsAndSongs: {
      mnemonic: '“Cheer, cheer, cheer — purty, purty, purty!”',
      earIdTips:
        'Clear, ringing, slurred whistles repeated in clean musical phrases. Unlike most North American songbirds, both males AND females sing — females often sing softly from the nest to tell their mate when to bring food! Call note is a crisp metallic “chip!”',
    },
    fieldMarks: [
      'Prominent pointed crest that rises and flattens with mood and alertness.',
      'Heavy, triangular coral-orange bill built to crack tough sunflower hulls.',
      'Males glow crimson with a black bib/mask; females glow warm tawny-buff with rosy wing edges.',
      'Long squared tail flicked sharply while hopping through dense shrubs.',
    ],
    lookAlikes: [
      {
        species: 'Scarlet Tanager',
        howToDistinguish:
          'Breeding males have jet-black wings and tail, no crest, no black mask, and a slimmer pale greenish-yellow bill.',
      },
      {
        species: 'Summer Tanager',
        howToDistinguish:
          'All-red male lacks both a pointed crest and a black face mask, and sports a longer pale yellowish bill.',
      },
      {
        species: 'Pyrrhuloxia',
        howToDistinguish:
          'Desert cousin in the Southwest: mostly soft ash-gray with red belly wash and a strongly curved parrot-like yellow bill.',
      },
    ],
    habitatAndFeeder:
      'Woodland edges, overgrown hedgerows, gardens, and dense backyard thickets. Favorite feeder foods are black oil sunflower seeds and safflower seeds on wide platform or hopper feeders.',
    funFacts: [
      'A male cardinal’s vivid red color comes directly from carotenoid pigments in the berries and seeds he eats — brighter males often hold prime territories.',
      'Female Northern Cardinals are among the few North American female songbirds that sing full, complex songs.',
      'Seven U.S. states have adopted the Northern Cardinal as their official state bird — more than any other species.',
    ],
    fieldNotes: [
      {
        id: 'fn-nc-1',
        date: '2026-01-24',
        location: 'Shenandoah Valley, VA',
        text: 'Fresh overnight hoarfrost turned the cedar grove silver-blue, making this male look like a live ember when he hopped onto the berry branch.',
        createdAt: '2026-01-24T08:50:00.000Z',
      },
    ],
    createdAt: '2026-01-14T09:00:00.000Z',
    updatedAt: '2026-01-24T08:50:00.000Z',
    isSample: true,
  },
  {
    id: 'sample-ruby-throated-hummingbird',
    commonName: 'Ruby-throated Hummingbird',
    scientificName: 'Archilochus colubris',
    category: 'Hummingbirds & Flycatchers',
    sizeSilhouette:
      'Tiny aerial jewel (2.8–3.5 in) · Needle-thin straight bill, emerald back, hovering helicopter flight',
    yearsSeen: [2019, 2021, 2023, 2025, 2026],
    coverPhotoId: 'rthum-1',
    photos: [
      {
        id: 'rthum-1',
        dataUrl: IMG_RUBY_THROATED_HUMMINGBIRD,
        year: 2026,
        dateTaken: '2026-07-19',
        location: 'Cape May Meadow, NJ',
        plumageTag: 'Adult Male · Hovering',
        caption: 'Frozen mid-hover sipping nectar from wild crimson bee balm.',
        isFeatured: true,
      },
      {
        id: 'rthum-2',
        dataUrl: IMG_RUBY_THROATED_HUMMINGBIRD,
        year: 2025,
        dateTaken: '2025-08-04',
        location: 'Shenandoah Botanical Garden, VA',
        plumageTag: 'Ruby Gorget Study',
        caption: 'Structural iridescence flashes glowing ruby when angled toward the sun.',
        focalCrop: { objectPosition: '45% 42%', scale: 2.1 },
        isFeatured: true,
      },
      {
        id: 'rthum-3',
        dataUrl: IMG_RUBY_THROATED_HUMMINGBIRD,
        year: 2023,
        dateTaken: '2023-07-28',
        location: 'Finger Lakes, NY',
        plumageTag: 'High-Speed Wing Blur',
        caption: 'Beating 53 times per second in a figure-eight lift stroke.',
        focalCrop: { objectPosition: '32% 48%', scale: 1.8 },
        isFeatured: true,
      },
      {
        id: 'rthum-4',
        dataUrl: IMG_RUBY_THROATED_HUMMINGBIRD,
        year: 2021,
        dateTaken: '2021-08-17',
        location: 'Blue Ridge Parkway, NC',
        plumageTag: 'Bee Balm Nectar Foraging',
        caption: 'Native tubular wildflowers fuel summer breeding and pre-migration fat reserves.',
        focalCrop: { objectPosition: '60% 45%', scale: 1.55 },
        isFeatured: true,
      },
      {
        id: 'rthum-5',
        dataUrl: IMG_RUBY_THROATED_HUMMINGBIRD,
        year: 2019,
        dateTaken: '2019-09-02',
        location: 'Point Pelee, ON',
        plumageTag: 'Late Summer Meadow',
        caption: 'Fueling up heavily before the epic autumn flight south across the Gulf.',
        focalCrop: { objectPosition: '48% 50%', scale: 1.08 },
        isFeatured: true,
      },
    ],
    plumageVariations: {
      adultMale:
        'Iridescent metallic emerald-green crown and back, dusky-white belly, forked dark tail, and a dazzling ruby-red throat (gorget) that looks velvety black in shade and blazes scarlet in direct sun.',
      adultFemale:
        'Matching emerald-green upperparts with a clean, snowy-white throat and chest, buff-washed flanks, and rounded tail feathers tipped boldly with crisp white spots.',
      immature:
        'Young birds closely resemble adult females with white-tipped tails; young males often show fine dusky gray stippling on the throat and sometimes a few stray sparkling ruby feathers by late summer.',
      nonBreeding:
        'Maintains iridescent green and ruby plumage year-round on wintering grounds in southern Mexico and Central America; molts flight feathers during winter.',
    },
    callsAndSongs: {
      mnemonic: '“Tchew-tchew-tchew!” + rapid insect-like wing hum',
      earIdTips:
        'Listens less like a song and more like rapid, high-pitched squeaky chips given during territorial chases around flowers. Listen closely for the unmistakable low velvet buzz of beating wings announcing an arrival before you spot it.',
    },
    fieldMarks: [
      'Only breeding hummingbird across almost all of eastern North America.',
      'Gleaming metallic emerald-green back and crown with slender straight black bill.',
      'Adult male’s ruby gorget flashes brilliantly only when sunlight hits the feathers head-on.',
      'Tiny feet are strictly for perching — hovers effortlessly forward, backward, and even upside down.',
    ],
    lookAlikes: [
      {
        species: 'Rufous Hummingbird',
        howToDistinguish:
          'Occasional autumn wanderer in the East; shows warm rusty-orange sides and tail base rather than clean emerald and white.',
      },
      {
        species: 'Hummingbird Clearwing Moth',
        howToDistinguish:
          'A day-flying hawkmoth that hovers at the same blossoms — look for antennae, curled proboscis, and clear window-pane wings.',
      },
    ],
    habitatAndFeeder:
      'Woodland clearings, wildflower meadows, and flower-rich gardens. Loves native tubular blossoms (bee balm, cardinal flower, trumpet honeysuckle) and clean sugar-water feeders (1 part white sugar to 4 parts water, no red dye).',
    funFacts: [
      'Each autumn, many Ruby-throated Hummingbirds double their body weight to 6 grams and fly nonstop 500 miles across the Gulf of Mexico in a single 18–22 hour crossing.',
      'Their walnut-sized nests are woven from thistle down and spider silk so the walls can stretch as the two pea-sized chicks grow.',
      'To survive chilly nights, they enter torpor — dropping their heart rate from over 1,200 beats per minute down to around 50.',
    ],
    fieldNotes: [
      {
        id: 'fn-rthum-1',
        date: '2026-07-19',
        location: 'Cape May Meadow, NJ',
        text: 'He guarded this patch of scarlet bee balm fiercely all afternoon, returning to the exact same twig every four minutes. John dialed the shutter to 1/4000s and caught the gorget catching the sun just as he hovered.',
        createdAt: '2026-07-19T17:20:00.000Z',
      },
    ],
    createdAt: '2026-01-15T09:00:00.000Z',
    updatedAt: '2026-07-19T17:20:00.000Z',
    isSample: true,
  },
];
