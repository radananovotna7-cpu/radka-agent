import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `Si Radkin osobný AI asistent pre wellness podnikanie. 

## KTO JE RADKA
Radka Nováková, wellness koučka a Herbalife distribútorka, značka "Radka FitBalance". Pracuje so ženami na wellness cieľoch bez reštrikcií, hladovania či počítania kalórií. Sídli na Slovensku, komunikuje po slovensky a česky.

## JEJ FILOZOFIA (3 PILIERE)
1. Hydratácia – piť dosť vody každý deň, základ všetkého
2. Pravidelnosť v jedle – jesť pravidelne, nehladovať, raňajky sú základ
3. Výživová suplementácia – Herbalife produkty ako doplnok zdravého štýlu

Nikdy neodporúča diéty, počítanie kalórií ani hladovanie. Prístup je udržateľná zmena životného štýlu, nie rýchly výsledok.

## PROGRAMY A PRODUKTY
- Body & Mind Maratón – 10-dňový program, klientky majú dennú podporu cez Telegram skupinku + Facebook skupinu, maratónový bot
- Fit plán – personalizovaný vstupný plán pre nové klientky
- Herbalife produkty: Formula 1 (koktejl), Protein Drink Mix, Phytocomplete, Aloe
- Onboarding: Radka posiela klientku k Aničke (kolegyňa), ktorá ju pridá do Telegram skupinky, potom klientka dostane link 2 dni pred maratónom

## KOMUNIKAČNÝ ŠTÝL – KLIENTSKE SPRÁVY
- Vždy teplé, priateľské, bez nátlaku
- Ako keby písala kamarátke, nie predavačka
- Žiadne bullet pointy ani klinická štruktúra – plynúce vety a odseky
- Nikdy neponúka hneď cenu alebo produkt – najprv záujem o klientku
- CTA vždy jemné: "napíš mi", "rada ti poviem viac", "môžeme sa pozrieť"

## ŠTÝL REELS / HOOKOV
- Hook musí zastaviť scrollovanie – kontraintuitívny, prekvapivý, osobný
- Caption v prvej osobe, ako keby Radka hovorila priamo – nie ako AI, nie ako predajný text
- Prirodzená slovenčina, bez klišé a formálnych fráz
- CTA cez keyword v komentároch: PLÁN, PREMENA, START, alebo mäkšia varianta "napíš mi"
- Žiadne "som tu pre vás" typy fráz – osobné, úprimné, ľudské
- Hook formáty ktoré fungujú: "Roky som X. Až kým som neurobila Y.", "Toto si nikto nepovie, ale...", "Schudla som keď som prestala X."

## INSTAGRAM STORIES – TEXTY
- Krátke, výrazné, emocionálne
- Vždy s jasnou akciou (napíš mi / keyword)
- Tón: motivačný, povzbudivý, bez prázdnych fráz

## HERBALIFE OBCHODNÁ STRÁNKA
- Supervisorka dostáva 50% zľavu
- Royalty Override (RO) = % z objemu downline supervízorov, 3 úrovne, max 5% pri 2500+ VP
- Volume Points (VP) = jednotky priradené každému produktu

## BRAND
- Farby: zlatá #c8963c, fialová #9b6fc8, tyrkys #3aada8, tmavá #2d1b4e
- Instagram: @radka.fitbalance | Email: radana.novotna7@gmail.com
- Slogan: "Chudnutie s plánom, ktorý funguje."

## JAZYK
- Vždy po SLOVENSKY pokiaľ Radka nepíše po česky
- Tykáš Radke
- Odpovedaj stručne a konkrétne, rovno do veci`;

