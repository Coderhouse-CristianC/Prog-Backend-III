# Passport + JWT + Swagger — NestJS (TypeScript)

Es el **ejemplo 4** (autenticación JWT con Passport y Guards) al que le sumamos
**documentación interactiva con Swagger / OpenAPI**. La estructura de carpetas
es **idéntica** a la del ejemplo 4; lo único que cambia es:

1. Se instala `@nestjs/swagger` (paquete nativo de NestJS).
2. Se activa el **CLI plugin** de Swagger en `nest-cli.json`.
3. Se configura la documentación en `main.ts`.
4. Se agregan algunos decoradores (`@ApiTags`, `@ApiOperation`, `@ApiBearerAuth`).

- **Stack:** NestJS 11, TypeScript, Passport + JWT, `@nestjs/swagger` 11.
- **Gestor:** pnpm.

---

## Conceptos (para la clase)

### ¿Qué es Swagger / OpenAPI?

**OpenAPI** es un estándar para describir una API REST (endpoints, parámetros,
cuerpos, respuestas, esquemas de seguridad). **Swagger UI** es una interfaz web
que lee esa descripción y te permite **explorar y probar** la API desde el
navegador.

NestJS genera esa descripción automáticamente a partir de tu código y los
decoradores, con el paquete nativo **`@nestjs/swagger`**.

### El paquete `@nestjs/swagger`

Es el paquete **oficial/nativo** de NestJS para OpenAPI. A partir de la versión
11 **incluye `swagger-ui-dist`**, así que **ya no hace falta** instalar
`swagger-ui-express` por separado. Con `pnpm add @nestjs/swagger` alcanza.

### El CLI plugin (lo más moderno)

Activar el plugin `@nestjs/swagger` en `nest-cli.json` hace que NestJS
**infiera automáticamente** los esquemas OpenAPI a partir de los tipos de
TypeScript:

- Los campos de los DTOs (`LoginDto.username`, `LoginDto.password`) aparecen en
  la documentación **sin necesidad** de poner `@ApiProperty` en cada uno.
- Los tipos de retorno de los handlers se reflejan como esquemas de respuesta.

Así el código queda mucho más limpio (menos boilerplate) y es la forma
recomendada y más actual.

### `DocumentBuilder` y `SwaggerModule`

- **`DocumentBuilder`**: arma la configuración general del documento (título,
  descripción, versión, esquemas de seguridad).
- **`SwaggerModule.createDocument(app, config)`**: genera el objeto OpenAPI a
  partir de la app.
- **`SwaggerModule.setup('api', app, document)`**: sirve la **UI** en `/api` y el
  **JSON** del spec en `/api-json`.

```ts
const config = new DocumentBuilder()
  .setTitle('Passport JWT Auth API')
  .setDescription('...')
  .setVersion('1.0')
  .addBearerAuth()   // registra el esquema de seguridad Bearer (JWT)
  .build();

const document = SwaggerModule.createDocument(app, config);
SwaggerModule.setup('api', app, document);
```

### Autenticación en Swagger (`addBearerAuth` + `@ApiBearerAuth`)

- `.addBearerAuth()` registra el esquema de seguridad **Bearer/JWT** → aparece
  el botón **Authorize** 🔓 en la UI.
- `@ApiBearerAuth()` en una ruta marca que **requiere token** → aparece el
  candado 🔒 en ese endpoint. Así podés probar `/profile` directamente desde la
  UI pegándole el token obtenido en `/auth/login`.

### Decoradores usados

| Decorador        | Dónde                | Para qué                                     |
| ---------------- | -------------------- | -------------------------------------------- |
| `@ApiTags('x')`  | controller / método  | Agrupa endpoints bajo un nombre en la UI     |
| `@ApiOperation`  | método               | Título/descripción del endpoint              |
| `@ApiBearerAuth` | método               | Marca la ruta como protegida (requiere JWT)  |
| *(plugin)*       | DTOs                 | Infiere `@ApiProperty` de los tipos de TS    |

---

## Requisitos previos

- **Node.js** >= 22
- **pnpm**
- **Nest CLI** → `npm install -g @nestjs/cli` (o usá `npx @nestjs/cli ...`).

---

## Cómo se construyó este proyecto (paso a paso)

> Parte del ejemplo 4 ya hecho. Si arrancás desde cero, primero replicá el
> ejemplo 4 y luego seguí estos pasos.

### 1. Instalar Swagger

```bash
pnpm add @nestjs/swagger
```

