import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({ limit: "12mb" }));

// Santé du service (Render health check)
app.get("/api/health", (_req, res) => res.json({ ok: true }));

// Proxy analyse : la clé Mistral reste côté serveur (variable d'environnement)
app.post("/api/analyze", async (req, res) => {
  try {
    const { image, model } = req.body ?? {};
    if (!image || typeof image !== "string") {
      return res.status(400).json({ error: "Champ image manquant" });
    }
    const cleApi = process.env.CALORIO_MISTRAL_API_KEY;
    if (!cleApi) {
      return res.status(500).json({ error: "CALORIO_MISTRAL_API_KEY non configurée sur le serveur" });
    }
    const reponse = await fetch("https://api.mistral.ai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer " + cleApi,
      },
      body: JSON.stringify({
        model: model || "mistral-medium-latest",
        temperature: 0.2,
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: PROMPT },
              { type: "image_url", image_url: image },
            ],
          },
        ],
      }),
    });
    if (!reponse.ok) {
      return res.status(502).json({ error: "API Mistral " + reponse.status + " : " + (await reponse.text()).slice(0, 200) });
    }
    const data = await reponse.json();
    const contenu = data.choices?.[0]?.message?.content ?? "";
    const debut = contenu.indexOf("{");
    const fin = contenu.lastIndexOf("}");
    if (debut === -1 || fin === -1) {
      return res.status(502).json({ error: "Réponse illisible de l'API" });
    }
    return res.json(JSON.parse(contenu.slice(debut, fin + 1)));
  } catch (e) {
    return res.status(500).json({ error: e instanceof Error ? e.message : String(e) });
  }
});

// Front buildé
app.use(express.static(path.join(__dirname, "..", "dist")));
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "..", "dist", "index.html")));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Calorio en ligne sur le port " + PORT));

const PROMPT = 'Tu es un nutritionniste. Analyse la photo dun repas. Consignes : 1) Ignore tout objet non alimentaire visible (clavier, table, mains, ustensiles, emballages) et concentre-toi uniquement sur la nourriture comestible. 2) Identifie le plat principal par son nom culinaire precis, y compris les plats regionaux et traditionnels : Choucroute garnie, Cassoulet, Baeckeoffe, Quiche lorraine, Pot-au-feu, Tajine, Paella, Risotto. Ne reduis pas un plat cuisine a un nom generique (hot-dog, sandwich, plat mixte) : la choucroute nest pas un hot-dog. 3) Liste TOUS les ingredients alimentaires visibles du plat, meme les garnitures et sauces, avec une estimation realiste du poids en grammes de la portion photographiee. 4) Utilise des tables nutritionnelles standard (type CIQUAL) pour les valeurs kcal, proteines, glucides, lipides pour 100 g. 5) Sois exhaustif : un plat incomplet est une analyse ratee. Réponds UNIQUEMENT avec un JSON valide, sans texte autour, au format : {"nom": string, "fibre": number (g/100g), "sel": number (g/100g), "ingredients": [{"nom": string, "g": number (poids estime en grammes), "kcal": number (kcal/100g), "prot": number (g/100g), "gluc": number (g/100g), "lip": number (g/100g), "vegetarien": boolean, "vegan": boolean, "gluten": boolean (contient du gluten), "lactose": boolean (contient du lactose)}]}';
