import type { Plat, Ing } from "../types";

const PROMPT = 'Analyse ce plat photographié. Réponds UNIQUEMENT avec un JSON valide, sans texte autour, au format : {"nom": string, "fibre": number (g/100g), "sel": number (g/100g), "ingredients": [{"nom": string, "g": number (poids estimé en grammes), "kcal": number (kcal/100g), "prot": number (g/100g), "gluc": number (g/100g), "lip": number (g/100g), "vegetarien": boolean, "vegan": boolean, "gluten": boolean (contient du gluten), "lactose": boolean (contient du lactose)}]}';

// Appel direct à l'API Mistral (vision). Nécessite une clé API saisie dans les réglages.
// En production sur un site public : passer par un proxy serveur pour ne pas exposer la clé.
export async function analyserIA(dataUrl: string, cleApi: string, modele: string): Promise<Plat> {
  const reponse = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + cleApi,
    },
    body: JSON.stringify({
      model: modele,
      temperature: 0.2,
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: PROMPT },
            { type: "image_url", image_url: dataUrl },
          ],
        },
      ],
    }),
  });
  if (!reponse.ok) {
    throw new Error("API Mistral " + reponse.status + " : " + (await reponse.text()).slice(0, 200));
  }
  const data = await reponse.json();
  const contenu: string = data.choices?.[0]?.message?.content ?? "";
  const debut = contenu.indexOf("{");
  const fin = contenu.lastIndexOf("}");
  if (debut === -1 || fin === -1) throw new Error("Réponse illisible de l'API");
  const json = JSON.parse(contenu.slice(debut, fin + 1));
  const ings: Ing[] = (json.ingredients ?? []).map((i: any) => ({
    nom: String(i.nom ?? "Ingrédient"),
    g: Number(i.g) || 0,
    kcal: Number(i.kcal) || 0,
    prot: Number(i.prot) || 0,
    gluc: Number(i.gluc) || 0,
    lip: Number(i.lip) || 0,
    tags: {
      vegetarien: !!i.vegetarien,
      vegan: !!i.vegan,
      gluten: !!i.gluten,
      lactose: !!i.lactose,
    },
  }));
  if (ings.length === 0) throw new Error("Aucun ingrédient reconnu sur la photo");
  return {
    nom: String(json.nom ?? "Plat analysé"),
    fibre: Number(json.fibre) || 0,
    sel: Number(json.sel) || 0,
    ingredients: ings,
  };
}
