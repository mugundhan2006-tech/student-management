# Bank Management App

Simple HTML/CSS/JS frontend with a Node.js + Express backend that stores accounts in a JSON file.

Run:

1. Install dependencies

```bash
npm install
```

2. Start server

```bash
npm start
```

3. Open http://localhost:3000

Notes:
- Accounts are persisted to `data/customers.json`.
- PINs are hashed using `bcryptjs` before storage.
