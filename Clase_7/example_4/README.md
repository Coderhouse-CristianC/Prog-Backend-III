# Passport + JWT Auth — NestJS (TypeScript)

Ejemplo didáctico que muestra **autenticación JWT con Passport y Guards** en
NestJS. Es el paso natural después del ejemplo de "JWT manual en Express":
acá Passport y los Guards se encargan de todo el trabajo que antes hacíamos a
mano.

- **Stack:** NestJS 11, TypeScript, Passport (`@nestjs/passport`, `passport`,
  `passport-jwt`) y `@nestjs/jwt`.
- **Gestor:** pnpm.
- **Sin base de datos** (usuario mockeado).

Flujo:

1. `POST /auth/login` con `admin` / `1234` → Passport/Nest firma y devuelve un
   **JWT**.
2. El cliente envía ese JWT en `Authorization: Bearer <token>`.
3. `GET /profile` está protegida por `@UseGuards(JwtAuthGuard)`: el Guard usa
   `JwtStrategy` para validar el token y, si todo bien, deja el usuario en
   `req.user`.

---

## Conceptos (para la clase)

### ¿Qué es Passport?

**Passport** es el middleware de autenticación más popular de Node.js. No está
atado a un mecanismo concreto: funciona con **estrategias** (login por usuario,
JWT, Google, etc.). Nest lo integra con `@nestjs/passport`, que adapta Passport
al sistema de inyección de dependencias y a los **Guards**.

### ¿Qué es una Strategy?

Una **Strategy** (estrategia) es un "plugin" de Passport que implementa **un
mecanismo** de autenticación. Ejemplos:

- `passport-local` → valida usuario y contraseña.
- `passport-jwt` → valida un JWT.
- `passport-google-oauth20` → login con Google.

Cada estrategia se registra con un **nombre** (el de JWT es `'jwt'`) y expone un
método `validate()` que Passport ejecuta en el momento adecuado.

### ¿Qué es JwtStrategy?

Es la estrategia que sabe **extraer y verificar un JWT**. Al extender
`PassportStrategy(Strategy, 'jwt')` le decimos a Passport:

- de dónde sacar el token (`ExtractJwt.fromAuthHeaderAsBearerToken()` → del
  header `Authorization: Bearer <token>`),
- con qué secreto verificar la firma (`secretOrKey`),
- y qué hacer una vez verificado (el método `validate()`, cuyo retorno se
  asigna a `req.user`).

```ts
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: jwtConstants.secret,
    });
  }

  async validate(payload: any) {
    // esto queda en req.user
    return { userId: payload.sub, username: payload.username, role: payload.role };
  }
}
```

### ¿Qué es un Guard?

Un **Guard** en Nest es una clase con un método `canActivate()` que decide si una
petición **puede continuar** a la ruta. Devuelve `true` (pasa) o `false`/lanza
excepción (se bloquea, típicamente con `401` o `403`).

La magia de `@nestjs/passport`: al extender `AuthGuard('jwt')`, Nest genera
automáticamente un Guard que ejecuta la estrategia `'jwt'`. No hace falta
escribir `canActivate()` a mano:

```ts
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
```

### Diferencia entre middleware y guard

|                     | **Middleware**                          | **Guard**                                                |
| ------------------- | --------------------------------------- | -------------------------------------------------------- |
| Cuándo corre        | Antes que los guards y los interceptors | Después del middleware, antes del handler de la ruta     |
| Decisión binaria    | No está pensado para "sí/no"            | **Sí**: decide con `true`/`false` si la petición pasa    |
| Contexto            | Recibe `req, res, next`                 | Recibe `ExecutionContext` (sabe qué controller/ruta es)  |
| Rol típico          | Transformar la petición (logs, CORS…)   | **Autorización / autenticación** (¿podés entrar acá?)    |

> Regla práctica: si la pregunta es *"¿este usuario tiene permiso para acceder
> a esta ruta?"*, usá un **Guard**.

### Flujo completo de autenticación

```
Cliente                        Servidor (Nest)
  │
  │  1) POST /auth/login { username, password }
  │──────────────────────────────────────────────►
  │                                  AuthController → AuthService.login()
  │                                      • valida credenciales (admin/1234)
  │                                      • jwtService.sign({ sub, username, role })
  │  ◄────────────────────────────────────────────  { access_token: "..." }
  │
  │  2) GET /profile   Authorization: Bearer <token>
  │──────────────────────────────────────────────►
  │                                  @UseGuards(JwtAuthGuard)
  │                                      │
  │                                      ▼  Passport ejecuta JwtStrategy
  │                                        • extrae el token del header
  │                                        • jwt.verify(token, secret)
  │                                        • validate(payload) → req.user
  │                                      │
  │                                      ▼  ProfileController.getProfile()
  │                                           return req.user
  │  ◄────────────────────────────────────────────  { userId, username, role }
```

