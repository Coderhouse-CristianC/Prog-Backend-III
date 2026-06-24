# Login API — Ejemplo NestJS

Ejemplo **extremadamente simple** de una API de login con **NestJS**. Expone un
único endpoint `POST /auth/login` que recibe `username` y `password`, los
compara contra credenciales hardcodeadas (sin base de datos) y responde:

- Credenciales correctas → **HTTP 200** `{ "success": true }`
- Credenciales incorrectas → **HTTP 401** `{ "success": false }`


---

## Requisitos previos

- **Node.js** >= 20  → https://nodejs.org
- **pnpm** → `corepack enable` o `npm install -g pnpm`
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

### 0. Crear la carpeta del ejemplo

```bash
mkdir example_2
cd example_2
```

### 1. Crear el proyecto NestJS

```bash
npx @nestjs/cli new login-api --directory . --package-manager pnpm --skip-git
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

### 2. Generar el recurso `auth`

```bash
npx @nestjs/cli g resource auth --no-spec
```

- Cuando pregunte **"What transport layer do you want to use?"**, elegí **REST**.
- `--no-spec` → omite los archivos de tests para mantener el ejemplo mínimo.

Esto genera `src/auth/` con controller, service, module, DTOs y entity. Para un
login no necesitamos el CRUD completo, así que limpiamos lo que no aplica.

### 3. Limpiar los archivos de CRUD que no usamos

```bash
rm src/auth/dto/create-auth.dto.ts
rm src/auth/dto/update-auth.dto.ts
rm src/auth/entities/auth.entity.ts
rmdir src/auth/entities
```

### 4. Crear el DTO de login

`src/auth/dto/login.dto.ts`:

```ts
export class LoginDto {
  username: string;
  password: string;
}
```

### 5. Implementar la lógica de login

`src/auth/auth.service.ts`:

```ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  private readonly validUsername = 'admin';
  private readonly validPassword = '123456';

  login(loginDto: LoginDto) {
    const isValid =
      loginDto.username === this.validUsername &&
      loginDto.password === this.validPassword;

    if (!isValid) {
      throw new UnauthorizedException({ success: false });
    }

    return { success: true };
  }
}
```

### 6. Cablear el endpoint `POST /auth/login`

`src/auth/auth.controller.ts`:

```ts
import { Controller, Post, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() loginDto: LoginDto) {
    return this.authService.login(loginDto);
  }
}
```

> `@HttpCode(HttpStatus.OK)` hace que el éxito responda **200** en lugar del 201
> que Nest usa por defecto para los `@Post` (un login no crea un recurso).

El módulo `AuthModule` ya quedó registrado automáticamente en
`src/app.module.ts` al generar el recurso.

---

## Cómo ejecutarlo

```bash
pnpm install   # si no lo hiciste
pnpm start:dev
```

La API escucha en **http://localhost:3000**.

---

## Probar el endpoint

### Caso exitoso (credenciales válidas: `admin` / `123456`)

```bash
curl -i -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"123456"}'
```

Respuesta:

```
HTTP/1.1 200
...

{"success":true}
```

### Caso de fallo (credenciales incorrectas)

```bash
curl -i -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"wrong"}'
```

Respuesta:

```
HTTP/1.1 401
...

{"success":false}
```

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
│   ├── auth/               # recurso Auth (login)
│   │   ├── auth.controller.ts
│   │   ├── auth.module.ts
│   │   ├── auth.service.ts
│   │   └── dto/
│   │       └── login.dto.ts
│   ├── app.controller.ts   # controlador raíz de ejemplo
│   ├── app.module.ts       # módulo principal
│   ├── app.service.ts      # servicio raíz de ejemplo
│   └── main.ts             # punto de entrada (arranca Nest)
├── test/                   # tests e2e
├── nest-cli.json
├── tsconfig.json
└── package.json
```
