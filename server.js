const express = require('express');
const path = require('path');
const { connectDB, getDB } = require('./js/db');
const multer = require('multer');
const fs = require('fs');

const app = express();
app.use(express.json());
app.use(express.static(__dirname));

// === MULTER: GUARDAR IMÁGENES ===
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'img/'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, 'producto_' + Date.now() + ext);
  }
});
const upload = multer({ storage });

(async () => {
  try {
    await connectDB();
    console.log("MongoDB conectado correctamente");

    // === RUTAS HTML ===
    app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'index.html')));
    app.get('/login', (req, res) => res.sendFile(path.join(__dirname, 'login.html')));
    app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'register.html')));
    app.get('/home-cliente', (req, res) => res.sendFile(path.join(__dirname, 'home-cliente.html')));
    app.get('/catalogo', (req, res) => res.sendFile(path.join(__dirname, 'catalogo.html')));
    app.get('/carrito', (req, res) => res.sendFile(path.join(__dirname, 'carrito.html')));
    app.get('/micuenta', (req, res) => res.sendFile(path.join(__dirname, 'micuenta.html')));
    app.get('/blog', (req, res) => res.sendFile(path.join(__dirname, 'blog.html')));
    app.get('/contacto', (req, res) => res.sendFile(path.join(__dirname, 'contacto.html')));
    app.get('/about', (req, res) => res.sendFile(path.join(__dirname, 'about.html')));
    app.get('/agregar-producto', (req, res) => res.sendFile(path.join(__dirname, 'agregar-producto.html')));

    // === API: Registro ===
    app.post('/api/register', async (req, res) => {
      const { email, password, nombre } = req.body;
      const db = getDB();
      const existing = await db.collection('usuarios').findOne({ email });
      if (existing) return res.json({ success: false, message: 'Usuario ya existe' });
      await db.collection('usuarios').insertOne({ email, password, nombre, rol: 'cliente' });
      res.json({ success: true });
    });

    // === API: Login ===
    app.post('/api/login', async (req, res) => {
      const { email, password } = req.body;
      const db = getDB();
      const user = await db.collection('usuarios').findOne({ email, password });
      if (user) {
        res.json({ success: true, nombre: user.nombre, email: user.email });
      } else {
        res.json({ success: false, message: 'Credenciales incorrectas' });
      }
    });

    // === API: Productos (GET) ===
    app.get('/api/productos', async (req, res) => {
      const db = getDB();
      const productos = await db.collection('productos').find().toArray();
      res.json(productos);
    });

    // === API: Productos (POST) - SUBIR ===
    app.post('/api/productos', upload.single('foto'), async (req, res) => {
      const { nombre, categoria, precio, descripcion, eco } = req.body;
      const img = '/img/' + req.file.filename;
      const db = getDB();
      await db.collection('productos').insertOne({
        nombre,
        categoria,
        precio: parseFloat(precio),
        descripcion,
        img,
        eco: eco === 'true'
      });
      res.json({ success: true });
    });

    // === INICIAR SERVIDOR ===
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`Servidor corriendo en http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error("Error al conectar a MongoDB:", err);
    process.exit(1);
  }
})();