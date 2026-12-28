# The fort and the landscape

[Home](home.webp) · [Marathi mobile](mobile.webp) · [Object viewer](collection.webp) · [Fort and terrain](fort.webp)

## What the models represent

The buildings, paths, shield, ship and letter are original interpretive miniatures. Their shapes illustrate a concept such as an enclosed water supply or a walled island. They do not establish the historical location, appearance or survival of individual structures. The letter has decorative marks. Use the credited photographs and historical notes in the reading sections for evidence.

The separate terrain mode on six fort pages uses the existing Mapzen height samples with 6× vertical exaggeration. It has no architectural overlay. The campaign chapter shows a conceptual Jinji landscape because the sources in the project do not establish a single exact line of march.

## Interaction study

| Reference | Design decision |
| --- | --- |
| [GitHub motion topic](https://github.com/topics/3d-motion-graphics) | The category includes presentation and motion tools. For inspectable objects the browser needs to draw the actual angle selected by the reader. |
| [Smithsonian Voyager](https://smithsonian.github.io/dpo-voyager/explorer/overview/) | Give each exhibit a readable observation and a close-up. Keep the original text available outside the viewer. |
| [Historic Environment Scotland](https://www.historicenvironment.scot/about-us/news/new-digital-3d-model-of-tantallon-castle/) | Distinguish a measured landscape from an illustrative building. |
| [UNESCO Maratha Military Landscapes](https://whc.unesco.org/en/list/1739/) | Compare the relationship between forts and different types of ground. |
| [Three.js showcase](https://threejs.org/) | Of 200 preview images reviewed, the framed miniature in 36, the isolated sculpture in 106, the map in 171 and the cutaway in 187 suggested four ways to frame the subject. The opening uses a silhouette against a warm sky. The letter and shield use a quiet studio background. |
| [Procedural](https://www.procedural.eu/) | Keep terrain exploration separate from the opening illustration so a change in scale is obvious. |

The [preview index](previews.txt) records the 200 different hosts in review order. This was a visual comparison of showcase images. It does not represent 200 live usability tests. No third-party scene, artwork or animation from this sample is bundled.

## Maintenance and checks

From the application directory, start the development server on port 5173. Run `node scripts/verify-exhibits.mjs` with Chrome installed. The test covers all routes, rotation, reset, touch inspection, 320–1440 px Marathi widths, fort terrain switching, portrait switching and keyboard focus on closing a photo viewer.

The viewer uses a shared CPU triangle rasterizer with a depth buffer and bounded canvas resolution. The render loop stops at rest and when the viewer leaves the screen. Motion preference disables entrance movement, scroll rotation and animated construction. Direct manipulation remains available.
