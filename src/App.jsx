import { useMemo, useRef, useState } from "react";
import { newInstance } from "@visuallyjs/browser-ui";
import {
    ControlsComponent,
    ExportControlsComponent,
    MiniviewComponent,
    PaletteComponent,
    SurfaceComponent,
    SurfaceProvider
} from "@visuallyjs/browser-ui-react";
import { SequenceModel } from "./sequence/sequence-model.js";
import { createViewOptions } from "./view-options.jsx";
import { createRenderOptions } from "./render-options.js";
import { createModelOptions } from "./model-options.js";
import InspectorPanel from "./components/InspectorPanel.jsx";
import MermaidModal from "./components/MermaidModal.jsx";
import {
    ACTIVATION_WIDTH,
    EDGE_ASYNC,
    EDGE_CREATE,
    EDGE_REPLY,
    EDGE_SYNC,
    LANE_WIDTH,
    STEREOTYPES,
    TYPE_ACTIVATION,
    TYPE_FRAGMENT,
    TYPE_NOTE,
    TYPE_PARTICIPANT
} from "./sequence/constants.js";

const MESSAGE_MODES = [
    { id: EDGE_SYNC, label: "Sync Call" },
    { id: EDGE_REPLY, label: "Reply" },
    { id: EDGE_ASYNC, label: "Async" },
    { id: EDGE_CREATE, label: "Create" }
];

export default function App({ url }) {
    const surfaceRef = useRef(null);
    const [activeEdgeType, setActiveEdgeType] = useState(EDGE_SYNC);
    const [mermaidOpen, setMermaidOpen] = useState(false);
    const activeEdgeTypeRef = useRef(activeEdgeType);
    activeEdgeTypeRef.current = activeEdgeType;

    const seqRef = useRef(null);
    const modelRef = useRef(null);

    if (!seqRef.current) {
        modelRef.current = newInstance(createModelOptions(() => activeEdgeTypeRef.current));
        seqRef.current = new SequenceModel(modelRef.current, () => surfaceRef.current?.getSurface());
    }

    const seq = seqRef.current;
    const { vertices, edgeTypes } = useMemo(() => createViewOptions(seq), [seq]);
    const renderOptions = useMemo(() => createRenderOptions(seq), [seq]);

    const paletteDataGenerator = (el) => {
        const type = el.getAttribute("data-vjs-type");
        if (type === TYPE_PARTICIPANT) {
            return {
                type: TYPE_PARTICIPANT,
                name: el.getAttribute("data-vjs-name") || "Service",
                stereotype: el.getAttribute("data-vjs-stereotype") || "service",
                width: LANE_WIDTH,
                height: seq.computeRequiredLifelineHeight(),
                order: seq.getParticipants().length
            };
        }
        if (type === TYPE_ACTIVATION) {
            return {
                type: TYPE_ACTIVATION,
                width: ACTIVATION_WIDTH,
                height: 80
            };
        }
        if (type === TYPE_FRAGMENT) {
            const op = el.getAttribute("data-vjs-operator") || "opt";
            const compartments = op === "alt" || op === "par"
                ? [{ guard: "[condition]", dividerRatio: 0.5 }, { guard: "[else]" }]
                : [{ guard: op === "loop" ? "[i < n]" : "[condition]" }];
            return {
                type: TYPE_FRAGMENT,
                operator: op,
                width: 280,
                height: 150,
                compartments
            };
        }
        return {
            type: TYPE_NOTE,
            width: 165,
            height: 60,
            text: "Note..."
        };
    };

    const onVertexAdded = ({ vertex }) => {
        if (vertex.type === TYPE_PARTICIPANT) {
            seq.reorderParticipants();
        } else if (vertex.type === TYPE_ACTIVATION && vertex.group) {
            seq.model.updateNode(vertex, {
                x: (LANE_WIDTH - ACTIVATION_WIDTH) / 2
            });
            seq.repaintAllEdges();
        }
    };

    const surfaceOptions = useMemo(() => ({
        ...renderOptions,
        vertices: {
            ...renderOptions.vertices,
            ...vertices
        },
        edges: {
            ...renderOptions.edges,
            types: edgeTypes
        }
    }), [renderOptions, vertices, edgeTypes]);

    return (
        <div className="seq-app">
            <SurfaceProvider>
                <aside className="seq-sidebar-left">
                    <div className="seq-section">
                        <div className="seq-section-title">Message Type</div>
                        <div className="seq-edge-mode-grid">
                            {MESSAGE_MODES.map((m) => (
                                <button
                                    key={m.id}
                                    className={`seq-mode-btn ${activeEdgeType === m.id ? "active" : ""}`}
                                    onClick={() => setActiveEdgeType(m.id)}
                                >
                                    {m.label}
                                </button>
                            ))}
                        </div>
                        <p className="seq-hint">Drag along any dashed lifeline to connect.</p>
                    </div>

                    <div className="seq-section">
                        <div className="seq-section-title">Mermaid</div>
                        <button
                            className="seq-btn seq-btn-full"
                            onClick={() => setMermaidOpen(true)}
                        >
                            Import / Export Mermaid
                        </button>
                    </div>

                    <PaletteComponent
                        className="seq-palette"
                        dataGenerator={paletteDataGenerator}
                        groupIdentifier={(d) => d.type === TYPE_PARTICIPANT}
                        onVertexAdded={onVertexAdded}
                    >
                        <div className="seq-section-title">Participants</div>
                        <div className="seq-palette-grid">
                            {STEREOTYPES.slice(0, 4).map((s) => (
                                <div
                                    key={s.id}
                                    className="seq-palette-item"
                                    data-vjs-type={TYPE_PARTICIPANT}
                                    data-vjs-stereotype={s.id}
                                    data-vjs-name={s.label}
                                >
                                    {s.label}
                                </div>
                            ))}
                        </div>

                        <div className="seq-section-title">Elements</div>
                        <div className="seq-palette-grid">
                            <div className="seq-palette-item" data-vjs-type={TYPE_ACTIVATION}>
                                Activation
                            </div>
                            <div className="seq-palette-item" data-vjs-type={TYPE_NOTE}>
                                Note
                            </div>
                            <div className="seq-palette-item" data-vjs-type={TYPE_FRAGMENT} data-vjs-operator="alt">
                                alt / else
                            </div>
                            <div className="seq-palette-item" data-vjs-type={TYPE_FRAGMENT} data-vjs-operator="loop">
                                loop
                            </div>
                            <div className="seq-palette-item" data-vjs-type={TYPE_FRAGMENT} data-vjs-operator="opt">
                                opt
                            </div>
                            <div className="seq-palette-item" data-vjs-type={TYPE_FRAGMENT} data-vjs-operator="par">
                                par
                            </div>
                        </div>
                    </PaletteComponent>
                </aside>

                <main className="seq-canvas-wrap">
                    <SurfaceComponent
                        ref={surfaceRef}
                        model={modelRef.current}
                        options={surfaceOptions}
                        url={url}
                        className="seq-surface"
                    >
                        <ControlsComponent />
                        <ExportControlsComponent />
                        <MiniviewComponent
                            typeFunction={(v) => v.type}
                            elementFilter={(v) => v.type !== TYPE_NOTE}
                        />
                    </SurfaceComponent>
                </main>

                <aside className="seq-sidebar-right">
                    <InspectorPanel seq={seq} />
                </aside>
            </SurfaceProvider>

            {mermaidOpen && (
                <MermaidModal
                    seq={seq}
                    surfaceRef={surfaceRef}
                    onClose={() => setMermaidOpen(false)}
                />
            )}
        </div>
    );
}
