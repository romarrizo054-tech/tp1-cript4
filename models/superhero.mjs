import mongoose from 'mongoose';

const superheroeSchema = new mongoose.Schema({
    // El campo '_id' es automático en MongoDB, no necesitas un 'id: Number'

    // --- Campos Requeridos y de Validación ---
    nombreSuperHeroe: {
        type: String,
        required: true,
        trim: true,
        minlength: 2
    },
    alias: { // ⚠️ Agregado: Es crucial para que el alias del formulario funcione
        type: String,
        required: true,
        trim: true,
        minlength: 2
    },
    nombreReal: {
        type: String,
        required: true,
        trim: true,
        minlength: 2
    },
    edad: {
        type: Number,
        required: true,
        min: 1 // La edad debe ser positiva
    },
    powerLevel: { // ⚠️ Agregado: Campo PowerLevel del formulario
        type: Number,
        min: 0,
        max: 100,
        default: 50
    },
    universe: { // ⚠️ Agregado: Campo Universe del formulario
        type: String,
        trim: true,
        default: 'Desconocido'
    },
    
    // --- Campos Opcionales/Arrays ---
    planetaOrigen: {
        type: String,
        default: "Desconocido",
        trim: true
    },
    debilidad: {
        type: String, // Se define como objeto para usar 'trim'
        trim: true
    },
    creador: {
        type: String,
        trim: true,
        default: 'Desconocido'
    },
    
    // Arrays
    poderes: { 
        type: [String], 
        default: [] // No es obligatorio que tenga poderes al crearlo
    },
    aliados: { 
        type: [String],
        default: []
    },
    enemigos: { 
        type: [String],
        default: []
    }
}, {
    // Mongoose gestiona automáticamente 'createdAt' y 'updatedAt'
    timestamps: true 
});

// Define el modelo y lo exporta.
// ⚠️ Nota: 'Superhero' es el nombre del modelo. La colección será 'Grupo-19' (Tercer parámetro).
const Superhero = mongoose.model('Superhero', superheroeSchema, 'Grupo-19');
export default Superhero;