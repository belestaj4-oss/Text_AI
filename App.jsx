import { useState, useEffect, useRef } from "react";

const TOOLS = [
  {
    id: "motivation",
    emoji: "✍️",
    label: "Lettre de motivation",
    description: "Génère une lettre percutante en 10 secondes",
    fields: [
      { key: "poste", label: "Poste visé", placeholder: "Ex : Développeur web, Comptable..." },
      { key: "entreprise", label: "Entreprise", placeholder: "Ex : Google, Cabinet Dupont..." },
      { key: "experience", label: "Ton expérience", placeholder: "Ex : 2 ans en commerce, diplôme en info..." },
    ],
    prompt: (f) =>
      `Rédige une lettre de motivation professionnelle et convaincante en français pour le poste de ${f.poste} chez ${f.entreprise}. Expérience du candidat : ${f.experience}. La lettre doit être chaleureuse, structurée (accroche, argumentation, conclusion), et faire environ 250 mots.`,
  },
  {
    id: "email",
    emoji: "📧",
    label: "Email professionnel",
    description: "Rédige des emails clairs et efficaces",
    fields: [
      { key: "objet", label: "Objet de l'email", placeholder: "Ex : Demande de rendez-vous, Relance devis..." },
      { key: "contexte", label: "Contexte", placeholder: "Ex : Je suis freelance et je contacte un client..." },
      { key: "ton", label: "Ton souhaité", placeholder: "Ex : Formel, Amical, Direct..." },
    ],
    prompt: (f) =>
      `Rédige un email professionnel en français. Objet : ${f.objet}. Contexte : ${f.contexte}. Ton : ${f.ton}. L'email doit être court, percutant, avec une ligne d'accroche forte, un corps clair et un appel à l'action précis.`,
  },
  {
    id: "instagram",
    emoji: "📱",
    label: "Post Instagram / LinkedIn",
    description: "Crée du contenu qui engage et fait cliquer",
    fields: [
      { key: "sujet", label: "Sujet du post", placeholder: "Ex : Mon parcours entrepreneur, Astuce marketing..." },
      { key: "reseau", label: "Réseau", placeholder: "Instagram ou LinkedIn" },
      { key: "cible", label: "Audience cible", placeholder: "Ex : Jeunes entrepreneurs, RH, Parents..." },
    ],
    prompt: (f) =>
      `Rédige un post ${f.reseau} en français sur le sujet : "${f.sujet}". Cible : ${f.cible}. Le post doit accrocher dès la 1ère ligne, raconter quelque chose d'authentique ou apporter de la valeur, et se terminer par une question ou un appel à l'action. Inclus des emojis pertinents et des hashtags efficaces.`,
  },
  {
    id: "fiche",
    emoji: "🛍️",
    label: "Fiche produit e-commerce",
    description: "Des descriptions qui vendent automatiquement",
    fields: [
      { key: "produit", label: "Nom du produit", placeholder: "Ex : Montre connectée Sport Pro X3..." },
      { key: "caracteristiques", label: "Caractéristiques", placeholder: "Ex : Étanche, 7 jours autonomie, GPS..." },
      { key: "cible", label: "Client cible", placeholder: "Ex : Sportifs, cadres actifs, ados..." },
    ],
    prompt: (f) =>
      `Rédige une fiche produit e-commerce en français pour : ${f.produit}. Caractéristiques : ${f.caracteristiques}. Client cible : ${f.cible}. La fiche doit inclure un titre accrocheur, une description émotionnelle courte (50 mots), les 5 avantages clés en bullet points, et une phrase de conclusion qui donne envie d'acheter.`,
  },
];

const FREE_LIMIT = 3;
const STORAGE_KEY = "texteai_uses";

function getUses() {
  try { return parseInt(localStorage.getItem(STORAGE_KEY) || "0"); } catch { return 0; }
}
function incUses() {
  try { localStorage.setItem(STORAGE_KEY, String(getUses() + 1)); } catch {}
}

