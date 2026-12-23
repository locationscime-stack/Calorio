import React from "react";

type Props = { children: React.ReactNode };
type State = { erreur: string | null };

export default class ErrorBoundary extends React.Component<Props, State> {
  state: State = { erreur: null };

  static getDerivedStateFromError(e: unknown): State {
    return { erreur: e instanceof Error ? e.message + " | " + (e.stack ?? "").split("\n")[1] : String(e) };
  }

  render() {
    if (this.state.erreur) {
      return (
        <div style={{ padding: 24, fontFamily: "monospace", background: "#fdecea", color: "#b02a1f", minHeight: "100vh" }}>
          <h2 style={{ marginBottom: 8 }}>Erreur Calorio</h2>
          <p style={{ wordBreak: "break-word" }}>{this.state.erreur}</p>
          <button
            onClick={() => { try { localStorage.clear(); } catch {} location.reload(); }}
            style={{ marginTop: 12, padding: "8px 14px", borderRadius: 8, border: "none", background: "#b02a1f", color: "#fff", fontWeight: "bold" }}
          >
            Réinitialiser et recharger
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
