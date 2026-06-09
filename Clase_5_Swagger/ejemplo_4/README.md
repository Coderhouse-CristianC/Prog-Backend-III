# Ejemplo 4 - TypeScript + Zod (Automatizacion total)

## Que enseña este ejemplo

Este es el nivel maximo de automatizacion. Los **esquemas Zod** son la unica fuente de verdad: una sola definicion sirve para tres cosas simultaneamente:

1. **Tipado en desarrollo** — `z.infer<typeof TaskSchema>` genera el tipo TypeScript automaticamente
2. **Validacion en runtime** — El middleware `validate(TaskInputSchema)` valida el body del request
3. **Documentacion OpenAPI** — `registry.registerPath()` usa los mismos schemas para generar la spec

No hay YAML. No hay JSDoc. Los esquemas Zod hacen todo.

**Conceptos clave:**
- Zod como "single source of truth" para datos
- `z.infer` para obtener tipos TypeScript desde schemas Zod
- `@asteasolutions/zod-to-openapi` para registrar schemas y rutas dinamicamente
- Middleware de validacion con Zod
- Separacion del proyecto en modulos (`schemas`, `routes`, `middleware`, `index`)

## Dependencias

| Paquete | Para que sirve |
|---------|---------------|
| `express` | Framework web para la API |
| `zod` | Definicion de schemas + validacion en runtime |
| `@asteasolutions/zod-to-openapi` | Traduce schemas Zod a OpenAPI + registro de rutas |
| `swagger-ui-express` | Middleware que sirve la UI de Swagger |
| `typescript` | Compilador TypeScript (devDependency) |
| `tsx` | Ejecuta `.ts` directamente sin compilar (devDependency) |
| `@types/express` | Tipos TypeScript para Express (devDependency) |

## Como levantar el proyecto

```bash
pnpm install
pnpm start
```

Nota: `pnpm start` ejecuta `tsx src/index.ts`, que corre TypeScript directamente sin paso de compilacion.

## Donde ver el resultado

| Que | URL |
|-----|-----|
| API (GET todas las tasks) | http://localhost:3000/tasks |
| API (GET task por ID) | http://localhost:3000/tasks/1 |
| Swagger UI (documentacion interactiva) | http://localhost:3000/api-docs |

## Orden de lectura

### 1. `src/schemas.ts` — La fuente unica de verdad

Este es el archivo mas importante. Empezar por aca.

- **Linea 4** — `extendZodWithOpenApi(z)`: Extiende Zod con el metodo `.openapi()` que permite agregar metadatos (descripcion, ejemplo) a los schemas.
- **Lineas 6-14** — `TaskSchema`: Define el schema de una task completa. Cada campo tiene `.openapi({ description: '...' })` para la documentacion. El `.openapi('Task', { example: ... })` del objeto le da nombre y ejemplo al schema en OpenAPI.
- **Lineas 16-23** — `TaskInputSchema`: Schema para el body del POST. `title` es obligatorio, `completed` es `.optional()`.
- **Lineas 25-31** — `ErrorSchema`: Schema generico de error.
- **Lineas 33-34** — `export type Task = z.infer<typeof TaskSchema>`: **Aca esta la magia.** El tipo TypeScript se infiere automaticamente del schema Zod. No hay que definir interfaces duplicadas.

**Punto clave:** Este archivo se usa en los 3 niveles:
- `routes.ts` lo importa para registrar los schemas en OpenAPI (`registry.registerPath`)
- `routes.ts` lo importa para tipar los datos (`Task`, `TaskInput`)
- `middleware.ts` usa `TaskInputSchema` para validar el body en runtime

### 2. `src/middleware.ts` — Validacion en runtime

- **Lineas 4-12** — `validate(schema)`: Un middleware generico que recibe un schema Zod, hace `schema.parse(req.body)`, y si falla devuelve 400 con los errores. En `routes.ts` se usa como `validate(TaskInputSchema)` en el POST.

### 3. `src/routes.ts` — Rutas + registro OpenAPI

