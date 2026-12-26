/**
 * Builds the extension and creates a zip containing a "build" folder
 * with all compiled assets, ready for Twitch extension upload.
 *
 * Usage: npm run build:zip
 */
const { execSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const archiver = require('archiver')

const ROOT = path.resolve(__dirname, '..')
const BUILD_DIR = path.join(ROOT, 'build')
const ZIP_PATH = path.join(ROOT, 'build.zip')

async function main() {
  // 1. Build the project
  console.log('[build:zip] Building extension...')
  execSync('npx react-scripts build', {
    cwd: ROOT,
    stdio: 'inherit',
    env: { ...process.env, GENERATE_SOURCEMAP: 'false', CI: 'false' },
    shell: true,
  })

  if (!fs.existsSync(BUILD_DIR)) {
    console.error('[build:zip] Build folder not found after build.')
    process.exit(1)
  }

  // 2. Remove existing zip
  if (fs.existsSync(ZIP_PATH)) {
    fs.unlinkSync(ZIP_PATH)
  }

  // 3. Create zip with a top-level "build" folder
  console.log('[build:zip] Creating build.zip...')
  await new Promise((resolve, reject) => {
    const output = fs.createWriteStream(ZIP_PATH)
    const archive = archiver('zip', { zlib: { level: 9 } })

    output.on('close', resolve)
    archive.on('error', reject)

    archive.pipe(output)
    // Put everything under a "build/" folder inside the zip
    archive.directory(BUILD_DIR, 'build')
    archive.finalize()
  })

  const size = (fs.statSync(ZIP_PATH).size / 1024).toFixed(1)
  console.log(`[build:zip] Done: ${ZIP_PATH} (${size} KB)`)
}

main().catch((err) => {
  console.error('[build:zip] Failed:', err.message)
  process.exit(1)
})