# Clase de Swagger - Coderhouse

Este repositorio contiene 4 ejemplos progresivos que muestran diferentes formas de documentar una API REST con Swagger/OpenAPI. Todos los ejemplos exponen la misma API de **tasks** con 4 endpoints.

## La API

Todos los ejemplos implementan la misma API:

| Metodo | Endpoint | Descripcion |
|--------|----------|-------------|
| GET | `/tasks` | Obtener todas las tareas |
| GET | `/tasks/:id` | Obtener una tarea por ID |
| POST | `/tasks` | Crear una nueva tarea |
| DELETE | `/tasks/:id` | Eliminar una tarea por ID |

**Modelo de datos:**

```json
{
  "id": 1,
  "title": "Comprar leche",
  "completed": false
}
```

## Los 4 ejemplos

Los ejemplos estan pensados para leerse en orden. Cada uno agrega un nivel de automatizacion sobre el anterior:

| # | Ejemplo | Enfoque | Sintaxis de la documentacion |
|---|---------|---------|------------------------------|
| 1 | [ejemplo_1](./ejemplo_1/) | YAML manual escrito a mano | OpenAPI 3.0 YAML en archivo separado |
| 2 | [ejemplo_2](./ejemplo_2/) | JSDoc con sintaxis OpenAPI | Mismo YAML dentro de comentarios `@openapi` |
| 3 | [ejemplo_3](./ejemplo_3/) | JSDoc nativo | `@typedef`, `@property`, `@return` |
| 4 | [ejemplo_4](./ejemplo_4/) | TypeScript + Zod (automatizacion total) | `z.object().openapi()` |

## Progresion pedagogica

```
ejemplo_1          ejemplo_2           ejemplo_3            ejemplo_4
YAML manual   -->  JSDoc con YAML  --> JSDoc nativo     --> Zod + TypeScript
                                                                  
(escribis todo   (misma sintaxis,    (sintaxis JSDoc      (una sola definicion
 a mano)          pero en comentarios) de toda la vida)     sirve para todo)
```

- **ejemplo_1**: Entendes la estructura de OpenAPI desde cero. Escribis el YAML a mano y lo servis con `swagger-ui-express`.
- **ejemplo_2**: La documentacion se mueve del archivo YAML a comentarios JSDoc arriba de cada endpoint. La sintaxis es identica al YAML.
- **ejemplo_3**: Los comentarios JSDoc usan la sintaxis clasica (`@typedef`, `@property`, `@return`). La libreria traduce eso a OpenAPI internamente.
- **ejemplo_4**: Los esquemas Zod son la unica fuente de verdad. Sirven para tipado en desarrollo, validacion en runtime y generacion de documentacion. No hay YAML ni JSDoc.

## Requisitos

- **Node.js** v18 o superior
- **pnpm** como package manager

## Como levantar cualquier ejemplo

```bash
cd ejemplo_N
pnpm install
pnpm start
```

Luego abri en el navegador:
- API: `http://localhost:3000/tasks`
- Swagger UI: `http://localhost:3000/api-docs`
