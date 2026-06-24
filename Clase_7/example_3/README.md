# JWT Manual Auth — Express (JavaScript)

Ejemplo didáctico que muestra **cómo implementar JWT a mano** en Express,
**antes** de usar Passport en NestJS. No usa Passport ni base de datos.

- **Stack:** Node 22, Express 5, JavaScript (CommonJS), `jsonwebtoken`.
- **Gestor:** pnpm.

Flujo:

1. `POST /login` con `admin` / `1234` → devuelve un **JWT** firmado.
2. El cliente envía ese JWT en el header `Authorization: Bearer <token>`.
3. `GET /profile` es una **ruta protegida**: un middleware verifica el JWT antes
   de dejar pasar la petición.

---

## Conceptos (lo que tenés que saber para la clase)

### ¿Qué es JWT?

**JWT (JSON Web Token)** es un estándar para enviar información entre partes de
forma compacta y autoverificable. Es un string con tres partes separadas por
puntos:

```
xxxxx.yyyyy.zzzzz
header.payload.signature
```

- **Header:** algoritmo y tipo de token (ej. `HS256` + `JWT`).
- **Payload:** los datos que viajan adentro (acá: `id`, `username`, `role`, más
  los claims `iat` —emitido— y `exp` —expira—).
- **Signature:** la firma que calcula el server con su **secreto**. Esto es lo
  que garantiza que el token no fue alterado.

> El payload está **codificado** (Base64), no encriptado: cualquiera puede
> leerlo, pero no puede modificarlo sin invalidar la firma. Por eso **nunca
> metas contraseñas en el payload**.

### ¿Qué hace `jwt.sign()`?

Crea (firma) un token:

```js
jwt.sign(payload, JWT_SECRET, { expiresIn: '1h' });
```

- `payload`: objeto con los datos del usuario (`{ id, username, role }`).
- `JWT_SECRET`: clave secreta del server (solo él la conoce).
- `expiresIn`: tiempo de vida del token.

Devuelve el string `header.payload.signature`.

### ¿Qué hace `jwt.verify()`?

Comprueba que un token sea **válido** (firma correcta y no expirado):

```js
const payload = jwt.verify(token, JWT_SECRET);
```

- Si está todo bien → devuelve el `payload` decodificado.
- Si el token es inválido, fue alterado o expiró → **lanza una excepción**
  (por eso se usa dentro de un `try/catch`).

### ¿Qué es un middleware?

En Express, un middleware es una función `(req, res, next)` que se ejecuta
**en el medio** del ciclo de una petición. Puede:

- leer/modificar `req` y `res`,
- cortar la petición (respondiendo y **sin** llamar `next()`),
- o dejarla continuar llamando a `next()`.

### ¿Cómo se protege una ruta en Express?

Pasando el middleware como **argumento intermedio** antes del handler:

```js
router.get('/profile', authMiddleware, (req, res) => {
  // acá llegamos solo si authMiddleware llamó a next()
  res.json({ user: req.user });
});
```

Si el token es inválido, el middleware responde `401` y **no** llama a `next()`,
así que el handler nunca se ejecuta.

---

## Requisitos previos

- **Node.js** >= 22 → https://nodejs.org
- **pnpm** → `corepack enable` o `npm install -g pnpm`

```bash
node --version   # v22.x
pnpm --version
```

---

## Cómo se construyó este proyecto (paso a paso)

```bash
mkdir example_3
cd example_3
pnpm init
pnpm add express jsonwebtoken
```

Luego se crean los archivos con la estructura indicada más abajo. No hace falta
TypeScript ni `nodemon`: Node 22 trae `--watch` nativo.

---

## Estructura del proyecto

```
.
├── src/
│   ├── app.js                      # arranca Express, parsea JSON, monta rutas
│   ├── config.js                   # JWT_SECRET y expiración (config central)
│   ├── middleware/
│   │   └── auth.middleware.js      # verifica el JWT y carga req.user
│   └── routes/
│       ├── auth.routes.js          # POST /login  (genera el JWT)
│       └── profile.routes.js       # GET /profile (ruta protegida)
├── package.json
└── README.md
```

---

## Cómo ejecutarlo

```bash
pnpm install        # si no lo hiciste
pnpm run dev        # node --watch src/app.js  (recarga en caliente nativa)
```

o, sin recarga:

```bash
pnpm start          # node src/app.js
```

El servidor escucha en **http://localhost:3000**.

---

## Ejemplos `curl` completos

### 1) Login correcto → obtener el JWT

```bash
curl -X POST http://localhost:3000/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"1234"}'
```

Respuesta (el token es largo):

```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJhZG1pbiIsInJvbGUiOiJhZG1pbiIsImlhdCI6MTczMDAwMDAwMCwiZXhwIjoxNzMwMDAzNjAwfQ.xxxxx"
}
```

### 2) Guardar el token en una variable (para los pasos siguientes)

```bash
TOKEN=$(curl -s -X POST http://localhost:3000/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"1234"}' | node -pe "JSON.parse(require('fs').readFileSync(0)).token")

echo $TOKEN
```

### 3) Acceder a la ruta protegida `GET /profile` CON token válido

```bash
curl http://localhost:3000/profile -H "Authorization: Bearer $TOKEN"
```

Respuesta (`200 OK`):

```json
{
  "message": "Acceso concedido a la ruta protegida",
  "user": {
    "id": 1,
    "username": "admin",
    "role": "admin",
    "iat": 1730000000,
    "exp": 1730003600
  }
}
```

### 4) Acceder SIN token (debe bloquear)

```bash
curl -i http://localhost:3000/profile
```

Respuesta (`401 Unauthorized`):

```json
{ "message": "Falta el header Authorization" }
```

### 5) Acceder con un token INVÁLIDO (debe bloquear)

```bash
curl -i http://localhost:3000/profile -H "Authorization: Bearer estoNoEsUnToken"
```

Respuesta (`401 Unauthorized`):

```json
{ "message": "Token inválido o expirado" }
```

### 6) Login con credenciales incorrectas

```bash
curl -i -X POST http://localhost:3000/login \
  -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"mal"}'
```

Respuesta (`401 Unauthorized`):

```json
{ "message": "Credenciales inválidas" }
```

---

## Scripts

| Comando         | Descripción                                    |
| --------------- | ---------------------------------------------- |
| `pnpm run dev`  | `node --watch src/app.js` (recarga en caliente) |
| `pnpm start`    | `node src/app.js`                              |

---

## Notas

- Las credenciales (`admin` / `1234`) y el `JWT_SECRET` están **hardcodeados**
  en `src/config.js` por simplicidad. En producción, el secreto debe venir de
  una variable de entorno y ser largo y aleatorio.
- Este ejemplo es el **punto previo a Passport**: una vez entendido cómo firma
  y verifica JWT a mano, Passport simplifica todo ese proceso en NestJS con
  estrategias (`JwtStrategy`).
