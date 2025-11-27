import app from './app.mjs';
import { connectDB } from './db.mjs';

const PORT = process.env.PORT || 3000;


import path from 'path';
import express from 'express';

// Configuración de vistas y archivos estáticos
app.set('view engine', 'ejs');
app.set('views', path.join(process.cwd(), 'views'));
app.use(express.static(path.join(process.cwd(), 'public')));

// Middleware para parsear JSON y formularios
app.use(express.json());
app.use(express.urlencoded({ extended: true }));



//conexion a MongoDB

connectDB();

// Ruta raíz - redirecciona al dashboard
app.get('/', (req, res) => {
    res.redirect('/api/menu');
});

// listado
app.get('/superheroes', async (req, res, next) => {
    try {
        // CAMBIO AQUÍ: Ordenar por 'nombreSuperHeroe' en lugar de 'name'
        const heroes = await Superhero.find().sort({ nombreSuperHeroe: 1 }).lean();
        res.render('superheroes/index', { title: 'Listado de Superhéroes', heroes, navbarLinks: commonNavbar });
    } catch (err) { next(err); }
});

// Y también en la ruta de detalle si quieres el título correcto
app.get('/superheroes/:id', async (req, res, next) => {
    try {
        const id = req.params.id;
        const hero = await Superhero.findById(id).lean();
        if (!hero) return res.status(404).render('404', { title: 'No encontrado', navbarLinks: commonNavbar });
        // CAMBIO AQUÍ: Usar 'nombreSuperHeroe' como título
        res.render('superheroes/show', { title: hero.nombreSuperHeroe, hero, navbarLinks: commonNavbar }); 
    } catch (err) { next(err); }
});



// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).json({ mensaje: 'Ruta no encontrada' });
});

// Middleware de errores simple
app.use((err, req, res, next) => {
    console.error(err);
    res.status(err.status || 500).json({ mensaje: 'Error interno del servidor', error: err.message });
});// Iniciar el servidor
app.listen(PORT, () => {
	console.log(`Servidor corriendo en http://localhost:${PORT}`);
});


/*
// Ensure DB connection before starting server.
(async () => {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`Servidor escuchando en http://localhost:${PORT}`));
  } catch (err) {
    console.error('Failed to connect to DB or start server', err);
    process.exit(1);
  }
})();
*/