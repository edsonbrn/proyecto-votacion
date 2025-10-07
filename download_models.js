// download_models.js

const https = require('https');
const fs = require('fs');
const path = require('path');

const targetDir = path.join(__dirname, 'frontend', 'public', 'models');

// URLs directas a los archivos crudos
const filesToDownload = [
  'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-weights_manifest.json',
  'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/tiny_face_detector_model-shard1',
  'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-weights_manifest.json',
  'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_landmark_68_model-shard1',
  'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-weights_manifest.json',
  'https://raw.githubusercontent.com/justadudewhohacks/face-api.js/master/weights/face_recognition_model-shard1'
];

// Función para descargar un archivo
function downloadFile(url, dest) {
  return new Promise((resolve, reject) => {
    https.get(url, (response) => {
      if (response.statusCode !== 200) {
        reject(new Error(`Failed to get '${url}' (${response.statusCode})`));
        return;
      }
      const file = fs.createWriteStream(dest);
      response.pipe(file);
      file.on('finish', () => {
        file.close(resolve);
      });
    }).on('error', (err) => {
      fs.unlink(dest, () => reject(err));
    });
  });
}

async function run() {
  console.log('Starting model download...');

  // 1. Asegurarse de que la carpeta de destino exista
  if (!fs.existsSync(targetDir)) {
    console.log(`Creating directory: ${targetDir}`);
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // 2. Descargar cada archivo
  for (const url of filesToDownload) {
    const fileName = path.basename(url);
    const destPath = path.join(targetDir, fileName);
    try {
      console.log(`Downloading ${fileName}...`);
      await downloadFile(url, destPath);
      console.log(` -> Saved to ${destPath}`);
    } catch (error) {
      console.error(`Error downloading ${fileName}:`, error);
    }
  }

  console.log('\nDownload complete! All models are in frontend/public/models.');
  console.log('You can now start your frontend server with "npm run dev".');
}

run();