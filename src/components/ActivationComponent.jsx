export default function ActivationComponent({ ctx }) {
    const { data } = ctx;
    return (
        <div
            className="seq-activation"
            data-vjs-target="true"
            data-vjs-resizable-x="false"
            style={{
                width: `${data.width ?? 14}px`,
                height: `${data.height ?? 80}px`
            }}
            title="Drag vertically or resize top/bottom borders"
        />
    );
}
