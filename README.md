# KrishiHaat - Server

KrishiHaat server is the back-end API of a role-based farm-to-home harvest pre-order platform built with Next.js, Express, MongoDB, Better Auth, JWT, Stripe, and Google Gemini.

Verified farmer groups post an upcoming harvest with a fixed number of kilograms. Buyers pre-order, pay online, and the available kg goes down only after the payment is verified. Operators then dispatch and deliver the batch.

Admins manage crops, verify operators, view all batches and payments, and track revenue.

## Live API & Repositories

- **Live API:** [KrishiHaat API](https://krishihaat-server-shariul.vercel.app)
- **Server Repository:** [shariult/krishihaat-server](https://github.com/shariult/krishihaat-server)
- **Client Repository:** [shariult/krishihaat-client](https://github.com/shariult/krishihaat-client)

## Examiner Credentials

| Role     | Email               | Password     |
| -------- | ------------------- | ------------ |
| Admin    | admin@example.com   | Admin@123    |
| Operator | karim@example.com   | Operator@123 |
| User     | tahmina@example.com | Buyer@123    |

## Features

- JWT verification through the client's JWKS endpoint, with user, operator, and admin guards
- Fresh role and verification check from the database on every protected request
- Ownership checks on batches and orders
- Server-side search, filter, sort, and pagination
- No overselling: kg are taken with a single atomic update
- Order totals calculated on the server, never taken from the client
- Payment records created only after the client's server has verified the Stripe session, safe to run twice
- Refund pending flag when money is taken but no kg can be given
- Batches with paid orders cannot be deleted, and total kg cannot drop below the kg sold
- Crops used by a batch cannot be deleted, only made inactive
- Dashboard statistics using MongoDB aggregation
- Demo data seeding from the command line or the admin dashboard
- Five main MongoDB collections: `user`, `crops`, `batches`, `orders`, and `payments`
- Feature-based modules, each with its own routes, controller, and service
- Design decision: kg are taken with one conditional update instead of a transaction, so it also works on a standalone MongoDB

### AI feature: Harvest Assistant

`POST /api/chats/general` answers questions with Google Gemini. The server sends the model the open batches, matching FAQ entries and, when asked, the signed-in user's latest order or payment. The model never queries the database, and the API key stays on the server.

## Technologies Used

- **Runtime:** Node.js (ES Modules)
- **Language:** TypeScript
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT verification with `jose`, role-based access control
- **AI:** Google Gemini
- **Package Manager:** pnpm

## Project Dependencies

### Dependencies

- `express` – web framework for building the REST API
- `mongoose` – MongoDB object modeling and schema validation
- `cors` – enables cross-origin requests
- `jose` – JWT verification
- `@google/genai` – Google Gemini API
- `dotenv` – loads environment variables from the `.env` file
- `typescript`, `@types/node`, `@types/express`, `@types/cors` – TypeScript and type definitions

### Dev Dependencies

- `tsx` – runs TypeScript and restarts the server during development

## Running Locally

### Prerequisites

- [Node.js](https://nodejs.org/) (v22.13 or later)
- [pnpm](https://pnpm.io/)
- A [MongoDB](https://www.mongodb.com/) database (local or MongoDB Atlas)
- A [Google Gemini](https://aistudio.google.com/) API key
- The [KrishiHaat client](https://github.com/shariult/krishihaat-client) running locally or deployed

### 1. Clone the repository

```bash
git clone https://github.com/shariult/krishihaat-server.git
cd krishihaat-server
```

### 2. Install dependencies

```bash
pnpm install
```

### 3. Set up environment variables

Create a `.env` file in the project root:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
CLIENT_URL=http://localhost:3000
PAYMENT_SECRET=same_value_as_the_client
GEMINI_API_KEY=your_gemini_api_key
GEMINI_AI_MODEL=your_gemini_model_name
```

### 4. Start the development server

```bash
pnpm dev
```

The API runs at [http://localhost:5000](http://localhost:5000).

### Other scripts

```bash
pnpm build          # Compile to the dist folder
pnpm start          # Run the compiled server
pnpm typecheck      # Check types
pnpm seed           # Add demo data to an empty database (client must be running)
pnpm seed --reset   # Delete crops, batches, orders and payments, then add demo data
```

### Deployment notes

- Add your production client domain to the Better Auth trusted origins (`WEB_ORIGINS`) on the client.
- Set `CLIENT_URL` to the live client URL, without a trailing slash.
- Keep all credentials in environment variables and never commit the `.env` file.

## 📬 Let's Connect & Collaborate!

I am currently open to freelance projects, remote positions, and collaborative opportunities.

[<img src="https://img.shields.io/badge/Website-shariul.com-blue?style=for-the-badge&logo=google-chrome&logoColor=white" />](https://shariul.com) [<img src="https://img.shields.io/badge/LinkedIn-shariul-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" />](https://www.linkedin.com/in/shariul/) [<img src="https://img.shields.io/badge/Discord-%235865F2.svg?style=for-the-badge&logo=discord&logoColor=white" />](https://discord.gg/9q5GRgVS2)
