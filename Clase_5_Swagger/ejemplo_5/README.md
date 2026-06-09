# Ejemplo 5 - Mock Server con Prism (API sin codigo)

## Que enseña este ejemplo

Prism toma un archivo OpenAPI (`swagger.yaml`) y **genera una API funcional automaticamente** sin escribir una sola linea de codigo de servidor. Esto demuestra que OpenAPI no es solo documentacion: es un **contrato** que define como se comporta una API.

**Conceptos clave:**
- Que es un mock server y para que sirve
- OpenAPI como contrato entre frontend y backend
- Como trabajar en paralelo: el frontend consume el mock mientras el backend se desarrolla
- Validacion automatica de requests contra el spec

## Que es Prism

Prism (por Stoplight) es un mock server que lee una spec OpenAPI y genera una API que:
- Responde a los endpoints definidos en el spec
- Valida que los requests cumplan con los schemas (tipos, campos obligatorios)
- Devuelve respuestas con datos de ejemplo (los `example` del spec) o datos aleatorios
- No necesita escribir codigo de servidor

## Dependencias

| Paquete | Para que sirve |
|---------|---------------|
| `@stoplight/prism-cli` | CLI que levanta el mock server desde un spec OpenAPI |

Nota: **No hay Express, no hay codigo de servidor.** Solo el spec OpenAPI y Prism.

## Como levantar el proyecto

```bash
pnpm install
pnpm mock
```

O directamente sin instalar:

```bash
npx prism mock swagger.yaml
```

Prism levanta el servidor en `http://localhost:4010` (puerto 4010 por defecto).

## Donde ver el resultado

| Que | URL |
|-----|-----|
| GET todas las tasks | http://localhost:4010/tasks |
| GET task por ID | http://localhost:4010/tasks/1 |
| POST crear task | http://localhost:4010/tasks |
| DELETE task por ID | http://localhost:4010/tasks/1 |

**No hay Swagger UI.** Prism no genera documentacion visual. Genera una API funcional que responde a los endpoints.

## Orden de lectura

### 1. `swagger.yaml`

Es el mismo archivo del ejemplo_1. Prism lo lee y genera la API a partir de:
- Los `paths` → se convierten en endpoints
- Los `components/schemas` → se usan para generar respuestas con los datos de `example`
- Los `requestBody` → se usan para validar los bodies que envian los clientes

### 2. `package.json`

Solo tiene un script:
```json
"mock": "prism mock swagger.yaml"
```

### 3. No hay mas archivos

Ese es el punto. La API completa se genera desde el spec OpenAPI. No hay `index.js`, no hay handlers, no hay base de datos.

## Que hace Prism con cada endpoint

### GET /tasks
Prisma lee la response `200` con schema `type: array` + `$ref: Task`. Usa los `example` del schema Task para generar datos de ejemplo:

```json
[{"id": 1, "title": "Comprar leche", "completed": false}]
```

### POST /tasks
Prism valida que el body cumpla con `TaskInputSchema` (title obligatorio). Si mandas un body sin `title`, devuelve error 422. Si es valido, responde con 201 y datos de ejemplo.

### GET /tasks/{id} y DELETE /tasks/{id}
Prism valida que el parametro `id` sea un integer. Responde con datos de ejemplo del schema Task.

## Pruebas con curl

```bash
# GET todas las tasks
curl http://localhost:4010/tasks

# GET por ID
curl http://localhost:4010/tasks/1

# POST con body valido
curl -X POST http://localhost:4010/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Nueva task","completed":false}'

# POST con body invalido (falta title) → Prism devuelve error de validacion
curl -X POST http://localhost:4010/tasks \
  -H "Content-Type: application/json" \
  -d '{"completed":true}'

# GET con ID invalido (string en vez de integer) → Prism devuelve error
curl http://localhost:4010/tasks/abc
```

## Estructura del proyecto

```
ejemplo_5/
├── package.json
├── swagger.yaml      # Spec OpenAPI 3.0.0 (el mismo del ejemplo_1)
└── node_modules/
```

## Comparacion con el ejemplo anterior

| Aspecto | ejemplo_1 | ejemplo_5 |
|---------|-----------|-----------|
| Que hay que escribir? | API completa en `index.js` + `swagger.yaml` | Solo `swagger.yaml` |
| Puerto | 3000 | 4010 |
| Los datos son reales? | Si, se guardan en memoria | No, son datos de ejemplo del spec |
| Persiste entre requests? | Si (array en memoria) | No, cada request genera datos nuevos |
| Se puede usar en produccion? | Si | No, es solo para desarrollo/testing |
| Validacion de requests? | Manual en el codigo | Automatica contra el spec |

## Caso de uso real

El flujo de trabajo tipico en un equipo es:

```
1. Backend escribe el spec OpenAPI (swagger.yaml)
2. Frontend levanta Prism con ese spec → tiene una API para trabajar de inmediato
3. Backend desarrolla la API real (ejemplo_1, 2, 3 o 4)
4. Frontend cambia la URL de localhost:4010 a localhost:3000
5. Todo funciona porque ambos respetan el mismo contrato
```

**Esto es lo que significa "API-first":** el spec OpenAPI se define primero, y tanto el frontend como el backend trabajan a partir de el.
