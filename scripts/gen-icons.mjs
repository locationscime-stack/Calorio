import path from "path";
import fs from "fs";
import sharp from "sharp";

const svg = path.join("public", "icon.svg");
const outDir = path.join("dist", "icons");
fs.mkdirSync(outDir, { recursive: true });

const tailles = [
  { nom: "icon-512.png", taille: 512 },
  { nom: "icon-192.png", taille: 192 },
  { nom: "apple-touch-icon.png", taille: 180 },
  { nom: "favicon-32.png", taille: 32 },
];

for (const { nom, taille } of tailles) {
  await sharp(svg, { density: 400 }).resize(taille, taille).png().toFile(path.join(outDir, nom));
  console.log("icone generee : " + nom);
}
