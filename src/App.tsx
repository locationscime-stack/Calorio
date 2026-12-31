import React, { useEffect, useMemo, useRef, useState } from "react";
import { PLATS } from "./data/plats";
import { COULEURS, imcInfo, scoreABCF, tempsCourse, besoinJournalier, totals } from "./lib/nutrition";
import { compatibilite, REGIMES } from "./lib/regimes";
import { analyserIA, reduireImage } from "./lib/vision";
import { THEMES } from "./themes";
import type { Profil, Plat, Repas, ThemeId, Theme } from "./types";

const CODE_ACCES = "2708";

function Badge({ note }: { note: string }) {
  return (
    <div
      className="flex h-16 w-16 items-center justify-center rounded-2xl text-white shadow-md"
      style={{ background: COULEURS[note] }}
    >
      <span className="text-3xl font-black leading-none">{note}</span>
    </div>
  );
}

function Stat({ theme, label, value, unit }: { theme: Theme; label: string; value: string; unit?: string }) {
  return (
    <div className="rounded-2xl px-4 py-3 text-center" style={{ background: theme.clair }}>
      <div className="text-xs font-medium uppercase tracking-wide" style={{ color: theme.fonce }}>
        {label}
      </div>
      <div className="mt-1 text-xl font-bold" style={{ color: theme.texte }}>
        {value}
        {unit ? <span className="ml-0.5 text-xs font-medium">{unit}</span> : null}
      </div>
    </div>
  );
}

function Champ({ theme, label, children }: { theme: Theme; label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-semibold uppercase tracking-wide" style={{ color: theme.fonce }}>
        {label}
      </span>
      {children}
    </label>
  );
}

const inputStyle = (theme: Theme): React.CSSProperties => ({
  width: "100%",
  borderRadius: "0.75rem",
  border: "1px solid " + theme.doux,
  padding: "0 0.875rem",
  height: "2.75rem",
  boxSizing: "border-box",
  background: theme.clair,
  color: theme.texte,
  outline: "none",
});

type Analyse = { plat: Plat; poids: Record<string, number>; confiance: number; source: "ia" | "demo" };

const AUJOURDHUI = new Date().toISOString().slice(0, 10);

function lireLS<T>(cle: string, defaut: T): T {
  try {
    const brut = localStorage.getItem(cle);
    return brut === null ? defaut : (JSON.parse(brut) as T);
  } catch { return defaut; }
}

