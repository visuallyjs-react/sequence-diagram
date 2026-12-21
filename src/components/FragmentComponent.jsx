import { useRef } from "react";
import { useSurface } from "@visuallyjs/browser-ui-react";

export default function FragmentComponent({ ctx, seq }) {
    const { data, vertex } = ctx;
    const surface = useSurface();
    const rootRef = useRef(null);

    const width = data.width ?? 280;
    const height = data.height ?? 140;
    const operator = data.operator || "opt";
    const compartments = Array.isArray(data.compartments) && data.compartments.length > 0
        ? data.compartments
        : [{ guard: "[condition]" }];

    const startDividerDrag = (index, e) => {
        e.stopPropagation();
        e.preventDefault();
        const startClientY = e.clientY;
        const startRatio = compartments[index]?.dividerRatio ?? 0.5;
        const zoom = surface?.getZoom?.() || 1;

        let hasStarted = false;
        const onMove = (ev) => {
            const dy = (ev.clientY - startClientY) / zoom;
            const nextRatio = startRatio + dy / Math.max(80, height);
            seq.updateCompartmentDivider(vertex, index, nextRatio, hasStarted);
            hasStarted = true;
        };
        const onUp = () => {
            window.removeEventListener("pointermove", onMove);
            window.removeEventListener("pointerup", onUp);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
    };

    const dividerRatios = compartments.slice(0, -1).map((c, idx) =>
        typeof c.dividerRatio === "number" ? c.dividerRatio : (idx + 1) / compartments.length
    );

    return (
        <div
            ref={rootRef}
            className="seq-fragment"
            style={{ width: `${width}px`, height: `${height}px` }}
        >
            <div className="seq-fragment-edge seq-fragment-edge-t" />
            <div className="seq-fragment-edge seq-fragment-edge-r" />
            <div className="seq-fragment-edge seq-fragment-edge-b" />
            <div className="seq-fragment-edge seq-fragment-edge-l" />
            <div className="seq-fragment-tag">{operator}</div>

            {compartments.map((comp, idx) => {
                const topRatio = idx === 0 ? 0 : dividerRatios[idx - 1];
                return (
                    <div
                        key={idx}
                        className="seq-fragment-guard"
                        style={{ top: idx === 0 ? "6px" : `${topRatio * 100}%` }}
                    >
                        <span>{comp.guard || ""}</span>
                    </div>
                );
            })}

            {dividerRatios.map((ratio, idx) => (
                <div
                    key={`div-${idx}`}
                    className="seq-fragment-divider"
                    style={{ top: `${ratio * 100}%` }}
                    onPointerDown={(e) => startDividerDrag(idx, e)}
                    title="Drag to resize compartment"
                />
            ))}
        </div>
    );
}
