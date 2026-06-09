# Ejemplo 3 - JSDoc Nativo (express-jsdoc-swagger)

## Que enseña este ejemplo

Aca la documentacion usa **sintaxis JSDoc de verdad** (`@typedef`, `@property`, `@return`, `@param`) en vez de incrustar YAML dentro de comentarios. La libreria `express-jsdoc-swagger` lee esos comentarios y los traduce a OpenAPI internamente.

**Conceptos clave:**
- JSDoc es un estandar de documentacion para JavaScript que existe desde antes de Swagger
- `express-jsdoc-swagger` traduce esa sintaxis familiar a OpenAPI sin que escribas YAML
- Los schemas se definen con `@typedef` y `@property`
- Los endpoints se documentan con `@summary`, `@param`, `@return`

## Dependencias

| Paquete | Para que sirve |
|---------|---------------|
| `express` | Framework web para la API |
| `express-jsdoc-swagger` | Lee JSDoc nativo y genera la spec OpenAPI + sirve Swagger UI automaticamente |

Nota: no necesita `swagger-ui-express` por separado. `express-jsdoc-swagger` lo incluye y configura solo.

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

## Orden de lectura

### 1. `index.js` - Configuracion (lineas 1-22)

Empezar por la configuracion de `express-jsdoc-swagger`:

- **Lineas 9-22** - Configuracion:
  ```js
  expressJSDocSwagger(app)({
      info: { ... },            // titulo, descripcion, version
      servers: [ ... ],         // URL base
      baseDir: __dirname,       // directorio base para buscar archivos
      filesPattern: './index.js', // que archivos escanear
      exposeSwaggerUI: true,    // sirve /api-docs automaticamente
      swaggerUIPath: '/api-docs', // ruta donde se expone
  });
  ```
  A diferencia de `swagger-jsdoc`, aca no necesitas crear el objeto spec ni pasarle nada a `swagger-ui-express`. La libreria hace todo automaticamente.

### 2. `index.js` - Definicion de schemas (lineas 24-40)

Los schemas se definen con JSDoc clasico:

```js
/**
 * @typedef {object} Task
 * @property {integer} id - ID único de la tarea
 * @property {string} title - Título de la tarea
 * @property {boolean} completed - Indica si la tarea está completada
 */
```

Comparar con el ejemplo 1 y 2:
- **ejemplo_1**: `type: object` + `properties:` en YAML
- **ejemplo_2**: Mismo YAML dentro de `@openapi`
- **ejemplo_3**: `@typedef {object}` + `@property {tipo}` — sintaxis JSDoc nativa

Nota en `TaskInput` (linea 33): `@property {string} title.required` — el `.required` indica que es obligatorio.

### 3. `index.js` - Documentacion de endpoints (lineas 50-122)

Cada endpoint se documenta con tags JSDoc:

```js
/**
 * GET /tasks
 * @summary Obtener todas las tasks
 * @return {array<Task>} 200 - Lista de tasks obtenida correctamente
 * @return {Error} 500 - Error interno del servidor
 */
```

Tags que se usan:
- **`GET /tasks`** — Define el metodo HTTP y la ruta
- **`@summary`** — Titulo corto del endpoint
- **`@param {tipo} nombre.path.required`** — Parametros (path, query, body)
- **`@return {Tipo} status - descripcion`** — Respuestas posibles

**Punto clave:** `@return {array<Task>}` y `@param {TaskInput} request.body.required` referencian los typedef definidos arriba. Es lo equivalente a `$ref` en OpenAPI pero con sintaxis JSDoc.

## Estructura del proyecto

```
ejemplo_3/
├── package.json
├── index.js          # Servidor Express + endpoints + JSDoc nativo
└── node_modules/
```

## Comparacion con el ejemplo anterior

| Aspecto | ejemplo_2 | ejemplo_3 |
|---------|-----------|-----------|
| Sintaxis de la doc | OpenAPI YAML en comentarios | JSDoc nativo (`@typedef`, `@property`) |
| Se parece a... | Copy-paste del YAML | Documentacion JavaScript de toda la vida |
| Schemas | YAML `components/schemas` | `@typedef {object}` + `@property` |
| Respuestas | YAML `responses:` con `content:` | `@return {Tipo} status - desc` |
| Paquete | `swagger-jsdoc` + `swagger-ui-express` | `express-jsdoc-swagger` (todo en uno) |
| swagger-ui-express separado? | Si | No, viene incluido |

**Ventaja:** La sintaxis es mucho mas legible para alguien que ya conoce JSDoc. No necesitas saber OpenAPI para documentar.

**Desventaja:** No tenes el control total que da escribir OpenAPI directamente. Algunas cosas avanzadas de OpenAPI pueden ser dificiles o imposibles de expresar con los tags JSDoc disponibles.

En el [ejemplo 4](../ejemplo_4/) vamos al siguiente nivel: los esquemas de datos definen todo automaticamente (tipado, validacion y documentacion) desde una sola fuente.
