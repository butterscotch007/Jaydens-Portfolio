/**
 * All project text lives here. To add a photo, put it in src/photos, add its
 * width and height to photos.json, and use its file name (without .webp) below.
 */
export type Photo = { id: string; alt: string; caption?: string }

export type Section = {
  heading: string
  text?: string[]
  photos?: Photo[]
  /** "boards" adds the render/photo slider, "arc" the electric frame. */
  feature?: "boards" | "arc"
}

export type Project = {
  slug: string
  title: string
  summary: string
  context?: string
  cover: Photo
  sections: Section[]
}

export const projects: Project[] = [
  {
    slug: "nanyang-venture-formula",
    title: "Nanyang Venture Formula",
    summary:
      "Low-voltage electronics and hands-on fabrication for NTU's electric Formula Student race car.",
    context: "Junior engineer, Low Voltage Subsystem, 2026 electrical team",
    cover: {
      id: "nvf-chassis",
      alt: "The race car's bare steel tube chassis on slick tyres in the workshop",
    },
    sections: [
      {
        heading: "Joining the team",
        text: [
          "Joining Nanyang Venture Formula as a junior engineer in the Low Voltage Subsystem was a turning point in my engineering development. I moved from independent, hobby-level tinkering to working inside a structured technical team, building a complex electric race car.",
        ],
        photos: [
          { id: "nvf-00", alt: "Team members gathered around the race car nose", caption: "The 2026 NTU Formula Student electrical team" },
        ],
      },
      {
        heading: "Designing custom PCBs",
        text: [
          "I design boards in Altium, then test them on the bench. This one is the car's brake system plausibility device (BSPD), designed with Tan Zi Bo.",
        ],
        feature: "boards",
        photos: [
          { id: "tsac-render", alt: "Render of a square green circuit board with three relays, labelled Dummy TSAC, Designed by Jayden", caption: "My Dummy TSAC board, rendered in Altium" },
          { id: "nvf-08", alt: "Close-up of a row of small transistors on a green circuit board", caption: "Surface-mount parts up close" },
        ],
      },
      {
        heading: "Building the car",
        text: [
          "Getting from CAD to track-ready hardware takes a lot of fabrication. My work went beyond the Low Voltage Subsystem into the physical build, where I picked up practical skills in composites, structural welding and high-voltage systems.",
        ],
        photos: [
          { id: "nvf-01", alt: "A welder in a mask and blue overalls joining tubes on the chassis, with bright sparks", caption: "Welding mounting brackets" },
          { id: "nvf-02", alt: "Gloved hands smoothing a sheet of woven carbon fibre", caption: "Laying carbon fibre" },
          { id: "nvf-04", alt: "Tracing a template onto a dark sheet on a workbench", caption: "Tracing out the floor plate to be cut" },
          { id: "nvf-03", alt: "Sparks flying from a grinder at the front of the chassis", caption: "Grinding on the chassis frame" },
          { id: "nvf-05", alt: "Two people wiring a black enclosure at a crowded table", caption: "Wiring an electrical enclosure" },
          { id: "nvf-07", alt: "Orange high-voltage connectors and bundled wires inside a black housing", caption: "Connectors and wiring inside a housing" },
          { id: "nvf-09", alt: "Wheel hubs, brake discs and driveshafts laid out in rows on a green mat", caption: "Hubs, discs and driveshafts laid out" },
          { id: "nvf-06", alt: "One person sitting in the bare chassis while another gives a thumbs up", caption: "Test fitting the seat position" },
        ],
      },
    ],
  },
  {
    slug: "reaction-game",
    title: "Reaction Game",
    summary:
      "A drop-catch game that went from notebook sketch to working prototype, with a change of mechanism halfway.",
    context: "First-year project, NTU EEE garage",
    cover: { id: "reaction-08", alt: "Three students fitting parts to the game's pipe frame in the EEE garage" },
    sections: [
      {
        heading: "From rough sketch to CAD",
        text: [
          "In my first year I took an interactive drop-catch reaction game from a rough sketch to a fully functional physical prototype in the NTU EEE garage. It taught me rapid prototyping, budget management and iterative design.",
        ],
        photos: [
          { id: "reaction-02", alt: "Notebook page titled EEE garage: Falling Sticks Game, with a dimensioned arc and stand", caption: "Early sketch: eight electromagnets on an arc about 2 m up" },
          { id: "reaction-01", alt: "Notebook sketches of ways to fix a magnet to a PVC pipe", caption: "Ways to mount the magnets without drilling" },
          { id: "reaction-03", alt: "Notebook sketches comparing two electromagnet and stick layouts", caption: "Two holder layouts" },
          { id: "reaction-04", alt: "Orange CAD model of a curved arm on a tripod with red sticks hanging from it", caption: "The CAD model" },
        ],
      },
      {
        heading: "The electromagnets overheated",
        text: [
          "My first design used electromagnets to hold and drop the sticks. Testing exposed a critical flaw: they drew current continuously to hold the sticks, and overheated badly.",
          "Instead of forcing a failing concept, I switched to a mechanical release. Micro servo motors only draw significant current for the brief moment they move, so the new design used less power and stayed cool.",
        ],
        photos: [
          { id: "reaction-06", alt: "A small blue servo hanging from a grey pipe on a black clamp", caption: "A micro servo clamped to the pipe" },
          { id: "reaction-07", alt: "Several servos spaced along the underside of a curved pipe", caption: "Servos spaced along the arm" },
          { id: "reaction-09", alt: "A clear box full of labelled wires feeding a circuit board", caption: "Wiring, labelled by pin" },
        ],
      },
      {
        heading: "The finished game",
        text: [
          "The completed system was assembled in the EEE garage, with a sweeping array of overhead servos ready to drop their sticks on command.",
        ],
        photos: [
          { id: "reaction-05", alt: "The full game: a wide curved pipe on a tall stand with sticks hanging from it", caption: "Fully assembled" },
          { id: "reaction-00", alt: "Someone posing with arms out underneath the finished game", caption: "Ready to play" },
        ],
      },
    ],
  },
  {
    slug: "ezlink-ring",
    title: "EzLink Ring",
    summary: "An EZ-Link transit card rebuilt as a ring you can tap at the gate.",
    cover: { id: "ring-02", alt: "Three finished rings worn on one hand, each with a visible chip" },
    sections: [
      {
        heading: "From card to ring",
        text: [
          "This project turned a flat EZ-Link transit card into a wearable NFC ring for everyday tap-and-go travel.",
          "I chemically extracted the passive RFID chip from the card, then re-engineered its antenna loop to fit the profile of a ring. The result combines practical radio frequency principles with resin casting.",
        ],
        photos: [
          { id: "ring-03", alt: "A white plastic card with frayed edges and a square hole where the chip was", caption: "The card after extraction" },
          { id: "ring-04", alt: "A small square chip held in an open palm with fine copper wire", caption: "The chip, with fine copper wire" },
          { id: "ring-05", alt: "Copper wire wound around a black tube with the chip attached", caption: "Winding the new antenna" },
          { id: "ring-01", alt: "Two finished rings, one clear and one copper brown, resting together", caption: "Two finished rings" },
        ],
      },
    ],
  },
  {
    slug: "desktop-tesla-coil",
    title: "Desktop Tesla Coil",
    summary: "A compact spark gap Tesla coil, built from scratch to throw visible arcs.",
    cover: { id: "tesla-00", alt: "A copper-wound Tesla coil with a polished metal top on a small wooden base" },
    sections: [
      {
        heading: "How it works",
        text: [
          "I built a compact, working spark gap Tesla coil (SGTC) to demonstrate high-voltage, high-frequency air-core resonant transformers.",
          "It uses accessible components and a custom chassis. The setup converts low-voltage DC into high-voltage AC discharges that produce visible arcs and excite nearby objects without wires.",
        ],
        feature: "arc",
      },
      {
        heading: "Winding the coil",
        photos: [
          { id: "tesla-01", alt: "Fine copper wire partly wound onto a white tube", caption: "Winding the secondary coil" },
          { id: "tesla-02", alt: "The finished copper winding held in one hand", caption: "The finished winding" },
          { id: "tesla-03", alt: "A glass bulb glowing faintly near the top of the coil", caption: "Lighting a bulb from the coil" },
        ],
      },
    ],
  },
  {
    slug: "arc-furnace",
    title: "Arc Furnace",
    summary: "Salvaged microwave transformers rewound to melt metal with an electric arc.",
    cover: { id: "arc-00", alt: "Glowing hot metal inside a hollowed firebrick, seen from above" },
    sections: [
      {
        heading: "Rebuilding the transformers",
        text: [
          "I re-engineered salvaged microwave oven transformers into a low-voltage, high-current power supply that can drive a continuous electric arc for small-scale heating and metal melting.",
          "By modifying the magnetic circuit and the secondary windings, I turned a hazardous high-voltage source into a controllable, high-amperage supply suited to generating an arc.",
        ],
        photos: [
          { id: "arc-03", alt: "Smoke curling around a firebrick as an arc burns inside it", caption: "The arc burning inside the firebrick" },
          { id: "arc-01", alt: "Gloved hands holding clamps on either side of a firebrick", caption: "Setting up the electrodes" },
          { id: "arc-02", alt: "A white-hot flash that overexposes the whole photo", caption: "The arc, too bright for the camera" },
        ],
      },
    ],
  },
  {
    slug: "3d-printed-camera-lens",
    title: "3D Printed Camera Lens",
    summary: "A disposable camera's plastic lens, adapted to fit a digital camera body.",
    cover: { id: "lens-02", alt: "A black 3D printed lens held between two fingers, with calipers behind it" },
    sections: [
      {
        heading: "Reverse engineering the mount",
        text: [
          "To bring an analog look to a digital camera, I salvaged the plastic lens from a Fujifilm disposable camera and designed a custom, light-tight adapter for it.",
          "The main challenge was reverse engineering both the lens housing and the camera's mounting flange. I used digital calipers to measure the lens diameter and the body's locking mechanism.",
        ],
        photos: [
          { id: "lens-01", alt: "Nine colourful CAD models of threaded rings and mounts", caption: "Adapter parts in CAD" },
          { id: "lens-03", alt: "The printed lens held next to the open camera body", caption: "Checking the fit against the camera body" },
          { id: "lens-04", alt: "The back of a lens mount with gold electrical contacts", caption: "The mount and its contacts" },
          { id: "lens-05", alt: "The camera from above with the printed lens attached", caption: "Fitted, from above" },
          { id: "lens-00", alt: "The finished lens on a white Samsung NX mini camera", caption: "The finished lens on a Samsung NX mini" },
        ],
      },
    ],
  },
]

export const smallBuilds: Photo[] = [
  { id: "converter", alt: "Perfboard with a chip, coloured wires and four red LEDs on a cutting mat", caption: "Binary-decimal converter" },
  { id: "drill", alt: "A small handheld drill made from a motor and battery pack", caption: "DIY mini drill" },
  { id: "buckle", alt: "A black 3D printed hook buckle on a webbing strap", caption: "3D printed buckle" },
]

export const about = [
  "I am a third-year Electrical and Electronics Engineering student at Nanyang Technological University, specialising in Robotics and Advanced Automation.",
  "I have always learned by building, and I like problems that cross disciplines. Each project is a push to take my work from hobbyist experiments towards professional, industry-standard execution.",
]

export const linkedin = "https://www.linkedin.com/in/jaydenheng7/"