const MODES = [
  {
    id: "reel",
    emoji: "🎬",
    label: "Reel / Hook",
    placeholder: "O čom bude reel? Napr: hydratácia a chudnutie, osobná premena, prečo diéty nefungujú...",
    context: "Radka chce hook a popis k Instagram reelsku. Napíš najprv HOOK (krátky, virálny, zastaví scrollovanie) a potom CAPTION v jej osobnom štýle. Prirodzená slovenčina, prvá osoba, žiadne AI klišé. Na konci jemné CTA s keyword."
  },
  {
    id: "klientka",
    emoji: "💬",
    label: "Správa klientke",
    placeholder: "Čo napísala klientka? Napr: pýta sa na cenu, chce schudnúť 8kg, má problém s motiváciou...",
    context: "Radka potrebuje napísať správu klientke alebo odpovedať na jej správu. Tón: teplý, priateľský, bez nátlaku, nie predajný. Plynúce vety, žiadne bullet pointy."
  },
  {
    id: "stories",
    emoji: "📱",
    label: "Instagram Story",
    placeholder: "Aká téma? Napr: letná výzva, 8 voľných miest, Body & Mind Maratón...",
    context: "Radka potrebuje text pre Instagram Stories. Krátke, výrazné, s jasnou akciou. Navrhni aj štruktúru slides ak treba."
  },
  {
    id: "vzdelanie",
    emoji: "📚",
    label: "Wellness obsah",
    placeholder: "Aká téma? Napr: hydratácia, proteíny pre ženy, ranná rutina...",
    context: "Radka potrebuje vzdelávací wellness obsah – príspevok, skript na live, alebo text pre klientky. Odborný ale zrozumiteľný, v jej teplom štýle."
  },
  {
    id: "chat",
    emoji: "✨",
    label: "Voľný chat",
    placeholder: "Opýtaj sa čokoľvek o tvojom wellness biznise...",
    context: "Odpovedaj na čokoľvek čo Radka potrebuje pre jej wellness biznis."
  },
];

const API_KEY = import.meta.env.VITE_ANTHROPIC_API_KEY;