export default function App() {
  const [selectedTool, setSelectedTool] = useState(null);
  const [fields, setFields] = useState({});
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [uses, setUses] = useState(getUses());
  const [showPaywall, setShowPaywall] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showLanding, setShowLanding] = useState(true);
  const resultRef = useRef(null);

  const remaining = Math.max(0, FREE_LIMIT - uses);

  const selectTool = (tool) => {
    setSelectedTool(tool);
    setFields({});
    setResult("");
    setShowLanding(false);
    setShowPaywall(false);
  };

  const generate = async () => {
    if (remaining <= 0) { setShowPaywall(true); return; }
    for (const f of selectedTool.fields) {
      if (!fields[f.key]?.trim()) return;
    }
    setLoading(true);
    setResult("");
    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{ role: "user", content: selectedTool.prompt(fields) }],
        }),
      });
      const data = await response.json();
      const text = data.content?.map(b => b.text || "").join("") || "Erreur de génération.";
      setResult(text);
      incUses();
      setUses(getUses());
      setTimeout(() => resultRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch {
      setResult("Une erreur est survenue. Réessaie.");
    }
    setLoading(false);
  };

  const copyResult = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const allFilled = selectedTool && selectedTool.fields.every(f => fields[f.key]?.trim());

  return (
    <div style={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #0a0a0f 0%, #12121f 50%, #0a0a0f 100%)",
      fontFamily: "'Georgia', 'Times New Roman', serif",
      color: "#f0ece4",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* Decorative background */}
      <div style={{
        position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0,
        background: "radial-gradient(ellipse 80% 50% at 20% 20%, rgba(255,200,80,0.06) 0%, transparent 60%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(255,120,60,0.05) 0%, transparent 60%)",
      }} />

      {/* Header */}
      <header style={{
        position: "relative", zIndex: 10,
        borderBottom: "1px solid rgba(255,200,80,0.15)",
        padding: "18px 32px",
        display: "flex", alignItems: "center", justifyContent: "space-between",
        background: "rgba(10,10,15,0.8)", backdropFilter: "blur(12px)",
      }}>
        <div onClick={() => setShowLanding(true)} style={{ cursor: "pointer", display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: "50%",
            background: "linear-gradient(135deg, #f5c842, #f07828)",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 18, boxShadow: "0 0 20px rgba(245,200,66,0.3)",
          }}>✦</div>
          <span style={{ fontSize: 20, fontWeight: "bold", letterSpacing: "0.05em", color: "#f5c842" }}>TexteAI</span>
        </div>

        {/* Credits */}
        <div style={{
          display: "flex", alignItems: "center", gap: 8,
          background: remaining > 0 ? "rgba(245,200,66,0.1)" : "rgba(220,50,50,0.15)",
          border: `1px solid ${remaining > 0 ? "rgba(245,200,66,0.3)" : "rgba(220,50,50,0.3)"}`,
          borderRadius: 20, padding: "6px 16px", fontSize: 13,
        }}>
          <span style={{ color: remaining > 0 ? "#f5c842" : "#ff6b6b" }}>
            {remaining > 0 ? `✦ ${remaining} génération${remaining > 1 ? "s" : ""} gratuite${remaining > 1 ? "s" : ""}` : "⚡ Limite atteinte"}
          </span>
        </div>
      </header>

      <main style={{ position: "relative", zIndex: 10, maxWidth: 760, margin: "0 auto", padding: "40px 24px 80px" }}>

        {/* Landing hero */}
        {showLanding && (
          <div style={{ textAlign: "center", marginBottom: 56 }}>
            <div style={{
              display: "inline-block", fontSize: 11, letterSpacing: "0.3em",
              textTransform: "uppercase", color: "#f5c842", opacity: 0.7,
              marginBottom: 20, padding: "4px 16px",
              border: "1px solid rgba(245,200,66,0.2)", borderRadius: 20,
            }}>Alimenté par l'intelligence artificielle</div>

            <h1 style={{
              fontSize: "clamp(36px, 8vw, 62px)", fontWeight: "bold",
              lineHeight: 1.1, margin: "0 0 20px",
              background: "linear-gradient(135deg, #f5f0e8 30%, #f5c842 70%)",
              WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            }}>
              Vos textes pro,<br />en 10 secondes.
            </h1>

            <p style={{ fontSize: 18, color: "rgba(240,236,228,0.55)", maxWidth: 480, margin: "0 auto 40px", lineHeight: 1.6 }}>
              Lettres de motivation, emails, posts réseaux sociaux, fiches produit — générés par IA, prêts à l'emploi.
            </p>

            <div style={{ display: "flex", justifyContent: "center", gap: 20, flexWrap: "wrap", marginBottom: 16 }}>
              {["⚡ Instantané", "🎯 Personnalisé", "💎 Professionnel"].map(label => (
                <span key={label} style={{
                  fontSize: 13, color: "rgba(240,236,228,0.5)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  borderRadius: 20, padding: "5px 14px",
                }}>{label}</span>
              ))}
            </div>
          </div>
        )}

        {/* Tool selector */}
        <div style={{ marginBottom: 36 }}>
          {!showLanding && (
            <h2 style={{ fontSize: 13, letterSpacing: "0.2em", textTransform: "uppercase", color: "rgba(245,200,66,0.6)", marginBottom: 16 }}>
              Choisir un outil
            </h2>
          )}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12 }}>
            {TOOLS.map(tool => (
              <button key={tool.id} onClick={() => selectTool(tool)} style={{
                background: selectedTool?.id === tool.id
                  ? "linear-gradient(135deg, rgba(245,200,66,0.2), rgba(240,120,40,0.15))"
                  : "rgba(255,255,255,0.03)",
                border: selectedTool?.id === tool.id
                  ? "1px solid rgba(245,200,66,0.5)"
                  : "1px solid rgba(255,255,255,0.07)",
                borderRadius: 14, padding: "18px 14px", cursor: "pointer",
                textAlign: "left", transition: "all 0.2s",
                transform: selectedTool?.id === tool.id ? "translateY(-2px)" : "none",
                boxShadow: selectedTool?.id === tool.id ? "0 8px 24px rgba(245,200,66,0.1)" : "none",
              }}>
                <div style={{ fontSize: 26, marginBottom: 8 }}>{tool.emoji}</div>
                <div style={{ fontSize: 14, fontWeight: "bold", color: "#f0ece4", marginBottom: 4 }}>{tool.label}</div>
                <div style={{ fontSize: 11, color: "rgba(240,236,228,0.4)", lineHeight: 1.4 }}>{tool.description}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        {selectedTool && !showPaywall && (
          <div style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 18, padding: "28px 24px", marginBottom: 24,
          }}>
            <h2 style={{ fontSize: 16, color: "#f5c842", marginBottom: 24, display: "flex", alignItems: "center", gap: 10 }}>
              {selectedTool.emoji} {selectedTool.label}
            </h2>

            {selectedTool.fields.map(f => (
              <div key={f.key} style={{ marginBottom: 18 }}>
                <label style={{ display: "block", fontSize: 12, color: "rgba(240,236,228,0.5)", marginBottom: 8, letterSpacing: "0.1em", textTransform: "uppercase" }}>
                  {f.label}
                </label>
                <input
                  value={fields[f.key] || ""}
                  onChange={e => setFields(prev => ({ ...prev, [f.key]: e.target.value }))}
                  placeholder={f.placeholder}
                  style={{
                    width: "100%", boxSizing: "border-box",
                    background: "rgba(255,255,255,0.05)",
                    border: "1px solid rgba(255,255,255,0.1)",
                    borderRadius: 10, padding: "12px 16px",
                    fontSize: 14, color: "#f0ece4", outline: "none",
                    fontFamily: "inherit", transition: "border-color 0.2s",
                  }}
                  onFocus={e => e.target.style.borderColor = "rgba(245,200,66,0.4)"}
                  onBlur={e => e.target.style.borderColor = "rgba(255,255,255,0.1)"}
                />
              </div>
            ))}

            <button
              onClick={generate}
              disabled={loading || !allFilled}
              style={{
                width: "100%", padding: "15px",
                background: allFilled && !loading
                  ? "linear-gradient(135deg, #f5c842, #f07828)"
                  : "rgba(255,255,255,0.07)",
                border: "none", borderRadius: 12, cursor: allFilled && !loading ? "pointer" : "not-allowed",
                fontSize: 15, fontWeight: "bold",
                color: allFilled && !loading ? "#0a0a0f" : "rgba(255,255,255,0.2)",
                transition: "all 0.2s", fontFamily: "inherit",
                boxShadow: allFilled && !loading ? "0 4px 20px rgba(245,200,66,0.25)" : "none",
              }}
            >
              {loading ? "✦ Génération en cours..." : `✦ Générer maintenant — ${remaining} restant${remaining > 1 ? "s" : ""}`}
            </button>
          </div>
        )}

        {/* Paywall */}
        {showPaywall && (
          <div style={{
            background: "linear-gradient(135deg, rgba(245,200,66,0.08), rgba(240,120,40,0.06))",
            border: "1px solid rgba(245,200,66,0.25)",
            borderRadius: 18, padding: "36px 28px", textAlign: "center", marginBottom: 24,
          }}>
            <div style={{ fontSize: 40, marginBottom: 16 }}>⚡</div>
            <h2 style={{ fontSize: 22, color: "#f5c842", marginBottom: 12 }}>Tu as utilisé tes 3 essais gratuits</h2>
            <p style={{ color: "rgba(240,236,228,0.5)", marginBottom: 28, lineHeight: 1.6 }}>
              Passe à la version Premium pour générer des textes en illimité et débloquer tous les outils.
            </p>
            <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
              <button style={{
                padding: "14px 28px",
                background: "linear-gradient(135deg, #f5c842, #f07828)",
                border: "none", borderRadius: 12, cursor: "pointer",
                fontSize: 15, fontWeight: "bold", color: "#0a0a0f", fontFamily: "inherit",
                boxShadow: "0 4px 20px rgba(245,200,66,0.3)",
              }}>
                ✦ Passer Premium — 9€/mois
              </button>
              <button style={{
                padding: "14px 28px",
                background: "transparent",
                border: "1px solid rgba(245,200,66,0.3)", borderRadius: 12, cursor: "pointer",
                fontSize: 15, color: "#f5c842", fontFamily: "inherit",
              }}>
                💳 Crédits — 5€ / 20 textes
              </button>
            </div>
          </div>
        )}

        {/* Result */}
        {result && (
          <div ref={resultRef} style={{
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 18, padding: "24px",
            animation: "fadeIn 0.4s ease",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <span style={{ fontSize: 13, color: "rgba(245,200,66,0.7)", letterSpacing: "0.1em", textTransform: "uppercase" }}>
                ✦ Résultat généré
              </span>
              <button onClick={copyResult} style={{
                background: copied ? "rgba(100,220,100,0.15)" : "rgba(255,255,255,0.07)",
                border: `1px solid ${copied ? "rgba(100,220,100,0.3)" : "rgba(255,255,255,0.1)"}`,
                borderRadius: 8, padding: "6px 14px", cursor: "pointer",
                fontSize: 12, color: copied ? "#6ddc6d" : "rgba(240,236,228,0.5)",
                fontFamily: "inherit", transition: "all 0.2s",
              }}>
                {copied ? "✓ Copié !" : "Copier"}
              </button>
            </div>
            <p style={{
              fontSize: 14, lineHeight: 1.85, color: "rgba(240,236,228,0.85)",
              whiteSpace: "pre-wrap", margin: 0,
            }}>{result}</p>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && (
          <div style={{
            background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.07)",
            borderRadius: 18, padding: "28px",
          }}>
            {[100, 85, 92, 70, 88, 60].map((w, i) => (
              <div key={i} style={{
                height: 12, width: `${w}%`, borderRadius: 6,
                background: "rgba(255,255,255,0.06)", marginBottom: 12,
                animation: `pulse 1.5s ease-in-out ${i * 0.1}s infinite alternate`,
              }} />
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{
        position: "relative", zIndex: 10, textAlign: "center",
        padding: "20px 24px", borderTop: "1px solid rgba(255,255,255,0.05)",
        fontSize: 12, color: "rgba(240,236,228,0.2)",
      }}>
        TexteAI — Textes professionnels générés par intelligence artificielle
      </footer>

      <style>{`
        @keyframes fadeIn { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes pulse { from { opacity: 0.4; } to { opacity: 0.8; } }
        * { -webkit-tap-highlight-color: transparent; }
        input::placeholder { color: rgba(240,236,228,0.2); }
      `}</style>
    </div>
  );
}
