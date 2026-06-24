# Users API — Ejemplo NestJS

Ejemplo muy sencillo de una API con **NestJS** que expone un endpoint
`GET /users` y devuelve una lista de usuarios (con su edad) **hardcodeada en
memoria**, sin base de datos.

---

## Requisitos previos

- **Node.js** >= 20  → https://nodejs.org
- **pnpm** → se instala con `corepack enable` o `npm install -g pnpm`
- **Nest CLI** → `npm install -g @nestjs/cli`

> ⚠️ **Importante:** ejecutá los comandos de Nest con **`npx @nestjs/cli ...`**
> en lugar de `nest`. En algunos sistemas el nombre `nest` ya está ocupado por
> otro programa (por ejemplo, el simulador neuronal **NEST**), y al correr
> `nest new ...` daría un error del tipo `Could not open ... new.sli`.
> `npx` siempre usa la CLI correcta de NestJS sin depender del `PATH`.

Verificá la versión:

```bash
npx @nestjs/cli --version
```

---

## Cómo se construyó este proyecto (paso a paso)

Si querés reproducir este código desde cero, seguí estos comandos en una
carpeta vacía:

### 1. Crear el proyecto NestJS

```bash
npx @nestjs/cli new users-api --directory . --package-manager pnpm --skip-git
```

- `--directory .` → crea los archivos en la carpeta actual (sin subcarpeta).
- `--package-manager pnpm` → usa pnpm como gestor de paquetes.
- `--skip-git` → no inicializa un repositorio git.

> Si la CLI falla al instalar dependencias (bug `pnpm pnpm install`), ejecutá
> manualmente:
>
> ```bash
> pnpm install
> ```

### 2. Generar el recurso `users`

```bash
npx @nestjs/cli g resource users --no-spec
```

- Cuando pregunte **"What transport layer do you want to use?"**, elegí **REST**.
- `--no-spec` → omite los archivos de tests para mantener el ejemplo mínimo.

Esto genera:

```
src/users/
├── users.controller.ts      # controlador con las rutas HTTP
├── users.module.ts          # módulo que agrupa el recurso
├── users.service.ts         # lógica / datos
├── dto/
│   ├── create-user.dto.ts
│   └── update-user.dto.ts
└── entities/
    └── user.entity.ts       # definición del tipo User
```

Y registra automáticamente `UsersModule` en `src/app.module.ts`.

### 3. Definir el tipo `User`

En `src/users/entities/user.entity.ts`:

```ts
export class User {
  id: number;
  name: string;
  age: number;
}
```

### 4. Devolver la lista de usuarios

En `src/users/users.service.ts`, agregá una lista en memoria y hacé que
`findAll()` la retorne:

```ts
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  private readonly users: User[] = [
    { id: 1, name: 'Ana', age: 25 },
    { id: 2, name: 'Bruno', age: 30 },
    { id: 3, name: 'Carla', age: 28 },
    { id: 4, name: 'Diego', age: 35 },
    { id: 5, name: 'Eva', age: 22 },
  ];

  create(createUserDto: CreateUserDto) {
    return 'This action adds a new user';
  }

  findAll() {
    return this.users;
  }

  findOne(id: number) {
    return `This action returns a #${id} user`;
  }

  update(id: number, updateUserDto: UpdateUserDto) {
    return `This action updates a #${id} user`;
  }

  remove(id: number) {
    return `This action removes a #${id} user`;
  }
}
```

> El controlador ya viene cableado para llamar a `findAll()` desde `GET /users`,
> así que no hace falta tocar `users.controller.ts`. Los métodos
> `create` / `findOne` / `update` / `remove` quedan como *stubs* generados por
> la CLI (no se usan en este ejemplo).

---

## Cómo ejecutarlo

Instalá dependencias (si no lo hiciste):

```bash
pnpm install
```

Levantá el servidor en modo desarrollo (recarga en caliente):

```bash
pnpm start:dev
```

O en modo producción (compila y corre):

```bash
pnpm build
pnpm start
```

Por defecto la API escucha en **http://localhost:3000**.

---

## Probar el endpoint

Con `curl`:

```bash
curl http://localhost:3000/users
```

Respuesta esperada:

```json
[
  { "id": 1, "name": "Ana", "age": 25 },
  { "id": 2, "name": "Bruno", "age": 30 },
  { "id": 3, "name": "Carla", "age": 28 },
  { "id": 4, "name": "Diego", "age": 35 },
  { "id": 5, "name": "Eva", "age": 22 }
]
```

También desde el navegador en http://localhost:3000/users.

---

## Scripts disponibles

| Comando            | Descripción                                   |
| ------------------ | --------------------------------------------- |
| `pnpm build`       | Compila el proyecto a `dist/`                 |
| `pnpm start`       | Corre la versión compilada                    |
| `pnpm start:dev`   | Modo desarrollo con watch / hot reload        |
| `pnpm start:debug` | Modo desarrollo con debugger                  |
| `pnpm lint`        | Corre ESLint                                  |
| `pnpm format`      | Formatea el código con Prettier               |

---

## Estructura del proyecto

```
.
├── src/
│   ├── users/              # recurso Users (controller, service, dto, entity)
│   ├── app.controller.ts   # controlador raíz de ejemplo
│   ├── app.module.ts       # módulo principal
│   ├── app.service.ts      # servicio raíz de ejemplo
│   └── main.ts             # punto de entrada (arranca Nest)
├── test/                   # tests e2e
├── nest-cli.json
├── tsconfig.json
└── package.json
```
