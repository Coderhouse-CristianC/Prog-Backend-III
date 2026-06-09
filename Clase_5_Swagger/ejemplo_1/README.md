# Ejemplo 1 - YAML Manual (OpenAPI desde cero)

## Que enseña este ejemplo

Este es el punto de partida. Vas a escribir la especificacion OpenAPI 3.0.0 a mano en un archivo YAML separado (`swagger.yaml`). Esto te permite entender la estructura completa de OpenAPI sin ninguna capa de abstraccion.

**Conceptos clave:**
- Que es OpenAPI y como se estructura un documento
- Las secciones principales: `info`, `servers`, `paths`, `components/schemas`
- Como usar `$ref` para reutilizar schemas entre endpoints
- Como servir la documentacion con `swagger-ui-express`

## Dependencias

| Paquete | Para que sirve |
|---------|---------------|
| `express` | Framework web para la API |
| `swagger-ui-express` | Middleware que sirve la UI de Swagger en el navegador |
| `yaml` | Parsea el archivo `swagger.yaml` a un objeto JSON |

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

En Swagger UI vas a poder ver los 4 endpoints documentados, sus parametros, bodies, respuestas, y ademas probarlos directamente desde el navegador con el boton "Try it out".

## Orden de lectura

### 1. `swagger.yaml` (empezar por aca)

Este es el corazon del ejemplo. Es donde esta toda la documentacion de la API. Leer en este orden:

1. **Lineas 1-10** (`openapi`, `info`, `servers`) - La cabecera del documento. Define la version de OpenAPI, el titulo de la API y la URL base.
2. **Lineas 123-161** (`components/schemas`) - Los modelos de datos. Aca se definen `Task`, `TaskInput` y `Error`. Estos schemas se reutilizan en todos los endpoints con `$ref`.
3. **Lineas 12-61** (`paths: /tasks`) - Los endpoints GET y POST sobre `/tasks`. Nota como usan `$ref: '#/components/schemas/Task'` en vez de repetir el schema completo.
4. **Lineas 62-121** (`paths: /tasks/{id}`) - Los endpoints GET y DELETE con parametro de path. Nota la seccion `parameters` que define el parametro `id`.

**Punto clave:** Si quisieras agregar un campo `priority` a las tasks, solo lo cambias en `components/schemas/Task` y se propaga a todos los endpoints que lo referencian con `$ref`.

### 2. `index.js`

El archivo del servidor. No tiene nada de especial en cuanto a Swagger, solo dos lineas relevantes:

- **Linea 11** - Lee y parsea el archivo YAML: `yaml.parse(fs.readFileSync('./swagger.yaml', 'utf8'))`
- **Linea 12** - Sirve Swagger UI en `/api-docs`: `app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument))`

El resto es la logica normal de la API con Express.

## Estructura del proyecto

```
ejemplo_1/
├── package.json
├── index.js          # Servidor Express + endpoints
├── swagger.yaml      # Documentacion OpenAPI 3.0.0 escrita a mano
└── node_modules/
```

## Comparacion con los otros ejemplos

Este ejemplo tiene la documentacion **100% separada del codigo**. El archivo `swagger.yaml` no tiene relacion con `index.js` mas alla de ser servido por el servidor. Esto significa que:

- La documentacion puede desactualizarse respecto al codigo si alguien cambia un endpoint y no actualiza el YAML
- No hay validacion automatica de que la documentacion coincida con la implementacion
- Es la forma mas explicita y transparente de documentar: ves exactamente lo que Swagger va a mostrar

En el [ejemplo 2](../ejemplo_2/) vamos a mover esta misma documentacion dentro del codigo usando JSDoc.
