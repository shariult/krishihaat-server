# ExpressJS Starter Code

Express 5 + TypeScript + Mongoose, with an optional web side (EJS + Vite + Tailwind CSS + React).

## Installation

Node.js 22.12+ and pnpm are required. From the project folder, run:

```bash
bash setup.sh
```

It asks for the project name, API only or full app, extra packages, port, database, then installs everything and creates `.env`. On Windows, use Git Bash.

Choosing **API only** deletes `src/web` and `vite.config.ts`, so run it on a copy of the template.

`package.json` starts with no packages. `setup.sh` installs them based on your answers, so run it before anything else. After that, `pnpm install` works as usual.

On the first run, the script also replaces the `.git` folder with a new repository and an "initial commit".

## Launch

```bash
pnpm dev         # development: http://localhost:5000
pnpm typecheck   # tsx and Vite do not check types, this does
pnpm build       # compile to /dist
pnpm start       # run the production build
pnpm seed        # run the seed file
```

## Structure

```
src/
  index.ts          app setup and server
  controllers/ middlewares/ models/ routes/ seeds/ utils/
  web/              (optional)
    setupWeb.ts     EJS + Vite setup
    webRouter.ts    page routes
    views/          EJS files
    client/         browser code: Tailwind, React
public/             static files
```

API routes are under `/api` (`GET /api`, `POST /api/signup`, `POST /api/signin`).

Relative imports end in `.js`, even from `.ts` files: `import User from "./models/User.js";`

## Practice packages

Install only what you need:

```bash
pnpm add @prisma/adapter-mariadb@^7 @prisma/adapter-pg@^7 compression cookie-parser morgan swagger-ui-express @prisma/client@^7 alpinejs bcrypt better-auth connect-flash connect-mongo cors ejs ejs-mate express express-rate-limit express-session helmet joi jose method-override mongoose multer mysql2 nodemailer passport passport-local passport-local-mongoose sanitize-html && pnpm approve-builds
pnpm add -D supertest vitest @faker-js/faker dotenv prisma@^7 sass && pnpm approve-builds
```

Some need extra type packages, for example `pnpm add -D @types/multer`.

`express-mongo-sanitize` is left out because it fails on Express 5. The template uses Mongoose `sanitizeFilter` and Joi instead.

If you use `helmet` with the web side, its Content Security Policy blocks Vite's inline script in development.

## Importing Packages

```typescript
import express from "express";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { SignJWT, jwtVerify } from "jose";
import Joi from "joi";
import helmet from "helmet";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import compression from "compression";
import swaggerUi from "swagger-ui-express";
import session from "express-session";
import MongoStore from "connect-mongo";
import mysql from "mysql2/promise";
import { rateLimit } from "express-rate-limit";
import { betterAuth } from "better-auth";
import { faker } from "@faker-js/faker";
```
