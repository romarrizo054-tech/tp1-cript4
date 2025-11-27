import express from 'express';
import path from 'path';
import expressLayouts from 'express-ejs-layouts';
import Superhero from './models/superhero.mjs';

const app = express();

// configurar EJS como motor de plantillas
app.set('view engine', 'ejs');
app.set('views', path.resolve('./views'));

// configurar express-ejs-layouts
app.use(expressLayouts);
app.set('layout', 'layout'); // archivo base de layout (views/layout.ejs)

// servir archivos estaticos (raíz -> ./public)
app.use(express.static(path.resolve('./public')));

// parsear forms
app.use(express.urlencoded({ extended: false }));

// We now use the Superhero mongoose model for persistence

const commonNavbar = [
    { text: 'Inicio', href: '/' , icon: 'icons/home.svg' },
    { text: 'Listado', href: '/superheroes', icon: 'icons/list.svg' },
    { text: 'Agregar', href: '/superheroes/new', icon: 'icons/add.svg' },
    { text: 'Acerca de', href: '/about', icon: 'icons/info.svg' },
    { text: 'Contacto', href: '/contact', icon: 'icons/contact.svg' }
];

// ⚙️ Función auxiliar para convertir cadenas separadas por coma en arrays
const parseArray = (str) => {
    if (!str) return [];
    return str.split(',').map(s => s.trim()).filter(s => s.length > 0);
};

// rutas
app.get('/', (req, res) => {
    res.render('index', { title: 'Página Principal', navbarLinks: commonNavbar });
});

app.get('/about', (req, res) => res.render('about', { title: 'Acerca de', navbarLinks: commonNavbar }));
app.get('/contact', (req, res) => res.render('contact', { title: 'Contacto', navbarLinks: commonNavbar }));

// listado
app.get('/superheroes', async (req, res, next) => {
    try {
        // NOTA: Se asume que en el modelo se renombró 'name' a 'nombreSuperHeroe'
        const heroes = await Superhero.find().sort({ nombreSuperHeroe: 1 }).lean(); 
        res.render('superheroes/index', { title: 'Listado de Superhéroes', heroes, navbarLinks: commonNavbar });
    } catch (err) { next(err); }
});

// formulario nuevo
app.get('/superheroes/new', (req, res) => {
    res.render('superheroes/new', { title: 'Agregar Superhéroe', errors: null, form: {}, navbarLinks: commonNavbar });
});

// --- RUTA DE CREACIÓN CORREGIDA ---
app.post('/superheroes', async (req, res, next) => {
    try {
        // 1. Desestructuración de todos los campos del formulario
        const { 
            nombreSuperHeroe, alias, universe, powerLevel, // Campos básicos originales
            nombreReal, edad, planetaOrigen, debilidad, creador, // Nuevos campos de texto/número
            poderes, aliados, enemigos // Campos de Array (cadena separada por comas)
        } = req.body;

        const errors = [];

        // 2. Validación de campos
        if (!nombreSuperHeroe || nombreSuperHeroe.trim().length < 2) errors.push('El Nombre del Superhéroe es obligatorio y debe tener al menos 2 caracteres.');
        if (!alias || alias.trim().length < 2) errors.push('El alias es obligatorio y debe tener al menos 2 caracteres.');
        if (!nombreReal || nombreReal.trim().length < 2) errors.push('El Nombre Real es obligatorio y debe tener al menos 2 caracteres.');

        const pl = Number(powerLevel);
        if (Number.isNaN(pl) || pl < 0 || pl > 100) errors.push('PowerLevel debe ser un número entre 0 y 100.');
        
        const heroEdad = Number(edad);
        if (Number.isNaN(heroEdad) || heroEdad < 1) errors.push('La Edad debe ser un número positivo.');


        if (errors.length) {
            // Si hay errores, se devuelve el formulario con los datos enviados (req.body)
            return res.status(400).render('superheroes/new', { title: 'Agregar Superhéroe', errors, form: req.body, navbarLinks: commonNavbar });
        }

        // 3. Procesamiento de Arrays (cadenas separadas por comas)
        const poderesArray = parseArray(poderes);
        const aliadosArray = parseArray(aliados);
        const enemigosArray = parseArray(enemigos);
        
        // 4. Creación del documento Mongoose con la nueva estructura
        const doc = new Superhero({ 
            // Campos de la nueva estructura
            nombreSuperHeroe: nombreSuperHeroe.trim(),
            nombreReal: nombreReal.trim(),
            edad: heroEdad,
            planetaOrigen: planetaOrigen?.trim() || 'Desconocido',
            debilidad: debilidad?.trim(),
            creador: creador?.trim(),

            // Campos de Array
            poderes: poderesArray,
            aliados: aliadosArray,
            enemigos: enemigosArray,

            // Campos originales
            alias: alias.trim(), 
            universe: universe?.trim() || 'Desconocido', 
            powerLevel: pl
        });
        
        await doc.save();

        // después de crear, redirigimos al listado
        res.redirect('/superheroes');
    } catch (err) { next(err); }
});
// --- FIN RUTA DE CREACIÓN CORREGIDA ---