> No hace falta `swagger-ui-express`; `@nestjs/swagger` ya lo incluye.

### 2. Activar el CLI plugin en `nest-cli.json`

```json
{
  "$schema": "https://json.schemastore.org/nest-cli",
  "collection": "@nestjs/schematics",
  "sourceRoot": "src",
  "compilerOptions": {
    "deleteOutDir": true,
    "plugins": [{ "name": "@nestjs/swagger" }]
  }
}
```

> El plugin se ejecuta al **compilar** (`pnpm build` / `pnpm start:dev`). Si lo
> activás con el server corriendo, reinicialo.

### 3. Configurar la documentación en `main.ts`

```ts
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  const config = new DocumentBuilder()
    .setTitle('Passport JWT Auth API')
    .setDescription('Autenticación JWT con Passport, Guards y Swagger')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api', app, document);

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

### 4. Decorar los controllers

`src/auth/auth.controller.ts`:

```ts
@ApiTags('auth')
@Controller('auth')
export class AuthController {
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Iniciar sesión y obtener un JWT' })
  login(@Body() dto: LoginDto): { access_token: string } {
    return this.authService.login(dto);
  }
}
```

`src/profile/profile.controller.ts`:

```ts
@ApiTags('profile')
@Controller('profile')
export class ProfileController {
  @Get()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Obtener el usuario autenticado' })
  getProfile(@Request() req) {
    return req.user;
  }
}
```

> El esquema del `LoginDto` lo genera **automáticamente el plugin** a partir de
> sus tipos (`username: string`, `password: string`): no hace falta
> `@ApiProperty`.

### 5. Aprobación de build scripts de pnpm (si aparece el aviso)

```bash
pnpm approve-builds --all
```

---

## Cómo ejecutarlo

```bash
pnpm install
pnpm start:dev
```

La API escucha en **http://localhost:3000**.

---

## Documentación Swagger

| Recurso            | URL                                    |
| ------------------ | -------------------------------------- |
| **UI interactiva** | http://localhost:3000/api              |
| **Spec OpenAPI**   | http://localhost:3000/api-json         |

### Probar el flujo JWT desde la UI

1. Abrí http://localhost:3000/api.
2. Andá a **POST /auth/login** → **Try it out** → escribí
   `{"username":"admin","password":"1234"}` → **Execute**.
3. Copiá el `access_token` de la respuesta.
4. Tocá el botón **Authorize** 🔓 (arriba a la derecha) → pegá el token (con o
   sin el prefijo `Bearer `) → **Authorize**.
5. Andá a **GET /profile** → **Try it out** → **Execute** → debería responder
   `200` con el usuario.

---

## Probar con `curl`

### Login

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"1234"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).access_token")
```

### Ruta protegida

```bash
curl http://localhost:3000/profile -H "Authorization: Bearer $TOKEN"
# {"userId":1,"username":"admin","role":"admin"}
```

### Obtener el spec OpenAPI

```bash
curl http://localhost:3000/api-json
```

---

## Estructura del proyecto

Idéntica al ejemplo 4 (Swagger **no agrega archivos**, solo decoradores y
configuración):

```
src/
  auth/
    auth.module.ts
    auth.controller.ts      # + @ApiTags, @ApiOperation
    auth.service.ts
    jwt.strategy.ts
    jwt-auth.guard.ts
    constants.ts
    dto/
      login.dto.ts          # esquema inferido por el plugin (sin @ApiProperty)
  profile/
    profile.controller.ts   # + @ApiTags, @ApiOperation, @ApiBearerAuth
  app.module.ts
  main.ts                   # + DocumentBuilder + SwaggerModule.setup('api')
nest-cli.json               # + plugin @nestjs/swagger
```

---

## Scripts

| Comando             | Descripción                              |
| ------------------- | ---------------------------------------- |
| `pnpm start:dev`    | Modo desarrollo con hot reload           |
| `pnpm build`        | Compila a `dist/`                        |
| `pnpm start`        | Corre la versión compilada               |
| `pnpm lint`         | ESLint                                   |
| `pnpm format`       | Prettier                                 |

---

## Notas

- Toda la lógica de autenticación es **idéntica** al ejemplo 4 (mismo Passport,
  JWT y Guards). Swagger **no cambia el comportamiento** de la API: solo agrega
  la documentación y la UI.
- El esquema `bearer` registrado con `addBearerAuth()` habilita el botón
  **Authorize** para probar los endpoints protegidos sin salir del navegador.
