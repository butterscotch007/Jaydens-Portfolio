# Jayden Heng's portfolio

Live at https://butterscotch007.github.io/Jaydens-Portfolio/

Built with React and Vite. All the text is in `src/data/projects.ts`.

## Add photos

1. Name each photo simply, such as `robot-arm-01.jpg`. Every name must be different.
2. Put it in the matching folder inside `originals`. JPG and PNG work; convert
   iPhone HEIC photos to JPG first.
3. Run `npm run photos`. It makes smaller web copies in `src/photos` and removes
   location data from them.

To prepare one folder only, name it: `npm run photos -- "robot-arm"`. CAD files
(STEP, STL) in these folders are ignored, and so is `Renders for Slide Deck`,
because some of those renders show people's phone numbers.

Photos in `originals` never leave your computer, so keep your own backup of them.

To replace a photo that is already on the site, give the new one the same name.
For example, `arc-01.jpg` replaces `arc-01`. The photo names are the `id` values
in `src/data/projects.ts`, next to their captions.

## Add a project

In `src/data/projects.ts`, paste this just above the `]` that comes before
`export const smallBuilds`, then fill it in:

```ts
  {
    slug: "robot-arm", // used in the page address: lowercase, dashes, no spaces
    title: "Robot Arm",
    summary: "One sentence saying what it is.",
    context: "Optional: your role, course or year",
    cover: { id: "robot-arm-01", alt: "Describe the photo for people who can't see it" },
    sections: [
      {
        heading: "How it works",
        text: ["First paragraph.", "Second paragraph."],
        photos: [
          { id: "robot-arm-02", alt: "Describe the photo", caption: "Shown under the photo" },
        ],
      },
    ],
  },
```

Projects appear on the home page in the same order as in the file.

## Check and publish

- `npm run dev` shows the site at http://localhost:5173 while you edit.
- `npm run build` checks for mistakes, including photo names that don't exist.
- To publish, run these one at a time:
  1. `git add -A`
  2. `git commit -m "Describe what changed"`
  3. `git push`

The live site updates about a minute after the push. If something is wrong, the
publish fails and the old version stays up.

## The 3D controller

`src/models/controller-case.glb` is the case, converted from the STEP files. The
other parts are drawn in `src/controller/model.ts`, and their names and
descriptions are in `src/controller/parts.ts`.

## Credits

The magnifier is Magic UI's Lens and the electric frame is React Bits'
ElectricBorder. The 3D view uses three.js.
