const express = require('express');
const mongoose = require('mongoose');

const app = express();
app.use(express.json());

//CONEXIÓN A MONGODB
mongoose.connect('mongodb://localhost:27017/practica20260819')
 .then(() => console.log('Conectado a MongoDB...'))
 .catch(err => console.error('Error al conectar a MongoDB:', err));

 // MODELO DE DATOS
 const Schema = mongoose.Schema;
 const ProductoSchema = new Schema({
    nombre: String,
    categoria: String,
    precio: Number,
    stock: Number,
    activo: { type: Boolean, default: true }
 });

 //Forzamos que el modelo 'Producto' apunte a la colección 'productos'
 const Producto = mongoose.model('Producto', ProductoSchema, 'productos');

 //ENDPOINT 1:
 //Filtro Combinado (Categoría + Precio Máximo)
 app.get('/productos/filtrar', async (req, res) => {
    try {
        const { categoria, precioMaximo } = req.query;

        let query = Producto.find({ activo: true});

        //Vamos encadenando filtros condicionalmente
        if (categoria) {
            query = query.where('categoria').equals(categoria)
        }

        if (precioMaximo) {
            //lte = Less Than or Equal (Menor o igual que)
            query = query.where('precio').lte(Number(precioMaximo));
        }

        // Ejecutamos la query al poner el 'await'
        const productos = await query;
        res.json(productos);
    } catch (error){
        res.status(500).json({error: error.message});
    }
 });

 //ENPOINT 2: Búsqueda
 //por texto + Ordenamiento + Selección de campos
 app.get('/productos/buscar', async (req, res) => {
    try {
        const { terminado, ordenarPor } = req.query;
        let query = Producto.find();

        // Búsqueda parcial usando Expresiones Regulares (i = case insentive)
        if (terminado) {
            const regex = new RegExp(terminado, 'i')
            query = query.where('nombre').regex(regex);
        }

        // Ordenamiento dinámico
        if (ordenarPor === 'precio_asc') {
            //De menor a mayor
            query = query.sort('precio');
        } else if (ordenarPor === 'precio_desc') {
            //De mayor a menor (el menos indica descendente)
            query = query.sort('-precio');
        }

        // Práctica de Proyección:
        // Solo traemos nombre y precio (ocultamos el resto)
        query = query.select('nombre precio')

        const productos = await query;
        res.json(productos) 
    } catch (error) {
        res.status(500).json({ error: error.message});
    }

 });
 //ENDPOINT AUXILIAR:
 //Para sembrar datos de prueba rápidamente
 app.post('/productos/semilla', async (req, res) => {
    try {
        await Producto.deleteMany({});

        const productosPrueba = [
            { nombre: 'iPhone 15', categoria: 'electronica', precio: 999, stock: 10},
            { nombre: 'Xiaomi Redmi', categoria: 'electronica', precio: 250, stock: 25},
            { nombre: 'Teclado Mecánico', categoria: 'electronica', precio: 80, stock: 50},
            { nombre: 'Silla Ergonómica ', categoria: 'muebles', precio: 150, stock: 5},
            { nombre: 'Escritorio de Madera', categoria: 'muebles', precio: 300, stock: 8}, 
        ];

        await Producto.insertMany(productosPrueba);
        res.json({ message: '¡Datos de prueba insertados con éxito! '});
    }catch (error) {
        res.status(500).json({ error: error.message });
    }
 });

 //Iniciar Servidor
 const PORT = 3000;
 app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
 });