Aca es donde todo se conecta. Cada endpoint tiene dos partes:

1. **`registry.registerPath({...})`** — Registra el endpoint en OpenAPI usando los schemas Zod
2. **`router.get/post/delete(...)`** — El handler Express de la ruta

Ejemplo con el POST (lineas 74-109):

```ts
// Registro en OpenAPI (documentacion)
registry.registerPath({
    method: 'post',
    path: '/tasks',
    request: {
        body: { content: { 'application/json': { schema: TaskInputSchema } } },
        //                                  ^^^ usa el mismo schema Zod
    },
    responses: {
        201: { content: { 'application/json': { schema: TaskSchema } } },
        400: { content: { 'application/json': { schema: ErrorSchema } } },
    },
});

// Handler con validacion (runtime)
router.post('/tasks', validate(TaskInputSchema), (req, res) => {
    //                        ^^^ mismo schema para validar
    const { title, completed } = req.body as TaskInput;
    //                                            ^^^ tipo inferido del schema
});
```

**Los tres usos del mismo schema en una sola ruta:**
- `schema: TaskInputSchema` → documentacion OpenAPI
- `validate(TaskInputSchema)` → validacion del body
- `as TaskInput` → tipado TypeScript (`TaskInput = z.infer<typeof TaskInputSchema>`)

### 4. `src/index.ts` — Armado del documento OpenAPI

- **Linea 12** — Se crea el `OpenAPIRegistry` (registro global)
- **Linea 14** — Se crean las rutas pasandole el registry (asi cada ruta se auto-registra)
- **Lineas 17-27** — Se genera el documento OpenAPI a partir de todo lo registrado:
  ```ts
  const generator = new OpenApiGeneratorV3(registry.definitions);
  const openApiSpec = generator.generateDocument({
      openapi: '3.0.0',
      info: { ... },
      servers: [ ... ],
  });
  ```
- **Linea 29** — `fs.writeFileSync('./openapi.json', ...)` — **Esta comentada.** Si la descomentas, genera un archivo `openapi.json` fisico que podes importar en Postman, Insomnia, o cualquier herramienta que soporte OpenAPI.
- **Linea 31** — Sirve Swagger UI con el spec generado

## Estructura del proyecto

```
ejemplo_4/
├── src/
│   ├── schemas.ts     # Esquemas Zod (fuente unica de verdad)
│   ├── middleware.ts   # Middleware de validacion con Zod
│   ├── routes.ts       # Rutas Express + registro OpenAPI
│   └── index.ts        # App setup + generador OpenAPI
├── tsconfig.json       # Configuracion TypeScript
├── package.json
└── node_modules/
```

## Comparacion con el ejemplo anterior

| Aspecto | ejemplo_3 | ejemplo_4 |
|---------|-----------|-----------|
| Lenguaje | JavaScript | TypeScript |
| Definicion de schemas | `@typedef` / `@property` JSDoc | `z.object()` / `z.string()` Zod |
| Tipado | Ninguno | Automatico via `z.infer` |
| Validacion | Manual (`if (!title)`) | Automatica via middleware Zod |
| Documentacion | JSDoc traducido a OpenAPI | Schemas Zod traducidos a OpenAPI |
| Archivos | 1 (`index.js`) | 4 (`schemas`, `middleware`, `routes`, `index`) |
| Se puede desactualizar? | Si, si cambias el codigo y no el JSDoc | **No**, el schema es el mismo objeto |

**Ventaja principal:** El schema Zod es un objeto JavaScript real que se ejecuta. No es texto en un YAML ni un comentario. Si cambias el schema, se actualiza el tipado, la validacion y la documentacion automaticamente. Es imposible que se desactualicen entre si.

**Exportar a Postman/Insomnia:** Descomenta la linea 29 de `src/index.ts` (`fs.writeFileSync`) y se genera un archivo `openapi.json` que podes importar directamente en Postman o Insomnia. En un clic tenes toda la coleccion de endpoints lista para probar.
