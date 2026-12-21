# Sequence Diagram - VisuallyJs React

[Implementation guide](ABOUT.md) covers the source files, data flow and ways to extend this app.

A UML Sequence Diagram editor built with `@visuallyjs/browser-ui-react` and `@visuallyjs/browser-ui`. It models lifelines, synchronous/asynchronous/reply/create messages, self-calls, execution activation bars, combined fragments (`alt`/`else`, `loop`, `opt`, `par`), and notes with full Undo/Redo support.

## Getting Started

```bash
npm install
npm run dev
```

Other scripts:
- `npm run build` — production Vite library build (`dist/visuallyjs-react-sequence-diagram.js`)
- `npm run lint` — run ESLint across the project
- `npm run preview` — preview the production build locally

---

## Features

- **Participants & Live-Slot Column Reordering**:
  - Participants are rendered as VisuallyJS `Group` columns with UML stereotypes (`actor`, `boundary`, `control`, `entity`, `service`, `database`), dashed lifelines, optional creation offset (`createdAtY`), and optional destruction stop marker (`destroyedAtY` `×`).
  - Drag any participant header horizontally to reorder columns — powered natively by VisuallyJS `dragOptions.reorder` (live-slot reordering), smoothly shifting sibling columns out of the way, updating `order` on all participants in a single atomic Undo/Redo transaction, and repainting all messages on `EVENT_VERTICES_REORDERED`.
- **Interactive Messages & Vertical Ordering**:
  - Switch the active **Message Type** in the left sidebar (**Sync Call**, **Reply**, **Async**, **Create**) and drag from any dashed lifeline to another lifeline (or back onto the same lifeline for a self-call loopback).
  - Drag any message label vertically to reorder messages in time. Message Y positions are clamped to endpoint creation/destruction bounds (`getMessageBounds`), and arrows dynamically snap to activation bar borders (`AnchorLocations.Assign`).
  - Toggle **Auto-number messages** (`1.`, `2.`, ...) and **Push subsequent messages on drag** in the Inspector when nothing is selected.
- **Activation Bars (Execution Specifications)**:
  - Drag **Activation** items from the palette onto a participant lifeline. Activations are child `Node`s inside the participant `Group`, constrained to vertical movement (`constrainAxis: "y"`) and vertically resizable (`data-vjs-resizable-x="false"`) via `ResizingToolsPlugin`.
- **Combined Fragments (`alt/else`, `loop`, `opt`, `par`)**:
  - Drag combined fragments from the palette and resize them with `ResizingToolsPlugin`.
  - Fragment interiors pass mouse events through (`pointer-events: none`) so lifelines, messages, and activations underneath remain directly interactive, while the operator tag, guard labels, and perimeter borders remain draggable.
  - Drag dashed compartment dividers vertically to adjust compartment proportions (batched into a single Undo/Redo transaction with `APPEND_TO_CURRENT`), and add/edit compartments in the Inspector.
- **Notes**:
  - Free-positioned sticky notes editable in the Inspector and filtered out of the miniview (`elementFilter`).
- **Inspector, Miniview & Export**:
  - Built on `@visuallyjs/browser-ui-react`'s `<InspectorComponent>` with `vjs-att` two-way data binding, `<ControlsComponent>`, `<ExportControlsComponent>` (SVG/PNG/JPG), and `<MiniviewComponent>` (with translucent fragment styling via `typeFunction` and `vjs-miniview-type`).
- **Mermaid `sequenceDiagram` Import & Export**:
  - Click **Import / Export Mermaid** in the left sidebar to export the live diagram to Mermaid `sequenceDiagram` syntax (copy to clipboard or download `.mmd`), or paste/upload a `.mmd` file to parse and auto-lay out participants, messages, activations, nested `alt`/`else`/`loop`/`opt`/`par` blocks, `create`/`destroy`, and notes onto the canvas.

---

## Architecture & VisuallyJS Extension Points

