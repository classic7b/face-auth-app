import { createWriteStream, mkdirSync } from "fs";
import { get } from "https";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const modelsDir = join(__dirname, "../public/models");
mkdirSync(modelsDir, { recursive: true });

const BASE_URL =
  "https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights";

const FILES = [
  // Tiny Face Detector
  "tiny_face_detector_model-weights_manifest.json",
  "tiny_face_detector_model-shard1",
  // Face Landmark 68 Tiny
  "face_landmark_68_tiny_model-weights_manifest.json",
  "face_landmark_68_tiny_model-shard1",
  // Face Recognition (128D descriptor)
  "face_recognition_model-weights_manifest.json",
  "face_recognition_model-shard1",
  "face_recognition_model-shard2",
];

function download(filename) {
  return new Promise((resolve, reject) => {
    const url = `${BASE_URL}/${filename}`;
    const dest = join(modelsDir, filename);
    const file = createWriteStream(dest);
    console.log(`Downloading ${filename}...`);
    get(url, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`HTTP ${res.statusCode} for ${filename}`));
        return;
      }
      res.pipe(file);
      file.on("finish", () => {
        file.close();
        console.log(`  ✓ ${filename}`);
        resolve();
      });
    }).on("error", reject);
  });
}

(async () => {
  for (const f of FILES) {
    await download(f);
  }
  console.log("\nAll models downloaded to public/models/");
})();
