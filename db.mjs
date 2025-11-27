
import mongoose from 'mongoose';

export async function connectDB() {
    try{
        await mongoose.connect('mongodb+srv://Grupo-19:grupo19@cursadanodejs.ls9ii.mongodb.net/Node-js')
        console.log('Conexion exitosa a MongoDB.');
    } catch (error) {
        console.error('Error al conectar a MongoDB', error);
        process.exit(1);
    }

}

/*
import mongoose from 'mongoose';
import dotenv from 'dotenv';

// load .env (if present)
dotenv.config();

export async function connectDB(uri) {
  // prefer explicit function param, then MONGO_URI env, then fallback to local default
  const DEFAULT = 'mongodb+srv://Grupo-19:grupo19@cursadanodejs.ls9ii.mongodb.net/Node-js';
  const u = uri || process.env.MONGO_URI || DEFAULT;
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  await mongoose.connect(u, { dbName: 'mongodb+srv://Grupo-19:grupo19@cursadanodejs.ls9ii.mongodb.net/Node-js' });
  return mongoose.connection;
}

export default mongoose;
*/