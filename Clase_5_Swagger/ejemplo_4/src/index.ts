import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { OpenAPIRegistry, OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { createRoutes } from './routes';
// import fs from 'fs';

const app = express();
const PORT = 3000;

app.use(express.json());

const registry = new OpenAPIRegistry();

const router = createRoutes(registry);
app.use(router);

const generator = new OpenApiGeneratorV3(registry.definitions);

const openApiSpec = generator.generateDocument({
    openapi: '3.0.0',
    info: {
        title: 'API de Tasks',
        description: 'API sencilla para gestionar tareas - Clase Swagger Coderhouse',
        version: '1.0.0',
    },
    servers: [{ url: 'http://localhost:3000', description: 'Servidor local' }],
});

// fs.writeFileSync('./openapi.json', JSON.stringify(openApiSpec, null, 2));

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Swagger UI disponible en http://localhost:${PORT}/api-docs`);
});