| File | Responsibility |
| :--- | :--- |
| [`src/App.jsx`](./src/App.jsx) | Mounts `SurfaceProvider`, `SurfaceComponent`, `PaletteComponent`, `ControlsComponent`, `ExportControlsComponent`, `MiniviewComponent`, and `InspectorPanel`. |
| [`src/model-options.js`](./src/model-options.js) | `beforeStartConnect` (assigns the active message `type`, initial `y`, and default `label` dynamically on drag) and `beforeConnect` (restricts connections to participant lifelines and activations). |
| [`src/view-options.jsx`](./src/view-options.jsx) | Custom `AnchorLocations.Assign` anchor computation (snapping to activation bars and self-loop gaps), vertical `labelDrag` configuration, participant `dragOptions.reorder` (`axis: "x"`, `orderProperty: "order"`), and edge/vertex type definitions. |
| [`src/render-options.js`](./src/render-options.js) | `ResizingToolsPlugin` setup, `EVENT_VERTICES_REORDERED` / `EVENT_NODE_MOVE_END` listeners, drag handle `filter` (restricting participant drags to `.seq-participant-header`), and `canDrop` rules using `"ignore"` so overlapping participant groups fall through cleanly to the canvas. |
| [`src/sequence/sequence-model.js`](./src/sequence/sequence-model.js) | Sequence diagram domain controller: message auto-numbering, Y-bounds clamping, push-subsequent-messages, activation-edge offset lookup, lifeline height sizing, `<<create>>` synchronization, and batched compartment divider updates. |
| [`src/components/ParticipantComponent.jsx`](./src/components/ParticipantComponent.jsx) | Participant header, stereotype icon, dashed lifeline connection zone (`data-vjs-source` / `data-vjs-target`), destroy marker, and group content area (`data-vjs-group-content`). |
| [`src/components/FragmentComponent.jsx`](./src/components/FragmentComponent.jsx) | Combined fragment box with perimeter drag strips, operator pentagon tag, guard labels, and draggable compartment dividers. |
| [`src/components/InspectorPanel.jsx`](./src/components/InspectorPanel.jsx) | Property inspector built on `<InspectorComponent>`, `vjs-att`, `isEdge`, and `isGroup`. |
| [`src/sequence/mermaid-codec.js`](./src/sequence/mermaid-codec.js) | Dependency-free `exportMermaid()` and `importMermaid()` codec for Mermaid `sequenceDiagram` syntax. |
| [`src/components/MermaidModal.jsx`](./src/components/MermaidModal.jsx) | Modal dialog for copying/downloading exported Mermaid syntax and pasting/loading `.mmd` files into the canvas. |

---

## Mermaid Import / Export

- **`mermaidType`**: `sequenceDiagram`
- **Codec**: [`src/sequence/mermaid-codec.js`](./src/sequence/mermaid-codec.js) — pure JS `exportMermaid(json, { autoNumber? })` and `importMermaid(text) → { data, autoNumber, warnings }` (zero external dependencies).
- **UI**: [`src/components/MermaidModal.jsx`](./src/components/MermaidModal.jsx) — **Import / Export Mermaid** button in the left sidebar opening a tabbed Export/Import modal with Copy, Download `.mmd`, Load `.mmd` file, and Import to Canvas (`seq.setAutoNumber(autoNumber)`, `seq.model.clear()`, `seq.model.load({ data })`, `surface.zoomToFit()`).
- **Supported syntax**:
  - `autonumber`, `participant`/`actor` declarations (with `as` aliases and auto-registration of undeclared participants on import).
  - Dynamic lifecycle: `create participant`/`actor` and `destroy <id>` (emitted immediately before the last message involving `<id>` per Mermaid's `SEQUENCE_DESTROY_MESSAGE` rule).
  - Arrows: `->>`/`->` (`sync`), `-->>`/`-->` (`reply` / `create`), `-)`/`--)` (`async`), self-calls, and shorthand `+`/`-` activation suffixes on import.
  - `activate`/`deactivate` bars, nested `alt`/`else`, `par`/`and`, `loop`, `opt`, `break` blocks (`ref` exported as `Note over`), and `Note left of / right of / over` with `<br/>` line breaks.

---

## Data Model (`public/dataset.json`)

- **`groups` (`type: "participant"`)**: `{ id, type, x, y, width, height, order, name, stereotype, createdAtY?, destroyedAtY? }`
- **`nodes`**:
  - `type: "activation"` (child of a participant `group`): `{ id, type, group, x, y, width, height }`
  - `type: "fragment"`: `{ id, type, x, y, width, height, operator, parentFragmentId?, compartments: [{ guard, dividerRatio? }] }`
  - `type: "note"`: `{ id, type, x, y, width, height, text }`
- **`edges` (`sync` | `reply` | `async` | `create`)**: `{ id, source, target, type, data: { y, label, sequenceNumber?, loopGap? } }`
