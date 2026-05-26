// Demo de Observabilidad: Logging estructurado + Métricas Prometheus

import express from "express";
import pino from "pino";
import client from "prom-client";
import crypto from "node:crypto";

client.collectDefaultMetrics();

const httpRequestsTotal = new client.Counter({
    name: "http_requests_total",
    help: "Total de peticiones procesadas",
});

const httpRequestDurationSeconds = new client.Histogram({
    name: "http_request_duration_seconds",
    help: "Latencia de peticiones en segundos",
    buckets: [0.01, 0.025, 0.05, 0.1, 0.25, 0.5],
});

const logger = pino({ level: "info" });

const app = express();
const PORT = 3000;

app.get("/process", (req, res) => {
    const reqId = crypto.randomUUID();
    logger.info({ reqId }, "Procesando petición");

    const endTimer = httpRequestDurationSeconds.startTimer();
    const delay = Math.floor(Math.random() * 41) + 10;

    setTimeout(() => {
        httpRequestsTotal.inc();
        endTimer();
        logger.info({ reqId, delay }, "Petición completada");
        res.json({ status: "ok", reqId });
    }, delay);
});

app.get("/metrics", async (req, res) => {
    res.set("Content-Type", client.register.contentType);
    res.end(await client.register.metrics());
});

app.listen(PORT, () => {
    logger.info(`Servidor escuchando en http://localhost:${PORT}`);
});