export default function App() {
  const [themeId, setThemeId] = useState<ThemeId>(() => lireLS<ThemeId>("calorio-theme", "clair"));
  const theme = THEMES[themeId];
  const [profil, setProfil] = useState<Profil>(() => lireLS<Profil>("calorio-profil", null));
  const [profilEcran, setProfilEcran] = useState(() => lireLS<Profil>("calorio-profil", null) === null);
  const [photo, setPhoto] = useState<string | null>(null);
  const [analyse, setAnalyse] = useState<Analyse | null>(null);
  const [enCours, setEnCours] = useState(false);
  const [regime, setRegime] = useState(() => lireLS<string>("calorio-regime", "normal"));
  const [journal, setJournal] = useState<Repas[]>(() =>
    lireLS<Repas[]>("calorio-journal", []).map((r) => ({ ...r, date: r.date ?? AUJOURDHUI }))
  );
  const [objectif, setObjectif] = useState(() => {
    const stocke = lireLS<number | null>("calorio-objectif", null);
    if (stocke !== null) return stocke;
    const p = lireLS<Profil>("calorio-profil", null);
    return p ? besoinJournalier({ sexe: p.sexe, age: p.age, taille: p.taille, poids: p.poids }) : 2200;
  });
  const [erreurAnalyse, setErreurAnalyse] = useState<string | null>(null);
  const [deverrouille, setDeverrouille] = useState(() => {
    try { return localStorage.getItem("calorio-acces") === "ok"; } catch { return true; }
  });
  const [codeSaisi, setCodeSaisi] = useState("");
  const [erreurCode, setErreurCode] = useState<string | null>(null);
  const [visites, setVisites] = useState<{ total: number; mois: number }>({ total: 0, mois: 0 });
  const fileRef = useRef<HTMLInputElement>(null);

  // champs du profil réhydratés depuis le profil sauvegardé
  const [pseudo, setPseudo] = useState(() => profil?.pseudo ?? "");
  const [sexe, setSexe] = useState<"H" | "F" | null>(() => profil?.sexe ?? null);
  const [age, setAge] = useState(() => profil?.age ?? 30);
  const [taille, setTaille] = useState(() => profil?.taille ?? 175);
  const [poids, setPoids] = useState(() => profil?.poids ?? 75);

  const imc = taille > 0 ? poids / Math.pow(taille / 100, 2) : 0;
  const imcCat = imcInfo(imc);

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      setPhoto(reader.result as string);
      setAnalyse(null);
    };
    reader.readAsDataURL(f);
  };


  const analyser = async () => {
    if (!photo) return;
    setEnCours(true);
    setAnalyse(null);
    setErreurAnalyse(null);
    try {
      const imageReduite = await reduireImage(photo);
      const plat = await analyserIA(imageReduite, "", "mistral-medium-latest");
      const p: Record<string, number> = {};
      plat.ingredients.forEach((i) => (p[i.nom] = i.g));
      setAnalyse({ plat, poids: p, confiance: 95, source: "ia" });
    } catch (e) {
      setErreurAnalyse(
        "Échec de l'analyse IA : " +
        (e instanceof Error ? e.message : String(e)) +
        ". L'analyse IA nécessite le serveur (déploiement Render). Sur GitHub Pages, ou si le serveur est indisponible, l'analyse de démo reste disponible."
      );
    }
    setEnCours(false);
    return;
    // Simulation (démo) : sélection pseudo-aléatoire stable dans la base locale
    const seed = photo.length % PLATS.length;
    setTimeout(() => {
      const plat = PLATS[(seed + new Date().getDate()) % PLATS.length];
      const p: Record<string, number> = {};
      plat.ingredients.forEach((i) => (p[i.nom] = i.g));
      setAnalyse({ plat, poids: p, confiance: 88 + (seed % 9), source: "demo" });
      setEnCours(false);
    }, 1600);
  };

  const setPoidsIngredient = (nom: string, v: number) => {
    setAnalyse((a) => (a ? { ...a, poids: { ...a.poids, [nom]: v } } : a));
  };

  const t = analyse ? totals(analyse.plat, analyse.poids) : null;
  const note = analyse && t ? scoreABCF(t, analyse.plat) : null;
  const compat = analyse ? compatibilite(analyse.plat, analyse.poids, regime) : true;

  const ajouterJournal = () => {
    if (!analyse || !t || !note) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    setJournal((j) => [
      ...j,
      {
        id: Date.now(),
        nom: analyse.plat.nom,
        photo,
        kcal: Math.round(t.kcal),
        note,
        heure: hh + ":" + mm,
        date: AUJOURDHUI,
      },
    ]);
    setAnalyse(null);
    setPhoto(null);
    if (fileRef.current) fileRef.current.value = "";
  };

  const consomme = useMemo(
    () => journal.filter((r) => r.date === AUJOURDHUI).reduce((s, r) => s + r.kcal, 0),
    [journal]
  );

  // Besoin énergétique OMS (maintien du poids) et effort de compensation
  const besoin = profil
    ? besoinJournalier({ sexe: profil.sexe, age: profil.age, taille: profil.taille, poids: profil.poids })
    : 0;
  const surplusJour = besoin > 0 ? Math.max(0, consomme - besoin) : 0;
  const effortJour = tempsCourse(surplusJour, profil?.poids ?? 0);
  const effortRepas = t ? tempsCourse(t.kcal, profil?.poids ?? 0) : null;

  const terminerProfil = () => {
    const nouveauProfil = { pseudo: pseudo.trim() || "Invité", sexe, age, taille, poids };
    setProfil(nouveauProfil);
    // objectif aligné sur le besoin OMS de maintien, persisté avec le profil
    const besoinOMS = besoinJournalier({ sexe, age, taille, poids });
    setObjectif(besoinOMS);
    try { localStorage.setItem("calorio-objectif", JSON.stringify(besoinOMS)); } catch {}
    setProfilEcran(false);
  };
  const passerProfil = () => {
    setProfil(null);
    setProfilEcran(false);
  };

  const cycleTheme = () =>
    setThemeId((th) => (th === "clair" ? "sombre" : th === "sombre" ? "licorne" : "clair"));

  useEffect(() => {
    const abacus = "https://abacus.jasoncameron.dev";
    const ns = "calorio-charlesetduc";
    const aujourdhui = new Date().toISOString().slice(0, 10);
    let dejaCompte = false;
    try { dejaCompte = localStorage.getItem("calorio-visit-day") === aujourdhui; } catch {}
    const lire = async (url: string): Promise<number> => {
      try {
        const r = await fetch(url);
        const d = await r.json();
        return Number(d.value) || 0;
      } catch { return 0; }
    };
    (async () => {
      const moisCle = "visits-" + aujourdhui.slice(0, 7);
      if (!dejaCompte) {
        await fetch(abacus + "/hit/" + ns + "/visits-total");
        await fetch(abacus + "/hit/" + ns + "/" + moisCle);
        try { localStorage.setItem("calorio-visit-day", aujourdhui); } catch {}
      }
      const total = await lire(abacus + "/get/" + ns + "/visits-total");
      const mois = await lire(abacus + "/get/" + ns + "/" + moisCle);
      setVisites({ total, mois });
    })();
  }, []);

  useEffect(() => { try { localStorage.setItem("calorio-theme", JSON.stringify(themeId)); } catch {} }, [themeId]);
  useEffect(() => { try { localStorage.setItem("calorio-profil", JSON.stringify(profil)); } catch {} }, [profil]);
  useEffect(() => { try { localStorage.setItem("calorio-regime", JSON.stringify(regime)); } catch {} }, [regime]);
  useEffect(() => { try { localStorage.setItem("calorio-objectif", JSON.stringify(objectif)); } catch {} }, [objectif]);
  useEffect(() => {
    try {
      // les photos ne sont pas persistees (limite de stockage)
      localStorage.setItem("calorio-journal", JSON.stringify(journal.map(({ photo: _p, ...r }) => r)));
    } catch {}
  }, [journal]);

  const journalDuJour = useMemo(() => journal.filter((r) => r.date === AUJOURDHUI), [journal]);
  const historique = useMemo(() => {
    const parJour = new Map<string, Repas[]>();
    journal.filter((r) => r.date !== AUJOURDHUI).forEach((r) => {
      const liste = parJour.get(r.date) ?? [];
      liste.push(r);
      parJour.set(r.date, liste);
    });
    return Array.from(parJour.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [journal]);

  const partager = async () => {
    const url = "https://calorio-3kns.onrender.com";
    try {
      if (navigator.share) {
        await navigator.share({ title: "Calorio", text: "Calorio — suivi alimentaire par photo", url });
      } else {
        await navigator.clipboard.writeText(url);
        alert("Lien copié : " + url);
      }
    } catch {
      /* partage annule */
    }
  };

  /* ---------- Écran code d'accès ---------- */
  if (!deverrouille) {
    const verifier = () => {
      if (codeSaisi === CODE_ACCES) {
        try { localStorage.setItem("calorio-acces", "ok"); } catch {}
        setDeverrouille(true);
      } else {
        setErreurCode("Code incorrect. Réessayez.");
      }
    };
    return (
      <div
        className="flex min-h-screen items-center justify-center p-5"
        style={{ background: theme.pageBg ?? theme.page, color: theme.texte }}
      >
        <div className="w-full max-w-sm rounded-3xl border p-6 text-center shadow-lg" style={{ background: theme.card, borderColor: theme.doux }}>
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-3xl text-white" style={{ background: theme.moyen }}>
            🔒
          </div>
          <h1 className="text-xl font-black" style={{ color: theme.fonce }}>Calorio</h1>
          <p className="mt-1 text-sm" style={{ color: theme.fonce, opacity: 0.7 }}>
            Entrez votre code d'accès à 4 chiffres
          </p>
          <input
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={4}
            value={codeSaisi}
            onChange={(e) => { setCodeSaisi(e.target.value.replace(/D/g, "").slice(0, 4)); setErreurCode(null); }}
            className="mt-5 w-full rounded-xl border px-4 py-3 text-center text-3xl font-black tracking-[0.5em]"
            style={{ borderColor: theme.doux, background: theme.clair, color: theme.fonce }}
            placeholder="••••"
            aria-label="Code d'accès"
          />
          {erreurCode && (
            <p className="mt-2 text-sm font-semibold" style={{ color: "#cf4436" }}>{erreurCode}</p>
          )}
          <button
            onClick={verifier}
            disabled={codeSaisi.length !== 4}
            className="mt-4 h-11 w-full rounded-xl text-sm font-bold text-white shadow transition active:scale-95 disabled:opacity-50"
            style={{ background: theme.fonce }}
          >
            Déverrouiller
          </button>
        </div>
      </div>
    );
  }

  /* ---------- Écran profil ---------- */
  if (profilEcran) {
    return (
      <div
        className="flex min-h-screen items-center justify-center p-5"
        style={{ background: theme.pageBg ?? theme.page, color: theme.texte }}
      >
        <div className="w-full max-w-md rounded-3xl border p-6 shadow-lg" style={{ background: theme.card, borderColor: theme.doux }}>
          <div className="mb-5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl text-xl text-white" style={{ background: theme.moyen }}>
                🥗
              </div>
              <div>
                <div className="text-xl font-black tracking-tight" style={{ color: theme.fonce }}>Calorio</div>
                <div className="text-[11px]" style={{ color: theme.fonce, opacity: 0.7 }}>Créez votre profil</div>
              </div>
            </div>
            <button
              onClick={partager}
              className="rounded-full px-2.5 py-1.5 text-xs font-semibold"
              style={{ background: theme.clair, color: theme.fonce }}
              title="Partager l'application"
            >
              📤
            </button>
            <button
              onClick={cycleTheme}
              className="rounded-full px-3 py-1.5 text-xs font-semibold"
              style={{ background: theme.clair, color: theme.fonce }}
            >
              {themeId === "clair" ? "☀️ Clair" : themeId === "sombre" ? "🌙 Sombre" : "🦄 Licorne"}
            </button>
          </div>

          <div className="space-y-3.5">
            <Champ theme={theme} label="Pseudo">
              <input value={pseudo} onChange={(e) => setPseudo(e.target.value)} placeholder="Votre pseudo" style={inputStyle(theme)} />
            </Champ>
            <Champ theme={theme} label="Sexe">
              <div className="flex gap-2">
                {(["H", "F"] as const).map((s) => (
                  <button
                    key={s}
                    onClick={() => setSexe(s)}
                    className="h-11 flex-1 rounded-xl text-sm font-semibold transition"
                    style={{
                      border: "1px solid " + (sexe === s ? theme.moyen : theme.doux),
                      background: sexe === s ? theme.moyen : theme.clair,
                      color: sexe === s ? "#fff" : theme.fonce,
                    }}
                  >
                    {s === "H" ? "Homme" : "Femme"}
                  </button>
                ))}
              </div>
            </Champ>
            <div className="grid grid-cols-3 gap-3">
              <Champ theme={theme} label="Âge">
                <input type="number" value={age} onChange={(e) => setAge(Number(e.target.value) || 0)} style={inputStyle(theme)} />
              </Champ>
              <Champ theme={theme} label="Taille (cm)">
                <input type="number" value={taille} onChange={(e) => setTaille(Number(e.target.value) || 0)} style={inputStyle(theme)} />
              </Champ>
              <Champ theme={theme} label="Poids (kg)">
                <input type="number" value={poids} onChange={(e) => setPoids(Number(e.target.value) || 0)} style={inputStyle(theme)} />
              </Champ>
            </div>
          </div>

          <div className="mt-5 rounded-2xl p-4" style={{ background: theme.clair }}>
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: theme.fonce }}>IMC</div>
                <div className="text-3xl font-black" style={{ color: imcCat.couleur }}>
                  {imc > 0 ? imc.toFixed(1) : "—"}
                </div>
              </div>
              <span className="rounded-full px-3 py-1.5 text-xs font-bold text-white" style={{ background: imcCat.couleur }}>
                {imc > 0 ? imcCat.label : "Complétez taille et poids"}
              </span>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full" style={{ background: theme.doux }}>
              <div
                className="h-full rounded-full transition-all"
                style={{ width: Math.min(100, Math.max(0, ((imc - 12) / 28) * 100)) + "%", background: imcCat.couleur }}
              />
            </div>
            <div className="mt-1 flex justify-between text-[10px]" style={{ color: theme.fonce, opacity: 0.6 }}>
              <span>15</span><span>18,5</span><span>25</span><span>30</span><span>35</span><span>40</span>
            </div>
          </div>

          <div className="mt-4 rounded-2xl p-3 text-xs" style={{ background: theme.clair, color: theme.fonce }}>
            📊 Besoin de maintien OMS calculé sur votre profil :
            <b> {besoinJournalier({ sexe, age, taille, poids })} kcal/j</b>.
            Cet objectif sera enregistré dans votre profil et utilisé partout dans l'application.
          </div>

          <button
            onClick={terminerProfil}
            className="mt-5 h-11 w-full rounded-xl text-sm font-bold text-white shadow transition active:scale-95"
            style={{ background: theme.fonce }}
          >
            Commencer
          </button>
          <button
            onClick={passerProfil}
            className="mt-1 h-11 w-full rounded-xl text-sm font-semibold"
            style={{ color: theme.moyen }}
          >
            Passer
          </button>
        </div>
      </div>
    );
  }

  /* ---------- Écran principal ---------- */
  return (
    <div className="min-h-screen" style={{ background: theme.pageBg ?? theme.page, color: theme.texte }}>
      <header
        className="sticky top-0 z-10 border-b px-5 py-4 backdrop-blur"
        style={{ background: theme.headerBg, borderColor: theme.doux }}
      >
        <div className="mx-auto flex max-w-3xl items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl text-lg text-white" style={{ background: theme.moyen }}>
              🥗
            </div>
            <div>
              <div className="text-lg font-black leading-tight" style={{ color: theme.fonce }}>Calorio</div>
              <div className="text-[11px]" style={{ color: theme.fonce, opacity: 0.7 }}>
                {profil
                  ? "Bonjour " + profil.pseudo + (profil.sexe ? (profil.sexe === "H" ? " ♂" : " ♀") : "") + " · IMC " + imc.toFixed(1)
                  : "Mode invité"}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="text-right">
              <div className="text-[10px] font-medium" style={{ color: theme.fonce, opacity: 0.7 }}>Aujourd'hui</div>
              <div className="text-sm font-bold" style={{ color: theme.fonce }}>
                {Math.round(consomme)} / {objectif} kcal
              </div>
            </div>
            <button
              onClick={partager}
              className="rounded-full px-2.5 py-1.5 text-xs font-semibold"
              style={{ background: theme.clair, color: theme.fonce }}
              title="Partager l'application"
            >
              📤
            </button>
            <button
              onClick={cycleTheme}
              className="rounded-full px-2.5 py-1.5 text-xs font-semibold"
              style={{ background: theme.clair, color: theme.fonce }}
              title="Changer de thème"
            >
              {themeId === "clair" ? "☀️" : themeId === "sombre" ? "🌙" : "🦄"}
            </button>
            <button
              onClick={() => setProfilEcran(true)}
              className="rounded-full px-2.5 py-1.5 text-xs font-semibold"
              style={{ background: theme.clair, color: theme.fonce }}
              title="Profil"
            >
              👤
            </button>
          </div>
        </div>
        <div className="mx-auto mt-2 max-w-3xl">
          <div className="h-2 w-full overflow-hidden rounded-full" style={{ background: theme.doux }}>
            <div
              className="h-full rounded-full transition-all"
              style={{ width: Math.min(100, (consomme / objectif) * 100) + "%", background: themeId === "licorne" ? theme.accent : theme.moyen }}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-3xl space-y-5 p-5">
        {erreurAnalyse && (
          <div className="rounded-2xl p-4 text-sm" style={{ background: "#fdecea", color: "#b02a1f" }}>
            {erreurAnalyse}
          </div>
        )}
        <section className="rounded-3xl border p-5 shadow-sm" style={{ background: theme.card, borderColor: theme.doux }}>
          <h2 className="mb-3 text-sm font-bold uppercase tracking-wide" style={{ color: theme.fonce }}>
            1 · Photographiez votre plat
          </h2>
          <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="hidden" ref={fileRef} />
          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => fileRef.current?.click()}
              className="h-11 rounded-xl px-4 text-sm font-semibold text-white shadow transition active:scale-95"
              style={{ background: theme.moyen }}
            >
              📷 Prendre une photo
            </button>
            <label
              className="flex h-11 cursor-pointer items-center rounded-xl border px-4 text-sm font-semibold"
              style={{ borderColor: theme.moyen, color: theme.fonce }}
            >
              🖼 Importer une image
              <input type="file" accept="image/*" onChange={handlePhoto} className="hidden" />
            </label>
          </div>
          {photo && (
            <div className="mt-4 flex flex-col items-center gap-3">
              <img src={photo} alt="Plat" className="max-h-72 w-full rounded-2xl object-cover shadow" />
              <button
                onClick={analyser}
                disabled={enCours}
                className="h-11 rounded-xl px-6 text-sm font-semibold text-white shadow transition active:scale-95 disabled:opacity-60"
                style={{ background: theme.fonce }}
              >
                {enCours ? "Analyse en cours…" : "Analyser le plat"}
              </button>
            </div>
          )}
          {enCours && (
            <div className="mt-4 space-y-2">
              <div className="text-sm italic" style={{ color: theme.moyen }}>
                Analyse de votre plat : reconnaissance du repas, analyse diététique en cours…
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full" style={{ background: theme.doux }}>
                <div className="h-full w-1/3 animate-pulse rounded-full" style={{ background: theme.moyen }} />
              </div>
            </div>
          )}
        </section>

        {analyse && t && note && (
          <section className="rounded-3xl border p-5 shadow-sm" style={{ background: theme.card, borderColor: theme.doux }}>
            <div className="mb-4 flex items-start justify-between gap-4">
              <div>
                <input
                  value={analyse.plat.nom}
                  onChange={(e) =>
                    setAnalyse((a) =>
                      a ? { ...a, plat: { ...a.plat, nom: e.target.value } } : a
                    )
                  }
                  className="w-full rounded-xl border px-3 py-2 text-lg font-bold"
                  style={{ borderColor: theme.doux, background: theme.clair, color: theme.fonce }}
                  aria-label="Nom du plat"
                />
                <div className="mt-1 text-xs" style={{ color: theme.fonce, opacity: 0.7 }}>
                  {analyse.source === "ia" ? "Analyse IA (Mistral)" : "Analyse simulée (démo)"} · confiance {analyse.confiance}% · ajustez les poids si besoin
                </div>
              </div>
              <Badge note={note} />
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              <Stat theme={theme} label="Énergie" value={String(Math.round(t.kcal))} unit="kcal" />
              <Stat theme={theme} label="Protéines" value={t.prot.toFixed(0)} unit="g" />
              <Stat theme={theme} label="Glucides" value={t.gluc.toFixed(0)} unit="g" />
              <Stat theme={theme} label="Lipides" value={t.lip.toFixed(0)} unit="g" />
              <Stat theme={theme} label="Poids total" value={String(Math.round(t.g))} unit="g" />
            </div>

            <div className="mt-5 rounded-2xl p-4" style={{ background: theme.clair }}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-bold" style={{ color: theme.fonce }}>Compatibilité régime</div>
                <select
                  value={regime}
                  onChange={(e) => setRegime(e.target.value)}
                  className="rounded-lg border px-3 py-1.5 text-sm"
                  style={{ borderColor: theme.moyen, background: theme.card, color: theme.fonce }}
                >
                  {REGIMES.map((r) => (
                    <option key={r.id} value={r.id}>{r.label}</option>
                  ))}
                </select>
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span
                  className="rounded-full px-3 py-1 text-xs font-bold text-white"
                  style={{ background: compat ? "#2e7d32" : "#cf4436" }}
                >
                  {compat ? "✓ Compatible" : "✗ Non compatible"}
                </span>
                <span className="text-xs" style={{ color: theme.fonce, opacity: 0.7 }}>
                  {REGIMES.find((r) => r.id === regime)?.label}
                </span>
              </div>
            </div>

            <h3 className="mt-5 mb-2 text-sm font-bold uppercase tracking-wide" style={{ color: theme.fonce }}>
              Composition proposée (poids estimés)
            </h3>
            <div className="space-y-3">
              {analyse.plat.ingredients.map((ing) => {
                const q = analyse.poids[ing.nom] ?? ing.g;
                return (
                  <div key={ing.nom} className="rounded-2xl border p-3" style={{ borderColor: theme.doux }}>
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold" style={{ color: theme.texte }}>{ing.nom}</span>
                      <span className="font-medium" style={{ color: theme.fonce }}>
                        {Math.round((q / 100) * ing.kcal)} kcal
                      </span>
                    </div>
                    <div className="mt-2 flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={Math.max(60, Math.round(ing.g * 2.5))}
                        value={q}
                        onChange={(e) => setPoidsIngredient(ing.nom, Number(e.target.value))}
                        className="flex-1"
                        style={{ accentColor: themeId === "licorne" ? theme.accent : theme.moyen }}
                      />
                      <input
                        type="number"
                        value={q}
                        onChange={(e) => setPoidsIngredient(ing.nom, Math.max(0, Number(e.target.value) || 0))}
                        className="w-20 rounded-lg border px-2 py-1 text-right text-sm"
                        style={{ borderColor: theme.doux, background: theme.clair, color: theme.texte }}
                      />
                      <span className="text-xs" style={{ color: theme.fonce, opacity: 0.7 }}>g</span>
                    </div>
                    <div className="mt-1.5 flex gap-2 text-[11px]" style={{ color: theme.fonce, opacity: 0.65 }}>
                      <span>P {((q / 100) * ing.prot).toFixed(1)}g</span>
                      <span>G {((q / 100) * ing.gluc).toFixed(1)}g</span>
                      <span>L {((q / 100) * ing.lip).toFixed(1)}g</span>
                      {!ing.tags.vegetarien && <span>🥩 viande</span>}
                      {ing.tags.lactose && <span>🥛 lactose</span>}
                      {ing.tags.gluten && <span>🌾 gluten</span>}
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              onClick={ajouterJournal}
              className="mt-5 h-11 w-full rounded-xl text-sm font-bold text-white shadow transition active:scale-95"
              style={{ background: themeId === "licorne" ? theme.accent : theme.fonce }}
            >
              Ajouter au journal ({Math.round(t.kcal)} kcal, note {note})
            </button>
            {effortRepas && (
              <div className="mt-3 rounded-2xl p-3 text-xs" style={{ background: theme.clair, color: theme.fonce }}>
                🏃 Pour éliminer ce repas : <b>{effortRepas.minutes} min</b> de course à pied
                (≈ {effortRepas.km} km{profil ? ", calculé sur votre poids de " + profil.poids + " kg" : ""}).
              </div>
            )}
          </section>
        )}

        <section className="rounded-3xl border p-5 shadow-sm" style={{ background: theme.card, borderColor: theme.doux }}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: theme.fonce }}>
              3 · Journal du jour
            </h2>
            <label className="flex items-center gap-2 text-xs" style={{ color: theme.fonce }}>
              Objectif
              <input
                type="number"
                value={objectif}
                onChange={(e) => setObjectif(Math.max(0, Number(e.target.value) || 0))}
                className="w-20 rounded-lg border px-2 py-1 text-right"
                style={{ borderColor: theme.doux, background: theme.clair, color: theme.texte }}
              />
              kcal
            </label>
          </div>
          {journalDuJour.length === 0 ? (
            <p className="rounded-2xl p-6 text-center text-sm" style={{ background: theme.clair, color: theme.fonce, opacity: 0.8 }}>
              Aucun repas enregistré. Analysez une photo pour commencer.
            </p>
          ) : (
            <ul className="space-y-2">
              {journalDuJour.map((r) => (
                <li key={r.id} className="flex items-center gap-3 rounded-2xl border p-3" style={{ borderColor: theme.doux }}>
                  {r.photo && <img src={r.photo} alt="" className="h-12 w-12 rounded-xl object-cover" />}
                  <div className="flex-1">
                    <div className="text-sm font-semibold">{r.nom}</div>
                    <div className="text-xs" style={{ color: theme.fonce, opacity: 0.7 }}>
                      {r.heure} · {r.kcal} kcal
                    </div>
                  </div>
                  <span
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-sm font-black text-white"
                    style={{ background: COULEURS[r.note] }}
                  >
                    {r.note}
                  </span>
                  <button
                    onClick={() => setJournal((j) => j.filter((x) => x.id !== r.id))}
                    className="rounded-lg px-2 py-1 text-xs"
                    style={{ color: "#cf4436" }}
                    aria-label="Supprimer"
                  >
                    ✕
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="flex items-center gap-2">
        </div>
        
        {historique.length > 0 && (
          <section className="rounded-3xl border p-5 shadow-sm" style={{ background: theme.card, borderColor: theme.doux }}>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wide" style={{ color: theme.fonce }}>
                Historique
              </h2>
              <button
                onClick={() => setJournal((j) => j.filter((r) => r.date === AUJOURDHUI))}
                className="rounded-lg px-2 py-1 text-xs font-semibold"
                style={{ color: "#cf4436" }}
                title="Effacer les jours passés"
              >
                Effacer
              </button>
            </div>
            <ul className="space-y-2">
              {historique.map(([jour, repas]) => {
                const kcal = repas.reduce((s, r) => s + r.kcal, 0);
                const d = new Date(jour + "T12:00:00");
                const libelle = d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
                return (
                  <li key={jour} className="flex items-center justify-between rounded-2xl border p-3" style={{ borderColor: theme.doux }}>
                    <div>
                      <div className="text-sm font-semibold capitalize" style={{ color: theme.fonce }}>{libelle}</div>
                      <div className="text-xs" style={{ color: theme.fonce, opacity: 0.7 }}>{repas.length} repas scannés</div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold" style={{ color: theme.fonce }}>{kcal} kcal</div>
                      <div className="text-xs font-bold" style={{ color: kcal > objectif ? "#cf4436" : "#2e7d32" }}>
                        {kcal > objectif ? "+" : ""}{kcal - objectif} vs objectif
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {besoin > 0 && (
          <section className="rounded-3xl border p-5 shadow-sm" style={{ background: theme.card, borderColor: theme.doux }}>
            <h2 className="mb-3 text-sm font-bold uppercase tracking-wide" style={{ color: theme.fonce }}>
              Maintien du poids · références OMS
            </h2>
            <div className="space-y-2 text-sm" style={{ color: theme.fonce }}>
              <div className="flex items-center justify-between">
                <span>Besoin de maintien (métabolisme × PAL 1.4)</span>
                <b>{besoin} kcal/j</b>
              </div>
              <div className="flex items-center justify-between">
                <span>Consommé aujourd'hui</span>
                <b>{consomme} kcal</b>
              </div>
              <div className="flex items-center justify-between">
                <span>Écart vs besoin de maintien</span>
                <b style={{ color: consomme - besoin > 0 ? "#cf4436" : "#2e7d32" }}>
                  {consomme - besoin > 0 ? "+" : ""}{consomme - besoin} kcal
                </b>
              </div>
              <div className="rounded-2xl p-3 text-xs" style={{ background: theme.clair }}>
                {surplusJour > 0 ? (
                  <>🏃 Pour compenser l'excédent et maintenir le poids : <b>{effortJour.minutes} min</b> de course à pied (≈ {effortJour.km} km). Sinon, réduire l'apport à {besoin} kcal/j.</>
                ) : (
                  <>✅ Vous êtes dans votre besoin de maintien. L'OMS recommande aussi 150 à 300 min d'activité physique modérée par semaine.</>
                )}
              </div>
            </div>
          </section>
        )}

        {visites.total > 0 && (
          <div className="pb-4 text-center text-[11px]" style={{ color: theme.fonce, opacity: 0.55 }}>
            👁 {visites.total} visites · {visites.mois} ce mois-ci
          </div>
        )}
        <div className="pb-5 pt-2 text-center">
          <a
            href="https://locationscime-stack.github.io/CharlesEtduc/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center rounded-full px-4 py-1.5 text-xs font-black tracking-wide transition active:scale-95"
            style={{ background: "#22301c" }}
            title="Page d'accueil CharlesEtduc"
          >
            <span style={{ color: "#ffffff" }}>by Charles</span>
            <span style={{ color: "#ffd400" }}>Etduc</span>
          </a>
        </div>
      </main>
    </div>
  );
}
