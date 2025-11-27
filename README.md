# EJS Layout Example — SuperManager

Simple demo project that uses Express + EJS + express-ejs-layouts to manage a tiny in-memory list of superheroes.

Features added/updated:
- Navbar with links: Inicio, Listado, Agregar, Acerca de, Contacto
- Footer with copyright + contact
- Layout file (`views/layout.ejs`) containing navbar + footer
- Views for home (landing), about, contact, 404, and full CRUD-ish views for `superheroes` (list, new, show)
- Validation on create: name and alias required, powerLevel must be a number between 0 and 100
- Tests using Node's built-in `node --test` runner + supertest to exercise routes and validation

## Run

1. Install dependencies

```powershell
cd "c:\\Users\\romar\\OneDrive\\Desktop\\DIPLOMATURA\\MODULO3\\tp1-script4\\ejs-layout-example"
npm install
```

2. Start the server

```powershell
npm start
# visit http://localhost:3000
```

3. Run tests

```powershell
npm test
```

### Use a persistent MongoDB (Mongoose)

This project uses Mongoose for persistence. It reads a `MONGO_URI` value from environment variables or from a `.env` file (if present). The default (fallback) URI used when nothing is defined is:

```
mongodb+srv://Grupo-19:grupo19@cursadanodejs.ls9ii.mongodb.net/Node-js
```

1) Use a `.env` file (recommended for local dev)

 - Copy `.env.example` to `.env` and edit `MONGO_URI` if you want to connect to Atlas or a remote DB.

	```powershell
	cp .env.example .env
	# edit .env (set MONGO_URI) or leave blank to use local mongod
	npm start
	```

2) Or set an env var directly before starting

```powershell
$env:MONGO_URI = 'mongodb+srv://<user>:<password>@cluster.example.mongodb.net/supermanager'
npm start
```

The test suite uses an in-memory MongoDB instance, so you don't need a running MongoDB to execute tests in CI / locally.

Seeding behaviour
- On server start (when using `npm start`) the app will check the `superheroes` collection and insert two demo heroes (Superman and Iron Man) if the collection is empty. This helps preview the UI on first run.
