// ============================================================
// bench.mjs — Script de benchmark: 1000 req Caso A vs 1000 req Caso B
// ============================================================
// Ejecuta peticiones secuenciales contra ambos endpoints
// y reporta estadísticas comparativas por consola.
// ============================================================

const ITERATIONS = 1000;
const BASE_URL = "http://localhost:3002";

async function bench(label, endpoint) {
  const times = [];

  for (let i = 0; i < ITERATIONS; i++) {
    const start = performance.now();
    const res = await fetch(`${BASE_URL}${endpoint}`);
    await res.json();
    const elapsed = performance.now() - start;
    times.push(elapsed);
  }

  const avg = times.reduce((a, b) => a + b, 0) / times.length;
  const min = Math.min(...times);
  const max = Math.max(...times);
  const p50 = times.sort((a, b) => a - b)[Math.floor(times.length * 0.5)];
  const p90 = times.sort((a, b) => a - b)[Math.floor(times.length * 0.9)];
  const p99 = times.sort((a, b) => a - b)[Math.floor(times.length * 0.99)];

  console.log(`\n══════ ${label} (${ITERATIONS} peticiones) ══════`);
  console.log(`  Promedio : ${avg.toFixed(3)} ms`);
  console.log(`  Mínimo   : ${min.toFixed(3)} ms`);
  console.log(`  Máximo   : ${max.toFixed(3)} ms`);
  console.log(`  P50      : ${p50.toFixed(3)} ms`);
  console.log(`  P90      : ${p90.toFixed(3)} ms`);
  console.log(`  P99      : ${p99.toFixed(3)} ms`);

  return avg;
}

console.log("Iniciando benchmark...\n");

const avgA = await bench("Caso A — Lectura desde disco (/disk)", "/disk");
const avgB = await bench("Caso B — Cache en memoria  (/cached)", "/cached");

console.log("\n══════════════════════════════════════════");
console.log(`  Diferencia promedio: ${(avgA - avgB).toFixed(3)} ms`);
console.log(`  Speedup: ${(avgA / avgB).toFixed(2)}x más rápido (Caso B)`);
console.log("══════════════════════════════════════════\n");
