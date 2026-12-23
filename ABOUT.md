---
documentationVersion: 1
visuallyjsVersion: 2
ready: true
---

# Sequence diagram editor in React

Build interactive UML sequence diagrams with draggable participants, editable lifelines, synchronous and asynchronous messages, replies, self-calls, activation bars, combined fragments (alt/else, loop, opt and par), SVG/PNG/JPG export and Mermaid import/export.

> **For coding agents.** This guide explains how the starter works and where to make changes. If you already have it running, jump to [Architecture](#architecture).

## Architecture

[App](src/App.jsx) creates a VisuallyJs model with `newInstance` and passes it to both `SurfaceComponent` and a `SequenceModel` controller. Refs keep the two objects stable across React renders. The toolbar stores the chosen message type in React state and mirrors it to a ref so the original connection callbacks can read the latest choice.

## Project structure

- [constants.js](src/sequence/constants.js) defines lane sizes and message types.
- [model-options.js](src/model-options.js) sets up message creation and connection checks.
- [view-options.jsx](src/view-options.jsx) maps renderers and forwards committed moves to [SequenceModel](src/sequence/sequence-model.js).
- [InspectorPanel.jsx](src/components/InspectorPanel.jsx) edits the selection. [MermaidModal](src/components/MermaidModal.jsx) handles text exchange.

## Initialisation

After installing the [dependencies](package.json), start Vite with `npm run dev`. [main.jsx](src/main.jsx) loads [index.css](src/index.css), which imports the VisuallyJs stylesheet and [sequence-diagram.css](src/sequence-diagram.css). The editor loads [the sample conversation](public/dataset.json) through the surface. App combines the results of `createViewOptions` and [createRenderOptions](src/render-options.js) around the same controller.

## Data model

Participants are groups. This activation belongs to the gateway participant. Its vertical position and height describe the interval during which that participant is active.

```json
{
  "id": "act-gw-1",
  "type": "activation",
  "group": "gateway",
  "x": 73,
  "y": 95,
  "width": 14,
  "height": 470
}
```

## Rendering

Adding a participant calls `reorderParticipants`. Adding an activation inside a lane centres it using the lane and activation widths, then requests an edge repaint. Message coordinates live on edges, so changing participant order and changing message time are distinct operations.

## User interactions

Select a message mode and start a connection on a participant. `beforeStartConnect` reads the active mode, rounds the canvas height coordinate and enforces the minimum message position. A create message gets a distinct initial label. The target check accepts participants and activations and rejects other concrete target types.

## Custom functionality

Dragging a message calls `commitMessageMove`. The controller clamps the position to its bounds and updates the edge in a transaction. Moving a creation message also adjusts the target's start. With subsequent shifting enabled, a downward move can push later messages apart. The spacing calculation accounts for self-calls.

## Extending the application

To adjust spacing, inspect the minimum gap inside `commitMessageMove` and test adjacent messages, a self-call and undo. To change the default label, edit the connection payload in [model-options.js](src/model-options.js) and check both ordinary and creation messages.

## Related documentation

Read [Building a rich-content app](https://visuallyjs.com/docs/apps/building-an-app?lib=react) for React surface setup and [Adding interactivity](https://visuallyjs.com/docs/apps/adding-interactivity?lib=react) for event wiring.
