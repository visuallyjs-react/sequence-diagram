import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { exportMermaid, importMermaid } from "../sequence/mermaid-codec.js";

export default function MermaidModal({ seq, surfaceRef, onClose }) {
    const [tab, setTab] = useState("export");
    const [copied, setCopied] = useState(false);
    const [importText, setImportText] = useState(() =>
        exportMermaid(seq.model.exportData(), { autoNumber: seq.autoNumber })
    );
    const [feedback, setFeedback] = useState(null);
    const fileInputRef = useRef(null);

    const exportedText = exportMermaid(seq.model.exportData(), { autoNumber: seq.autoNumber });

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(exportedText);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
        } catch {
            setFeedback({ type: "error", message: "Clipboard copy failed — select and copy manually." });
        }
    };

    const handleDownload = () => {
        const blob = new Blob([exportedText], { type: "text/plain;charset=utf-8" });
        const href = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = href;
        a.download = "sequence-diagram.mmd";
        a.click();
        URL.revokeObjectURL(href);
    };

    const handleFileLoad = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            setImportText(String(reader.result || ""));
            setFeedback(null);
        };
        reader.readAsText(file);
        e.target.value = "";
    };

    const handleImport = () => {
        const { data, autoNumber, warnings } = importMermaid(importText);
        if (data.groups.length === 0 && data.edges.length === 0 && data.nodes.length === 0) {
            setFeedback({
                type: "error",
                message: "No participants, messages, or notes found in the Mermaid input."
            });
            return;
        }
        seq.setAutoNumber(autoNumber);
        seq.model.clear();
        seq.model.load({ data });
        const surface = surfaceRef.current?.getSurface?.();
        if (surface) {
            setTimeout(() => surface.zoomToFit?.(), 0);
        }
        if (warnings.length > 0) {
            setFeedback({
                type: "warning",
                message: `Imported with ${warnings.length} warning(s): ${warnings.slice(0, 3).join("; ")}`
            });
        } else {
            onClose();
        }
    };

    return createPortal(
        <div className="seq-modal-backdrop" onClick={onClose} onWheel={(e) => e.stopPropagation()}>
            <div className="seq-modal" onClick={(e) => e.stopPropagation()}>
                <div className="seq-modal-header">
                    <h3>Mermaid Sequence Diagram</h3>
                    <button className="seq-modal-close" onClick={onClose} aria-label="Close">×</button>
                </div>

                <div className="seq-modal-tabs">
                    <button
                        className={`seq-modal-tab ${tab === "export" ? "active" : ""}`}
                        onClick={() => {
                            setTab("export");
                            setFeedback(null);
                        }}
                    >
                        Export
                    </button>
                    <button
                        className={`seq-modal-tab ${tab === "import" ? "active" : ""}`}
                        onClick={() => {
                            setTab("import");
                            setFeedback(null);
                        }}
                    >
                        Import
                    </button>
                </div>

                {tab === "export" ? (
                    <div className="seq-modal-body">
                        <textarea
                            className="seq-mermaid-code"
                            readOnly
                            value={exportedText}
                            rows={16}
                        />
                        {feedback && (
                            <div className={`seq-modal-feedback ${feedback.type}`}>
                                {feedback.message}
                            </div>
                        )}
                        <div className="seq-modal-actions">
                            <button className="seq-btn" onClick={handleCopy}>
                                {copied ? "Copied!" : "Copy Mermaid"}
                            </button>
                            <button className="seq-btn seq-btn-primary" onClick={handleDownload}>
                                Download .mmd
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="seq-modal-body">
                        <textarea
                            className="seq-mermaid-code"
                            value={importText}
                            onChange={(e) => {
                                setImportText(e.target.value);
                                setFeedback(null);
                            }}
                            placeholder={"sequenceDiagram\n    actor Alice\n    participant Bob\n    Alice->>Bob: Hello Bob"}
                            rows={16}
                        />
                        {feedback && (
                            <div className={`seq-modal-feedback ${feedback.type}`}>
                                {feedback.message}
                            </div>
                        )}
                        <div className="seq-modal-actions">
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".mmd,.mermaid,.txt"
                                style={{ display: "none" }}
                                onChange={handleFileLoad}
                            />
                            <button className="seq-btn" onClick={() => fileInputRef.current?.click()}>
                                Load .mmd File
                            </button>
                            <button className="seq-btn seq-btn-primary" onClick={handleImport}>
                                Import to Canvas
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>,
        document.body
    );
}
