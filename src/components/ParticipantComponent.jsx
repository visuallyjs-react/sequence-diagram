import { HEADER_HEIGHT } from "../sequence/constants.js";

function StereotypeIcon({ stereotype }) {
    switch (stereotype) {
        case "actor":
            return (
                <svg className="seq-stereotype-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="5.5" r="3" />
                    <path d="M12 8.5v7M7 11.5h10M12 15.5l-4 5.5M12 15.5l4 5.5" strokeLinecap="round" />
                </svg>
            );
        case "database":
            return (
                <svg className="seq-stereotype-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <ellipse cx="12" cy="6" rx="7" ry="2.8" />
                    <path d="M5 6v12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8V6" />
                    <path d="M5 12c0 1.55 3.13 2.8 7 2.8s7-1.25 7-2.8" />
                </svg>
            );
        case "boundary":
            return (
                <svg className="seq-stereotype-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <path d="M4 6v12M4 12h4" strokeLinecap="round" />
                    <circle cx="14" cy="12" r="6" />
                </svg>
            );
        case "control":
            return (
                <svg className="seq-stereotype-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="13" r="6.5" />
                    <path d="M12 6.5l3-2.5M12 6.5l2.5 2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
            );
        case "entity":
            return (
                <svg className="seq-stereotype-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <circle cx="12" cy="11" r="6.5" />
                    <path d="M6 19.5h12" strokeLinecap="round" />
                </svg>
            );
        default:
            return (
                <svg className="seq-stereotype-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                    <rect x="4" y="5" width="16" height="14" rx="2" />
                    <path d="M8 10h8M8 14h5" strokeLinecap="round" />
                </svg>
            );
    }
}

export default function ParticipantComponent({ ctx }) {
    const { data } = ctx;
    const createdAtY = typeof data.createdAtY === "number" ? data.createdAtY : 0;
    const destroyedAtY = typeof data.destroyedAtY === "number" ? data.destroyedAtY : null;
    const totalHeight = data.height ?? 680;
    const lineStart = createdAtY + HEADER_HEIGHT;
    const lineEnd = destroyedAtY != null ? Math.max(lineStart + 20, destroyedAtY) : totalHeight;

    return (
        <div className="seq-participant" style={{ height: `${totalHeight}px` }} data-vjs-target="true">
            <div
                className="seq-participant-header"
                data-vjs-target="true"
                style={{ top: `${createdAtY}px`, height: `${HEADER_HEIGHT}px` }}
                title="Drag horizontally to reorder participant"
            >
                <div className="seq-participant-stereotype">
                    <StereotypeIcon stereotype={data.stereotype} />
                    <span>&laquo;{data.stereotype || "service"}&raquo;</span>
                </div>
                <div className="seq-participant-name">{data.name || "Participant"}</div>
            </div>

            <div
                className="seq-lifeline-track"
                style={{
                    top: `${lineStart}px`,
                    height: `${Math.max(20, lineEnd - lineStart)}px`
                }}
            >
                <div className="seq-lifeline-line" />
                <div
                    className="seq-lifeline-connect"
                    data-vjs-source="true"
                    data-vjs-target="true"
                    title="Drag from here to another lifeline (or itself) to send a message"
                />
            </div>

            {destroyedAtY != null && (
                <div className="seq-destroy-marker" style={{ top: `${lineEnd - 10}px` }} title="Lifeline destroyed">
                    ×
                </div>
            )}

            <div className="seq-group-members" data-vjs-group-content="true" />
        </div>
    );
}
