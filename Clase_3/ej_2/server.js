// Caso A (disco) vs Caso B (cache en memoria) — métricas etiquetadas por caso

import express from "express";
import pino from "pino";
import client from "prom-client";
import fs from "node:fs";
import crypto from "node:crypto";

client.collectDefaultMetrics();

const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total de peticiones procesadas",
  labelNames: ["case"],
});

const httpRequestDurationSeconds = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Latencia de peticiones en segundos",
  labelNames: ["case"],
  buckets: [0.0005, 0.001, 0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1],
});

const logger = pino({ level: "info" });

let cachedData = null;

const app = express();
const PORT = 3002;

app.get("/disk", (req, res) => {
  const reqId = crypto.randomUUID();
  const endTimer = httpRequestDurationSeconds.startTimer({ case: "A" });

  logger.info({ reqId, case: "A" }, "Leyendo desde disco");

  const raw = fs.readFileSync("./data_lite.json", "utf-8");
  const data = JSON.parse(raw);

  httpRequestsTotal.inc({ case: "A" });
  endTimer();
  logger.info({ reqId, case: "A" }, "Petición completada (disco)");
  res.json({ status: "ok", case: "A", reqId, items: data.length });
});

app.get("/cached", (req, res) => {
  const reqId = crypto.randomUUID();
  const endTimer = httpRequestDurationSeconds.startTimer({ case: "B" });

  logger.info({ reqId, case: "B" }, "Leyendo desde cache");

  if (!cachedData) {
    logger.info({ reqId, case: "B" }, "Cache MISS — leyendo disco por primera vez");
    const raw = fs.readFileSync("./data_lite.json", "utf-8");
    cachedData = JSON.parse(raw);
  }

  httpRequestsTotal.inc({ case: "B" });
  endTimer();
  logger.info({ reqId, case: "B" }, "Petición completada (cache)");
  res.json({ status: "ok", case: "B", reqId, items: cachedData.length });
});

app.get("/metrics", async (req, res) => {
  res.set("Content-Type", client.register.contentType);
  res.end(await client.register.metrics());
});

app.listen(PORT, () => {
  logger.info(`Servidor escuchando en http://localhost:${PORT}`);
});
