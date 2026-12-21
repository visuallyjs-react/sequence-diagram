import { useEffect, useState } from "react";
import { isEdge, isGroup } from "@visuallyjs/browser-ui";
import { InspectorComponent } from "@visuallyjs/browser-ui-react";
import {
    EDGE_ASYNC,
    EDGE_CREATE,
    EDGE_REPLY,
    EDGE_SYNC,
    FRAGMENT_OPERATORS,
    STEREOTYPES,
    TYPE_ACTIVATION,
    TYPE_FRAGMENT,
    TYPE_NOTE,
    TYPE_PARTICIPANT
} from "../sequence/constants.js";

export default function InspectorPanel({ seq }) {
    const [, setTick] = useState(0);

    useEffect(() => {
        if (!seq) return;
        return seq.subscribe(() => setTick((t) => t + 1));
    }, [seq]);

    const renderEmptyContent = () => (
        <>
            <h3>Inspector</h3>
            <p className="seq-inspector-empty">
                Select a participant, message, activation bar, fragment, or note to edit its properties.
            </p>
            <div className="seq-inspector-toggles">
                <label>
                    <input
                        type="checkbox"
                        checked={seq.autoNumber}
                        onChange={(e) => seq.setAutoNumber(e.target.checked)}
                    />
                    Auto-number messages
                </label>
                <label>
                    <input
                        type="checkbox"
                        checked={seq.shiftSubsequentOnDrag}
                        onChange={(e) => seq.setShiftSubsequent(e.target.checked)}
                    />
                    Push subsequent messages on drag
                </label>
            </div>
        </>
    );

    return (
        <InspectorComponent
            className="seq-inspector"
            multipleSelections={false}
            renderEmptyContent={renderEmptyContent}
            afterUpdate={() => seq.refreshDisplayLabels()}
        >
            {(selected, model) => {
                const edgeSelected = isEdge(selected);
                const groupSelected = isGroup(selected);
                const nodeSelected = !edgeSelected && !groupSelected;

                const deleteSelected = () => {
                    if (edgeSelected) model.removeEdge(selected);
                    else if (groupSelected) model.removeGroup(selected);
                    else model.removeNode(selected);
                    model.clearSelection();
                    seq.refreshDisplayLabels();
                    seq.emit();
                };

                return (
                    <>
                        <div className="seq-inspector-header">
                            <h3>{selected.type}</h3>
                            <button className="seq-btn-danger" onClick={deleteSelected}>Delete</button>
                        </div>

                        {groupSelected && selected.type === TYPE_PARTICIPANT && (
                            <div className="seq-inspector-fields">
                                <label>
                                    Name
                                    <input type="text" vjs-att="name" />
                                </label>
                                <label>
                                    Stereotype
                                    <select vjs-att="stereotype">
                                        {STEREOTYPES.map((s) => (
                                            <option key={s.id} value={s.id}>{s.label}</option>
                                        ))}
                                    </select>
                                </label>
                                <label className="seq-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={typeof selected.data.destroyedAtY === "number"}
                                        onChange={(e) => {
                                            model.updateGroup(selected, {
                                                destroyedAtY: e.target.checked ? (selected.data.height ?? 600) - 40 : null
                                            });
                                            seq.emit();
                                        }}
                                    />
                                    Destroyed (X stop)
                                </label>
                            </div>
                        )}

                        {edgeSelected && (
                            <div className="seq-inspector-fields">
                                <label>
                                    Message Label
                                    <input type="text" vjs-att="label" />
                                </label>
                                <label>
                                    Message Type
                                    <select
                                        value={selected.type}
                                        onChange={(e) => seq.setMessageType(selected, e.target.value)}
                                    >
                                        <option value={EDGE_SYNC}>Synchronous Call</option>
                                        <option value={EDGE_REPLY}>Reply (Dashed)</option>
                                        <option value={EDGE_ASYNC}>Asynchronous</option>
                                        <option value={EDGE_CREATE}>Create (&laquo;create&raquo;)</option>
                                    </select>
                                </label>
                                <label>
                                    Y Position
                                    <input
                                        type="number"
                                        value={Math.round(selected.data.y ?? 100)}
                                        onChange={(e) => seq.commitMessageMove(selected, Number(e.target.value))}
                                    />
                                </label>
                            </div>
                        )}

                        {nodeSelected && selected.type === TYPE_FRAGMENT && (
                            <div className="seq-inspector-fields">
                                <label>
                                    Operator
                                    <select vjs-att="operator">
                                        {FRAGMENT_OPERATORS.map((op) => (
                                            <option key={op} value={op}>{op}</option>
                                        ))}
                                    </select>
                                </label>
                                {(selected.data.compartments || []).map((comp, idx) => (
                                    <label key={idx}>
                                        Guard {idx + 1}
                                        <input
                                            type="text"
                                            value={comp.guard || ""}
                                            onChange={(e) => {
                                                const next = (selected.data.compartments || []).map((c, i) =>
                                                    i === idx ? { ...c, guard: e.target.value } : c
                                                );
                                                model.updateNode(selected, { compartments: next });
                                                seq.emit();
                                            }}
                                        />
                                    </label>
                                ))}
                                <button
                                    className="seq-btn"
                                    onClick={() => {
                                        const next = [...(selected.data.compartments || []), { guard: "[else]" }];
                                        model.updateNode(selected, { compartments: next });
                                        seq.emit();
                                    }}
                                >
                                    + Add Compartment
                                </button>
                            </div>
                        )}

                        {nodeSelected && selected.type === TYPE_NOTE && (
                            <div className="seq-inspector-fields">
                                <label>
                                    Note Text
                                    <textarea rows={4} vjs-att="text" />
                                </label>
                            </div>
                        )}

                        {nodeSelected && selected.type === TYPE_ACTIVATION && (
                            <div className="seq-inspector-fields">
                                <p className="seq-inspector-empty">
                                    Drag vertically along the lifeline or drag the top/bottom border handles to resize.
                                </p>
                            </div>
                        )}
                    </>
                );
            }}
        </InspectorComponent>
    );
}