---

## Requisitos previos

- **Node.js** >= 22 → https://nodejs.org
- **pnpm** → `corepack enable` o `npm install -g pnpm`
- **Nest CLI** → `npm install -g @nestjs/cli`

> ⚠️ Usá **`npx @nestjs/cli ...`** en vez de `nest` para evitar el conflicto de
> nombre con el simulador **NEST** en algunos sistemas. `npx` usa siempre la CLI
> correcta de NestJS.

---

## Cómo se construyó este proyecto (paso a paso)

### 1. Crear el proyecto

```bash
npx @nestjs/cli new passport-jwt-auth --directory . --package-manager pnpm --skip-git
```

> Si la CLI falla al instalar (bug `pnpm pnpm install`), ejecutá `pnpm install`.

### 2. Instalar Passport + JWT

```bash
pnpm add @nestjs/passport passport passport-jwt @nestjs/jwt
pnpm add -D @types/passport-jwt
```

### 3. Aprobación de build scripts de pnpm (una sola vez)

pnpm bloquea por defecto los *postinstall* de dependencias (acá `unrs-resolver`,
que usa ESLint). Aprobá todos los pendientes con:

```bash
pnpm approve-builds --all
```

Esto genera/actualiza `pnpm-workspace.yaml`. Sin este paso, `pnpm install`
queda con estado de error y `pnpm start:dev` puede fallar.

### 4. Crear los archivos

Estructura final:

```
src/
  auth/
    auth.module.ts        # registra PassportModule, JwtModule, AuthService, JwtStrategy
    auth.controller.ts    # POST /auth/login
    auth.service.ts       # valida credenciales y firma el JWT
    jwt.strategy.ts       # JwtStrategy: extrae y verifica el token, carga req.user
    jwt-auth.guard.ts     # JwtAuthGuard = AuthGuard('jwt')
    constants.ts          # jwtConstants.secret (config central)
    dto/
      login.dto.ts        # { username, password }
  profile/
    profile.controller.ts # GET /profile protegido con @UseGuards(JwtAuthGuard)
  app.module.ts           # importa AuthModule y registra ProfileController
  main.ts                 # arranca Nest
```

---

## Cómo ejecutarlo

```bash
pnpm install
pnpm start:dev
```

La API escucha en **http://localhost:3000**.

---

## Probar todo con `curl`

### 1) Login correcto → obtener el JWT

```bash
curl -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"1234"}'
```

Respuesta:

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### 2) Guardar el token en una variable

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"1234"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).access_token")
```

### 3) Ruta protegida `GET /profile` CON token válido

```bash
curl http://localhost:3000/profile -H "Authorization: Bearer $TOKEN"
```

Respuesta (`200 OK`):

```json
{ "userId": 1, "username": "admin", "role": "admin" }
```

### 4) Ruta protegida SIN token (debe bloquear)

```bash
curl -i http://localhost:3000/profile
```

Respuesta (`401 Unauthorized`):

```json
{ "message": "Unauthorized", "statusCode": 401 }
```

### 5) Ruta protegida con token INVÁLIDO (debe bloquear)

```bash
curl -i http://localhost:3000/profile -H "Authorization: Bearer noEsUnToken"
```

Respuesta (`401 Unauthorized`):

```json
{ "message": "Unauthorized", "statusCode": 401 }
```

### 6) Login con credenciales incorrectas

```bash
curl -i -X POST http://localhost:3000/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"mal"}'
```

Respuesta (`401 Unauthorized`):

```json
{ "message": "Credenciales inválidas", "error": "Unauthorized", "statusCode": 401 }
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

- Las credenciales (`admin` / `1234`) y el `jwtConstants.secret` están
  **hardcodeados** por simplicidad. En producción, el secreto debe venir de una
  variable de entorno y ser largo y aleatorio.
- El token expira en **1 hora** (`signOptions: { expiresIn: '1h' }`). Tras ese
  tiempo, `JwtStrategy` lo rechaza con 401.
- Compará este ejemplo con **example_3** (JWT manual en Express): acá Passport +
  Guards reemplazan al middleware escrito a mano, y `req.user` lo carga la
  estrategia automáticamente.
