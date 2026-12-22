import type { Plat, Ing } from "../types";

const PROMPT = 'Tu es un nutritionniste. Analyse la photo dun repas. Consignes : 1) Ignore tout objet non alimentaire visible (clavier, table, mains, ustensiles, emballages) et concentre-toi uniquement sur la nourriture comestible. 2) Identifie le plat principal par son nom culinaire precis, y compris les plats regionaux et traditionnels : Choucroute garnie, Cassoulet, Baeckeoffe, Quiche lorraine, Pot-au-feu, Tajine, Paella, Risotto. Ne reduis pas un plat cuisine a un nom generique (hot-dog, sandwich, plat mixte) : la choucroute nest pas un hot-dog. 3) Liste TOUS les ingredients alimentaires visibles du plat, meme les garnitures et sauces, avec une estimation realiste du poids en grammes de la portion photographiee. 4) Utilise des tables nutritionnelles standard (type CIQUAL) pour les valeurs kcal, proteines, glucides, lipides pour 100 g. 5) Sois exhaustif : un plat incomplet est une analyse ratee. Réponds UNIQUEMENT avec un JSON valide, sans texte autour, au format : {"nom": string, "fibre": number (g/100g), "sel": number (g/100g), "ingredients": [{"nom": string, "g": number (poids estime en grammes), "kcal": number (kcal/100g), "prot": number (g/100g), "gluc": number (g/100g), "lip": number (g/100g), "vegetarien": boolean, "vegan": boolean, "gluten": boolean (contient du gluten), "lactose": boolean (contient du lactose)}]}';

// Redimensionne la photo (max 1024 px, JPEG) pour fiabiliser la vision et reduire le cout.
export async function reduireImage(dataUrl: string, max = 1024): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const ratio = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * ratio);
      canvas.height = Math.round(img.height * ratio);
      const ctx = canvas.getContext("2d");
      if (!ctx) return resolve(dataUrl);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function versPlat(json: any): Plat {
  const ings: Ing[] = (json.ingredients ?? []).map((i: any) => ({
    nom: String(i.nom ?? "Ingredient"),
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
  if (ings.length === 0) throw new Error("Aucun ingredient reconnu sur la photo");
  return {
    nom: String(json.nom ?? "Plat analyse"),
    fibre: Number(json.fibre) || 0,
    sel: Number(json.sel) || 0,
    ingredients: ings,
  };
}

// Analyse via le backend (Render) : la cle Mistral reste cote serveur.
async function analyserViaServeur(dataUrl: string, modele: string): Promise<Plat> {
  const reponse = await fetch("/api/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ image: dataUrl, model: modele }),
  });
  if (!reponse.ok) {
    throw new Error("Backend " + reponse.status + " : " + (await reponse.text()).slice(0, 200));
  }
  return versPlat(await reponse.json());
}

// Analyse directe avec la cle utilisateur (mode GitHub Pages).
async function analyserDirect(dataUrl: string, cleApi: string, modele: string): Promise<Plat> {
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
  if (debut === -1 || fin === -1) throw new Error("Reponse illisible de l API");
  return versPlat(JSON.parse(contenu.slice(debut, fin + 1)));
}

// Point d entree : avec cle -> appel direct ; sans cle -> backend (si deploye).
export async function analyserIA(dataUrl: string, cleApi: string, modele: string): Promise<Plat> {
  if (cleApi) return analyserDirect(dataUrl, cleApi, modele);
  return analyserViaServeur(dataUrl, modele);
}
