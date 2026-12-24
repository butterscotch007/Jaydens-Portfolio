/**
 * All project text lives here. README.md explains how to add projects and photos.
 * A photo's id is its file name in src/photos, without ".webp".
 */
/** "wide" gives a photo the full width of the page. */
export type Photo = { id: string; alt: string; caption?: string; wide?: boolean }

export type Section = {
  heading: string
  text?: string[]
  photos?: Photo[]
  /** Shows the photos side by side in three equal columns. */
  thirds?: boolean
  /** "boards" adds the render/photo slider, "arc" the electric frame, "controller" the 3D model, "game" the reaction game. */
  feature?: "boards" | "arc" | "controller" | "game"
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
      id: "car-top-view",
      alt: "The finished NVF-3 race car, number 89, with black carbon fibre panels and a red steel frame",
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
          { id: "nvf-chassis", alt: "The race car's bare steel tube chassis on slick tyres in the workshop", caption: "The bare chassis on its wheels", wide: true },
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
      {
        heading: "Three generations of cars",
        text: [
          "NVF-3 is the team's third car. We named it ChiTu (赤兔). It builds on what our seniors passed down: they pushed the limits, found what failed and came up with solutions.",
        ],
        thirds: true,
        photos: [
          { id: "nvf-1-chassis", alt: "Render of a black tubular steel chassis with a low roll hoop", caption: "NVF-1" },
          { id: "nvf-2-chassis", alt: "Render of a blue tubular steel chassis with a taller, pointed roll hoop", caption: "NVF-2" },
          { id: "nvf-3-chassis", alt: "Render of a red tubular steel chassis with a tall, pointed roll hoop", caption: "NVF-3, ChiTu" },
        ],
      },
      {
        heading: "The road to FSEC 2026",
        text: [
          "Formula Student Electric China (FSEC) was the goal for NVF-3. I spent most of my time cleaning up the car's wiring, and I'm very proud of how it turned out.",
          "The months before were a rollercoaster. There were minor setbacks with a supplier, and a major one with the driver: I crashed the car during testing. Even flying our crate out of Singapore was a headache.",
        ],
        photos: [
          { id: "fsec", alt: "Jayden smiling up from beside the bare chassis, with its motor controller, orange cables and wiring in view", caption: "Working on the wiring" },
          { id: "fsec-01", alt: "The red car seen head-on at night with a driver on board and a green light glowing on its roll hoop", caption: "Testing the car at night" },
          { id: "fsec-02", alt: "Jayden and a teammate in high-visibility vests looking at a laptop outdoors at night", caption: "On the laptop between runs" },
          { id: "fsec-05", alt: "A selfie of Jayden with teammates gathered around the car at night", caption: "With the team at a night testing session" },
        ],
      },
      {
        heading: "Racing in China",
        text: [
          "FSEC ran from 16 to 21 November 2026 in Hefei. NVF-3 passed all 12 technical inspections and raced in every dynamic event, both firsts for the team. Our overall score was 57.1% higher than at FSEC 2024.",
          "I also got to be one of the drivers. And the wiring got noticed: students from other teams and the competition judges complimented how neat the harness was.",
          "It wasn't a perfect run. Electrical reliability problems ended our Endurance event early, so that is the first thing to fix.",
        ],
        photos: [
          { id: "fsec-07", alt: "Jayden in a pink vest holding a printed NTU document while an official checks a clipboard beside him", caption: "Going through our documents with an official" },
          { id: "fsec-06", alt: "The car on track with a helmeted driver at the wheel", caption: "NVF-3 on the move at FSEC" },
          { id: "fsec-03", alt: "Two drivers in black race suits and white balaclavas posing for the camera", caption: "Suited up to drive" },
        ],
      },
      {
        heading: "Next: NVF-3.5",
        text: [
          "We are now upgrading the car to NVF-3.5. It keeps the NVF-3 chassis, moves the low-voltage system from 12 V to 24 V and adds an aero package. We plan to race it at Formula Student UK, at Silverstone, in July 2027.",
        ],
      },
    ],
  },
  {
    slug: "drone-controller",
    title: "Drone Controller",
    summary: "A handheld controller with two radio modes: Bluetooth and ESP-NOW.",
    cover: { id: "btc-01", alt: "The finished red controller from above, with two metal sticks, two shoulder buttons and two toggle switches" },
    sections: [
      {
        heading: "Take it apart",
        text: [
          "I wanted a proper controller for playing a drone simulator, but the ones in shops cost quite a lot. So I designed and built my own.",
          "It works in two ways. Bluetooth connects it wirelessly for the simulator, and ESP-NOW sends the controls straight to another ESP32 board without needing a Wi-Fi network.",
        ],
        feature: "controller",
      },
      {
        heading: "Designing the case",
        text: [
          "The case is in two halves, drawn in Onshape and 3D printed. The top half carries everything: holes for both gimbals, cut-outs for the shoulder buttons and USB-C ports, and a printed cradle for the battery.",
        ],
        photos: [
          { id: "btc-03", alt: "CAD model of the case in blue and grey, with two round gimbal holes and square button cut-outs", caption: "The case in Onshape" },
          { id: "bt-02", alt: "A white version of the controller resting on an open hand, showing its shoulder buttons and USB-C ports", caption: "The white version, from the USB-C side" },
        ],
      },
      {
        heading: "Fitting the electronics",
        text: [
          "An ESP32-S3 sits in the middle and reads both gimbals and the shoulder buttons. A single 18650 cell powers it through a 3.3 V regulator, and the charging module lets it recharge over USB-C.",
        ],
        photos: [
          { id: "btc-04", alt: "Inside the white case: two gimbals, a blue charging board over the ESP32-S3, a blue battery and hand-soldered wiring", caption: "Everything wired up inside the top half" },
        ],
      },
      {
        heading: "In the works: a pocket-size version",
        text: [
          "I'm now designing a smaller controller that fits in a pocket. It uses smaller gimbals, and its unusual shape is a bit like an old N64 controller.",
          "It runs on a Seeed Studio XIAO ESP32-C3, which has a battery charger built in. That means a small LiPo pouch battery can be wired straight to the board and charged through the same USB-C port, with no separate charging module.",
        ],
        photos: [
          { id: "btc-05", alt: "Two small gimbals and a Seeed Studio XIAO board screwed to a black 3D printed frame with a central grip", caption: "The new frame, with its smaller gimbals and the XIAO in the middle" },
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
        heading: "Play it",
        text: ["Eight sticks hang from a pipe above your head and drop one at a time, in a random order. Catch each one before it hits the floor."],
        feature: "game",
      },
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
  { id: "planetary-gear", alt: "A red 3D printed planetary gear set, with three gears turning inside a toothed ring", caption: "3D printed planetary gear" },
  { id: "converter", alt: "Perfboard with a chip, coloured wires and four red LEDs on a cutting mat", caption: "Binary-decimal converter" },
  { id: "drill", alt: "A small handheld drill made from a motor and battery pack", caption: "DIY mini drill" },
  { id: "buckle", alt: "A black 3D printed hook buckle on a webbing strap", caption: "3D printed buckle" },
]

export const about = [
  "I am a third-year Electrical and Electronics Engineering student at Nanyang Technological University, specialising in Robotics and Advanced Automation.",
  "I have always learned by building, and I like problems that cross disciplines. Each project is a push to take my work from hobbyist experiments towards professional, industry-standard execution.",
]

export const linkedin = "https://www.linkedin.com/in/jaydenheng7/"