// detalle
// detalle
app.get('/superheroes/:id', async (req, res, next) => {
    try {
        const id = req.params.id;
        const hero = await Superhero.findById(id).lean();
        if (!hero) return res.status(404).render('404', { title: 'No encontrado', navbarLinks: commonNavbar });
        
        // CORRECCIÓN AQUÍ: Usar hero.nombreSuperHeroe
        res.render('superheroes/show', { 
            title: hero.nombreSuperHeroe, // <--- Antes decía hero.name
            hero, 
            navbarLinks: commonNavbar 
        });
    } catch (err) { next(err); }
});
// Ruta para eliminar un superhéroe
app.post('/superheroes/:id/delete', async (req, res, next) => {
    try {
        const id = req.params.id;
        // Busca y elimina el documento por ID
        await Superhero.findByIdAndDelete(id);
        
        // Redirige al listado principal
        res.redirect('/superheroes');
    } catch (err) {
        next(err);
    }
});

// --- RUTAS PARA EDITAR ---

// 1. Mostrar el formulario de edición
app.get('/superheroes/:id/edit', async (req, res, next) => {
    try {
        const hero = await Superhero.findById(req.params.id);
        if (!hero) return res.redirect('/superheroes');
        
        res.render('superheroes/edit', { 
            title: 'Editar Superhéroe', 
            hero, 
            errors: null,
            navbarLinks: commonNavbar 
        });
    } catch (err) { next(err); }
});

// 2. Procesar la actualización
app.post('/superheroes/:id/update', async (req, res, next) => {
    try {
        const { 
            nombreSuperHeroe, alias, universe, powerLevel, 
            nombreReal, edad, planetaOrigen, debilidad, creador, 
            poderes, aliados, enemigos 
        } = req.body;

        const id = req.params.id;
        
        // Conversión de arrays (usando tu función auxiliar existente)
        const poderesArray = parseArray(poderes);
        const aliadosArray = parseArray(aliados);
        const enemigosArray = parseArray(enemigos);

        // Objeto con los datos actualizados
        const updateData = {
            nombreSuperHeroe: nombreSuperHeroe.trim(),
            alias: alias.trim(),
            nombreReal: nombreReal.trim(),
            edad: Number(edad),
            planetaOrigen: planetaOrigen?.trim(),
            universe: universe?.trim(),
            powerLevel: Number(powerLevel),
            debilidad: debilidad?.trim(),
            creador: creador?.trim(),
            poderes: poderesArray,
            aliados: aliadosArray,
            enemigos: enemigosArray
        };

        // Actualizar en MongoDB
        await Superhero.findByIdAndUpdate(id, updateData, { new: true });

        // Redirigir al listado
        res.redirect('/superheroes');

    } catch (err) { next(err); }
});

export default app;