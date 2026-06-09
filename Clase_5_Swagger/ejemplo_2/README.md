# Ejemplo 2 - JSDoc con sintaxis OpenAPI (swagger-jsdoc)

## Que enseña este ejemplo

La documentacion se mueve del archivo YAML separado a **comentarios JSDoc pegados a cada endpoint**. Pero ojo: la sintaxis dentro de los comentarios es **exactamente la misma que el YAML del ejemplo 1**. Lo que cambia es donde se escribe, no como se escribe.

**Conceptos clave:**
- Como funciona `swagger-jsdoc`: lee comentarios `@openapi` y genera un objeto OpenAPI
- La diferencia entre "documentacion separada" vs "documentacion junto al codigo"
- Que `swagger-jsdoc` no es realmente "automatico" — sigue siendo OpenAPI YAML manual, solo que dentro de comentarios

## Dependencias

| Paquete | Para que sirve |
|---------|---------------|
| `express` | Framework web para la API |
| `swagger-jsdoc` | Lee comentarios JSDoc con tag `@openapi` y genera la spec OpenAPI |
| `swagger-ui-express` | Middleware que sirve la UI de Swagger en el navegador |

## Como levantar el proyecto

```bash
pnpm install
pnpm start
```

## Donde ver el resultado

| Que | URL |
|-----|-----|
| API (GET todas las tasks) | http://localhost:3000/tasks |
| API (GET task por ID) | http://localhost:3000/tasks/1 |
| Swagger UI (documentacion interactiva) | http://localhost:3000/api-docs |

El resultado en Swagger UI es **identico** al ejemplo 1. Lo que cambia es como se genera la documentacion, no lo que se ve.

## Orden de lectura

### 1. `index.js` - Configuracion de swagger-jsdoc (lineas 1-25)

Empezar por las primeras lineas que configuran todo:

- **Lineas 10-23** - El objeto de configuracion de `swagger-jsdoc`:
  ```js
  const swaggerSpec = swaggerJsdoc({
      definition: { ... },  // info, servers (lo que antes iba en el YAML)
      apis: ['./index.js'], // de donde lee los comentarios JSDoc
  });
  ```
  - `definition`: La cabecera del documento OpenAPI (version, titulo, servers). En el ejemplo 1 esto estaba en las primeras lineas del YAML.
  - `apis`: Le dice a `swagger-jsdoc` que archivos escanear buscando comentarios `@openapi`.

- **Linea 25** - Sirve Swagger UI: `app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec))`. Igual que el ejemplo 1, pero ahora `swaggerSpec` se genera dinamicamente en vez de leerse de un archivo.

### 2. `index.js` - Comentarios JSDoc de cada endpoint

Ahora mira los comentarios arriba de cada endpoint. Comparalos con el `swagger.yaml` del ejemplo 1:

- **Lineas 35-56** - JSDoc del `GET /tasks` → Es el mismo YAML del ejemplo 1, pero dentro de un bloque `/** @openapi ... */`
- **Lineas 61-93** - JSDoc del `GET /tasks/:id`
- **Lineas 105-136** - JSDoc del `POST /tasks`
- **Lineas 154-186** - JSDoc del `DELETE /tasks/:id`
- **Lineas 199-238** - JSDoc con los schemas compartidos (`Task`, `TaskInput`, `Error`). Equivalente a la seccion `components/schemas` del YAML del ejemplo 1.

**Punto clave:** Si comparas cualquier bloque `@openapi` de este archivo con la seccion correspondiente en `swagger.yaml` del ejemplo 1, vas a ver que **la sintaxis es identica**. `swagger-jsdoc` literalmente extrae ese YAML del comentario y lo junta con el `definition` para armar el documento OpenAPI completo.

## Estructura del proyecto

```
ejemplo_2/
├── package.json
├── index.js          # Servidor Express + endpoints + JSDoc con OpenAPI
└── node_modules/
```

## Comparacion con el ejemplo anterior

| Aspecto | ejemplo_1 | ejemplo_2 |
|---------|-----------|-----------|
| Donde se escribe la doc | `swagger.yaml` separado | Comentarios JSDoc en `index.js` |
| Sintaxis | OpenAPI YAML | **La misma** OpenAPI YAML |
| Se actualiza junto al codigo? | No necesariamente | Si, esta pegado al endpoint |
| Archivo YAML? | Si, se lee con `fs.readFileSync` | No, se genera dinamicamente |
| Cantidad de archivos | 2 (`index.js` + `swagger.yaml`) | 1 (`index.js`) |

**Ventaja:** Cuando alguien modifica un endpoint, la documentacion esta justo arriba. Es mas facil recordar actualizarla.

**Desventaja:** Sigue siendo sintaxis OpenAPI manual. No hay validacion de que coincida con el codigo. Si cambias el body que acepta un endpoint, tenes que acordarte de actualizar el JSDoc tambien.

En el [ejemplo 3](../ejemplo_3/) vamos a ver una sintaxis diferente: JSDoc nativo de verdad.
