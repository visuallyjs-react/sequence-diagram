export default function NoteComponent({ ctx }) {
    const { data } = ctx;
    return (
        <div
            className="seq-note"
            style={{
                width: `${data.width ?? 160}px`,
                minHeight: `${data.height ?? 56}px`
            }}
        >
            <div className="seq-note-fold" />
            <div className="seq-note-text">{data.text || "Note..."}</div>
        </div>
    );
}