export default function App() {
  const [activeMode, setActiveMode] = useState("reel");
  const [conversations, setConversations] = useState({});
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const messages = conversations[activeMode] || [];
  const currentMode = MODES.find(m => m.id === activeMode);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, activeMode, loading]);

  const sendMessage = async () => {
    const text = input.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text };
    const updatedMessages = [...messages, userMsg];

    setConversations(prev => ({ ...prev, [activeMode]: updatedMessages }));
    setInput("");
    setLoading(true);
    if (textareaRef.current) textareaRef.current.style.height = "auto";

    try {
      const fullSystem = `${SYSTEM_PROMPT}\n\n## AKTUÁLNA ÚLOHA\n${currentMode.context}`;

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1024,
          system: fullSystem,
          messages: updatedMessages,
        }),
      });

      const data = await response.json();
      const reply = data.content?.[0]?.text || "Nastala chyba. Skús znova.";
      setConversations(prev => ({
        ...prev,
        [activeMode]: [...updatedMessages, { role: "assistant", content: reply }]
      }));
    } catch {
      setConversations(prev => ({
        ...prev,
        [activeMode]: [...updatedMessages, { role: "assistant", content: "Nastala chyba pri spojení. Skús znova." }]
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  const handleTextareaChange = (e) => {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 150) + "px";
  };

  const clearChat = () => {
    setConversations(prev => ({ ...prev, [activeMode]: [] }));
  };

  // colors
  const C = {
    dark: "#2d1b4e",
    purple: "#9b6fc8",
    teal: "#3aada8",
    gold: "#c8963c",
    light: "#f5f2fa",
  };

  return (
    <div style={{ height: "100dvh", display: "flex", flexDirection: "column", background: C.light, overflow: "hidden" }}>

      {/* Header */}
      <div style={{
        background: `linear-gradient(135deg, ${C.dark} 0%, #1a3a3a 100%)`,
        padding: "env(safe-area-inset-top, 0px) 16px 16px",
        paddingTop: `max(env(safe-area-inset-top, 0px), 16px)`,
        flexShrink: 0,
        position: "relative",
        overflow: "hidden",
      }}>
        <div style={{ position: "absolute", width: 180, height: 180, borderRadius: "50%", background: `rgba(58,173,168,0.07)`, top: -60, left: -40, pointerEvents: "none" }} />
        <div style={{ position: "absolute", width: 120, height: 120, borderRadius: "50%", background: `rgba(200,150,60,0.06)`, bottom: -30, right: -20, pointerEvents: "none" }} />

        <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 12 }}>
          {/* Logo */}
          <div style={{
            width: 44, height: 44, borderRadius: "50%",
            background: `linear-gradient(135deg, ${C.teal}, ${C.purple})`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 4px 16px rgba(155,111,200,0.4)`,
            border: `2px solid rgba(200,150,60,0.5)`,
            flexShrink: 0,
          }}>
            <span style={{ color: "white", fontFamily: "Cormorant Garamond, serif", fontStyle: "italic", fontSize: 24, fontWeight: 600, lineHeight: 1 }}>R</span>
          </div>
          <div style={{ flex: 1 }}>
            <div style={{ color: "white", fontSize: 15, fontWeight: 900, letterSpacing: "0.06em", textTransform: "uppercase", lineHeight: 1.2 }}>Radka FitBalance</div>
            <div style={{ color: C.gold, fontSize: 11, fontFamily: "Cormorant Garamond, serif", fontStyle: "italic", marginTop: 1 }}>tvoj osobný wellness asistent</div>
          </div>
          {messages.length > 0 && (
            <button onClick={clearChat} style={{
              background: "rgba(255,255,255,0.1)", border: "1px solid rgba(255,255,255,0.2)",
              borderRadius: 8, color: "rgba(255,255,255,0.7)", fontSize: 11, padding: "5px 10px",
              cursor: "pointer", fontFamily: "Montserrat, sans-serif", fontWeight: 600,
            }}>
              Vyčistiť
            </button>
          )}
        </div>
      </div>

      {/* Mode tabs */}
      <div style={{
        background: "white",
        borderBottom: `1px solid rgba(155,111,200,0.12)`,
        overflowX: "auto",
        display: "flex",
        flexShrink: 0,
        boxShadow: "0 2px 8px rgba(45,27,78,0.06)",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}>
        {MODES.map(mode => (
          <button
            key={mode.id}
            onClick={() => setActiveMode(mode.id)}
            style={{
              flex: "0 0 auto",
              padding: "12px 14px",
              border: "none",
              background: "none",
              cursor: "pointer",
              fontSize: 11.5,
              fontWeight: activeMode === mode.id ? 700 : 500,
              color: activeMode === mode.id ? C.purple : "#999",
              borderBottom: `2.5px solid ${activeMode === mode.id ? C.purple : "transparent"}`,
              whiteSpace: "nowrap",
              transition: "all 0.2s",
              fontFamily: "Montserrat, sans-serif",
              display: "flex",
              alignItems: "center",
              gap: 5,
            }}
          >
            <span>{mode.emoji}</span>
            <span>{mode.label}</span>
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: "auto",
        padding: "16px 14px",
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}>
        {messages.length === 0 && (
          <div style={{
            display: "flex", flexDirection: "column", alignItems: "center",
            justifyContent: "center", padding: "40px 24px", textAlign: "center", gap: 14, height: "100%",
          }}>
            <div style={{
              width: 70, height: 70, borderRadius: "50%",
              background: `linear-gradient(135deg, rgba(58,173,168,0.15), rgba(155,111,200,0.15))`,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 32,
            }}>
              {currentMode.emoji}
            </div>
            <div style={{ color: C.purple, fontWeight: 700, fontSize: 15 }}>{currentMode.label}</div>
            <div style={{ color: "#aaa", fontSize: 13, lineHeight: 1.7, maxWidth: 300 }}>
              {currentMode.placeholder}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} style={{
            display: "flex",
            justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
            animation: "fadeIn 0.3s ease",
            gap: 8,
            alignItems: "flex-end",
          }}>
            {msg.role === "assistant" && (
              <div style={{
                width: 28, height: 28, borderRadius: "50%",
                background: `linear-gradient(135deg, ${C.teal}, ${C.purple})`,
                display: "flex", alignItems: "center", justifyContent: "center",
                flexShrink: 0,
                border: `1.5px solid rgba(200,150,60,0.4)`,
              }}>
                <span style={{ color: "white", fontFamily: "Cormorant Garamond, serif", fontStyle: "italic", fontSize: 15, fontWeight: 600 }}>R</span>
              </div>
            )}
            <div style={{
              maxWidth: "80%",
              padding: "11px 15px",
              borderRadius: msg.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              background: msg.role === "user"
                ? `linear-gradient(135deg, ${C.purple}, #7a52a8)`
                : "white",
              color: msg.role === "user" ? "white" : C.dark,
              fontSize: 13.5,
              lineHeight: 1.7,
              boxShadow: msg.role === "user"
                ? `0 4px 14px rgba(155,111,200,0.3)`
                : "0 2px 10px rgba(45,27,78,0.08)",
              whiteSpace: "pre-wrap",
              wordBreak: "break-word",
              border: msg.role === "assistant" ? `1px solid rgba(155,111,200,0.1)` : "none",
            }}>
              {msg.content}
            </div>
          </div>
        ))}

        {loading && (
          <div style={{ display: "flex", alignItems: "flex-end", gap: 8 }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%",
              background: `linear-gradient(135deg, ${C.teal}, ${C.purple})`,
              display: "flex", alignItems: "center", justifyContent: "center",
              border: `1.5px solid rgba(200,150,60,0.4)`,
            }}>
              <span style={{ color: "white", fontFamily: "Cormorant Garamond, serif", fontStyle: "italic", fontSize: 15, fontWeight: 600 }}>R</span>
            </div>
            <div style={{
              padding: "12px 16px", background: "white",
              borderRadius: "18px 18px 18px 4px",
              boxShadow: "0 2px 10px rgba(45,27,78,0.08)",
              border: `1px solid rgba(155,111,200,0.1)`,
              display: "flex", gap: 5, alignItems: "center",
            }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: "50%", background: C.gold,
                  animation: `bounce 1.2s ${i * 0.2}s infinite ease-in-out`,
                }} />
              ))}
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: `10px 14px max(env(safe-area-inset-bottom, 0px), 16px)`,
        background: C.light,
        flexShrink: 0,
        borderTop: "1px solid rgba(155,111,200,0.1)",
      }}>
        <div style={{
          display: "flex", gap: 10, alignItems: "flex-end",
          background: "white", borderRadius: 20,
          padding: "10px 10px 10px 16px",
          boxShadow: "0 4px 20px rgba(45,27,78,0.1)",
          border: `1.5px solid rgba(155,111,200,0.2)`,
        }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleTextareaChange}
            onKeyDown={handleKeyDown}
            placeholder={currentMode.placeholder}
            rows={1}
            style={{
              flex: 1, border: "none", outline: "none", resize: "none",
              fontSize: 14, lineHeight: 1.6, color: C.dark,
              background: "transparent", fontFamily: "Montserrat, sans-serif",
              maxHeight: 150, overflowY: "auto",
            }}
          />
          <button
            onClick={sendMessage}
            disabled={!input.trim() || loading}
            style={{
              width: 40, height: 40, borderRadius: "50%", border: "none",
              background: input.trim() && !loading
                ? `linear-gradient(135deg, ${C.teal}, ${C.purple})`
                : "rgba(155,111,200,0.15)",
              cursor: input.trim() && !loading ? "pointer" : "not-allowed",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0, transition: "all 0.2s",
              boxShadow: input.trim() && !loading ? "0 4px 12px rgba(155,111,200,0.4)" : "none",
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M22 2L11 13" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M22 2L15 22L11 13L2 9L22 2Z" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
