const express = require("express");
const path = require("path");
const fs = require("fs");
const multer = require("multer"); // <-- Nuevo

const app = express();
const PORT = 5000;

const rutasIdFile = path.join(__dirname, "rutas_id.json");

function getNextRutaId() {
  let data = { lastId: 0 };

  if (fs.existsSync(rutasIdFile)) {
    data = JSON.parse(fs.readFileSync(rutasIdFile, "utf8"));
  }

  const nextId = data.lastId + 1;

  fs.writeFileSync(rutasIdFile, JSON.stringify({ lastId: nextId }, null, 2));

  return nextId;
}

// Middleware para leer JSON del body
app.use(express.json());

// Servir archivos estáticos (CSS, JS, imágenes)
app.use("/assets", express.static(path.join(__dirname, "../frontend/assets")));
app.use("/scripts", express.static(path.join(__dirname, "../frontend/scripts")));

// Servir uploads (¡importante!)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Servir HTML desde la carpeta templates en frontend
app.use(express.static(path.join(__dirname, "../frontend/templates")));

// Configuración de Multer para rutas
const storageRutas = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads', 'rutas');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `ruta_${uniqueSuffix}${ext}`);
  }
});

const uploadRutas = multer({ 
  storage: storageRutas,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes'), false);
    }
  }
});

// Configuración de Multer para banner
const storageBanner = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'uploads', 'banner');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, `banner_${uniqueSuffix}${ext}`);
  }
});

const uploadBanner = multer({
  storage: storageBanner,
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes'), false);
    }
  }
});

// ==============================
// POSTS (NUEVO)
// ==============================
const uploadPosts = multer({
  storage: multer.diskStorage({
    destination: (req, file, cb) => {
      const uploadDir = path.join(__dirname, 'uploads', 'posts');
      if (!fs.existsSync(uploadDir)) {
        fs.mkdirSync(uploadDir, { recursive: true });
      }
      cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
      const ext = path.extname(file.originalname);
      const uniqueSuffix = Date.now();
      cb(null, `post_${uniqueSuffix}${ext}`);
    }
  }),
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten imágenes'), false);
    }
  }
});

// Archivo donde se guardan las reservas
const reservasFile = path.join(__dirname, "data.json");

// Archivo donde se guardan las rutas turísticas
const rutasFile = path.join(__dirname, "rutas.json");

//carpeta donde se guardan los banners
const bannerFile = path.join(__dirname, "banner.json");

// archivo posts
const postsFile = path.join(__dirname, "posts.json");

// Endpoint raíz -> index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/templates/index.html"));
});

// Endpoint para crear reserva
app.post("/api/reservas", (req, res) => {
  const reserva = req.body;
  let reservas = [];
  let rutas = [];

  if (fs.existsSync(reservasFile)) {
    reservas = JSON.parse(fs.readFileSync(reservasFile, "utf8"));
  }

  if (fs.existsSync(rutasFile)) {
    rutas = JSON.parse(fs.readFileSync(rutasFile, "utf8"));
  }

  const rutaId = parseInt(reserva.ruta, 10);
  const ruta = rutas.find(r => r.id === rutaId);

  if (!ruta) {
    return res.status(400).json({ error: "Ruta no encontrada" });
  }

  reserva.ruta = ruta.id;
  reservas.push(reserva);
  fs.writeFileSync(reservasFile, JSON.stringify(reservas, null, 2));

  res.json({ mensaje: "Reserva guardada", reserva });
});

// Endpoint para crear ruta turística (¡actualizado!)
app.post("/api/rutas", (req, res) => {
  if (req.is('multipart/form-data')) {
    return uploadRutas.array('imagenes')(req, res, (err) => {
      if (err) {
        return res.status(400).json({ error: err.message || 'Error al subir imágenes' });
      }

      const {
        nombre,
        descripcion,
        duracion,
        nivel,
        puntoInicio,
        precio,
        fechas
      } = req.body;

      const fechasArray = Array.isArray(fechas) ? fechas : (fechas ? [fechas] : []);
      const imagenesNombres = req.files ? req.files.map(file => path.basename(file.path)) : [];

      let rutas = [];
      if (fs.existsSync(rutasFile)) {
        rutas = JSON.parse(fs.readFileSync(rutasFile, "utf8"));
      }

      const nuevoId = getNextRutaId();

      const nuevaRuta = {
        id: nuevoId,
        nombre,
        descripcion,
        duracion,
        nivel,
        puntoInicio,
        precio,
        FechaIn: fechasArray,
        imagenes: imagenesNombres,
        inscritos: []
      };

      rutas.push(nuevaRuta);
      fs.writeFileSync(rutasFile, JSON.stringify(rutas, null, 2));

      res.json({ mensaje: "Ruta creada exitosamente", ruta: nuevaRuta });
    });
  } else {
    // Compatibilidad con envíos antiguos (JSON)
    const nuevaRuta = req.body;
    let rutas = [];

    if (fs.existsSync(rutasFile)) {
      rutas = JSON.parse(fs.readFileSync(rutasFile, "utf8"));
    }

    const nuevoId = rutas.length > 0 
      ? Math.max(...rutas.map(r => r.id || 0)) + 1 
      : 1;

    nuevaRuta.id = nuevoId;
    nuevaRuta.inscritos = [];
    if (!nuevaRuta.imagenes) nuevaRuta.imagenes = [];

    rutas.push(nuevaRuta);
    fs.writeFileSync(rutasFile, JSON.stringify(rutas, null, 2));

    res.json({ mensaje: "Ruta creada exitosamente", ruta: nuevaRuta });
  }
});

app.post("/api/banner", (req, res) => {
  uploadBanner.single('imagen')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    const { titulo, descripcion, activo } = req.body;

    let banners = [];

    if (fs.existsSync(bannerFile)) {
      banners = JSON.parse(fs.readFileSync(bannerFile, "utf8"));
    }

    const nuevoId = banners.length > 0
      ? Math.max(...banners.map(b => b.id || 0)) + 1
      : 1;

    const nuevoBanner = {
      id: nuevoId,
      titulo,
      descripcion,
      img: req.file ? req.file.filename : null,
      activo: activo === "true" || activo === true
    };

    banners.push(nuevoBanner);

    fs.writeFileSync(bannerFile, JSON.stringify(banners, null, 2));

    res.json({
      mensaje: "Banner creado correctamente",
      banner: nuevoBanner
    });
  });
});

// ==============================
// CREAR POST
// ==============================
app.post("/api/posts", (req, res) => {
  uploadPosts.single('imagen')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ error: err.message });
    }

    const { titulo, descripcion, tipo, activo } = req.body;

    let posts = [];
    if (fs.existsSync(postsFile)) {
      const content = fs.readFileSync(postsFile, "utf8");
      if (content) posts = JSON.parse(content);
    }

    const nuevoId = posts.length > 0
      ? Math.max(...posts.map(p => p.id || 0)) + 1
      : 1;

    const nuevoPost = {
      id: nuevoId,
      titulo,
      descripcion,
      tipo,
      activo: activo === "true" || activo === true,
      img: req.file ? req.file.filename : null,
      fecha: new Date().toISOString()
    };

    posts.push(nuevoPost);

    fs.writeFileSync(postsFile, JSON.stringify(posts, null, 2));

    res.json({
      mensaje: "Post creado correctamente",
      post: nuevoPost
    });
  });
});

app.put("/api/banner/:id", (req, res) => {
  const id = parseInt(req.params.id);
  const datos = req.body;

  if (!fs.existsSync(bannerFile)) {
    return res.status(404).json({ error: "No hay banners" });
  }

  let banners = JSON.parse(fs.readFileSync(bannerFile, "utf8"));

  const index = banners.findIndex(b => b.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Banner no encontrado" });
  }

  banners[index] = { ...banners[index], ...datos };

  fs.writeFileSync(bannerFile, JSON.stringify(banners, null, 2));

  res.json({ mensaje: "Banner actualizado", banner: banners[index] });
});

app.delete("/api/banner/:id", (req, res) => {
  const id = parseInt(req.params.id);

  if (!fs.existsSync(bannerFile)) {
    return res.status(404).json({ error: "No hay banners" });
  }

  let banners = JSON.parse(fs.readFileSync(bannerFile, "utf8"));

  const nuevos = banners.filter(b => b.id !== id);

  if (nuevos.length === banners.length) {
    return res.status(404).json({ error: "Banner no encontrado" });
  }

  fs.writeFileSync(bannerFile, JSON.stringify(nuevos, null, 2));

  res.json({ mensaje: "Banner eliminado" });
});

app.delete("/api/posts/:id", (req, res) => {
  const id = parseInt(req.params.id);

  if (!fs.existsSync(postsFile)) {
    return res.status(404).json({ error: "No hay posts" });
  }

  let posts = JSON.parse(fs.readFileSync(postsFile, "utf8"));

  const nuevos = posts.filter(p => p.id !== id);

  if (nuevos.length === posts.length) {
    return res.status(404).json({ error: "Post no encontrado" });
  }

  fs.writeFileSync(postsFile, JSON.stringify(nuevos, null, 2));

  res.json({ mensaje: "Post eliminado" });
});

// Endpoint para ver todas las reservas
app.get("/api/reservas", (req, res) => {
  if (fs.existsSync(reservasFile)) {
    const reservas = JSON.parse(fs.readFileSync(reservasFile, "utf8"));
    res.json(reservas);
  } else {
    res.json([]);
  }
});

app.get("/api/rutas", (req, res) => {
  if (fs.existsSync(rutasFile)) {
    const rutas = JSON.parse(fs.readFileSync(rutasFile, "utf8"));
    res.json(rutas);
  } else {
    res.json([]);
  }
});

// ADMIN - Obtener todas las rutas
app.get("/api/admin/rutas", (req, res) => {
  if (fs.existsSync(rutasFile)) {
    const rutas = JSON.parse(fs.readFileSync(rutasFile, "utf8"));
    res.json(rutas);
  } else {
    res.json([]);
  }
});

app.get("/api/banner", (req, res) => {
  if (!fs.existsSync(bannerFile)) {
    return res.json([]);
  }

  const banners = JSON.parse(fs.readFileSync(bannerFile, "utf8"));

  const bannersConUrl = banners.map(b => ({
    ...b,
    img: b.img ? `/uploads/banner/${b.img}` : null
  }));

  res.json(bannersConUrl);
});

app.get("/api/posts", (req, res) => {
  if (!fs.existsSync(postsFile)) {
    return res.json([]);
  }

  const content = fs.readFileSync(postsFile, "utf8");
  if (!content) return res.json([]);

  const posts = JSON.parse(content);

  const postsConUrl = posts.map(p => ({
    ...p,
    img: p.img ? `/uploads/posts/${p.img}` : null
  }));

  res.json(postsConUrl);
});

// ADMIN - Editar ruta por ID
app.put("/api/admin/rutas/:id", (req, res) => {
  const rutaId = parseInt(req.params.id);
  const datosEditados = req.body;

  if (!fs.existsSync(rutasFile)) {
    return res.status(404).json({ error: "No hay rutas guardadas" });
  }

  let rutas = JSON.parse(fs.readFileSync(rutasFile, "utf8"));

  const index = rutas.findIndex((r) => r.id === rutaId);
  if (index === -1) {
    return res.status(404).json({ error: "Ruta no encontrada" });
  }

  datosEditados.inscritos = rutas[index].inscritos;

  rutas[index] = { ...rutas[index], ...datosEditados };

  fs.writeFileSync(rutasFile, JSON.stringify(rutas, null, 2));

  res.json({ mensaje: "Ruta actualizada", ruta: rutas[index] });
});

app.put("/api/posts/:id", (req, res) => {
  const postsFile = path.join(__dirname, "posts.json");

  if (!fs.existsSync(postsFile)) {
    return res.status(404).json({ error: "No hay posts" });
  }

  let posts = JSON.parse(fs.readFileSync(postsFile, "utf8"));

  const id = parseInt(req.params.id);
  const index = posts.findIndex(p => p.id === id);

  if (index === -1) {
    return res.status(404).json({ error: "Post no encontrado" });
  }

  if (req.body.activo !== undefined) {
    req.body.activo = req.body.activo === true || req.body.activo === "true";
  }

  posts[index] = { ...posts[index], ...req.body };

  fs.writeFileSync(postsFile, JSON.stringify(posts, null, 2));

  res.json({
    mensaje: "Post actualizado",
    post: posts[index]
  });
});

// ADMIN - Eliminar ruta por ID
app.delete("/api/admin/rutas/:id", (req, res) => {
  const rutaId = parseInt(req.params.id);

  if (!fs.existsSync(rutasFile)) {
    return res.status(404).json({ error: "No hay rutas guardadas" });
  }

  let rutas = JSON.parse(fs.readFileSync(rutasFile, "utf8"));

  const nuevasRutas = rutas.filter((r) => r.id !== rutaId);

  if (nuevasRutas.length === rutas.length) {
    return res.status(404).json({ error: "Ruta no encontrada" });
  }

  fs.writeFileSync(rutasFile, JSON.stringify(nuevasRutas, null, 2));

  res.json({ mensaje: "Ruta eliminada correctamente" });
});

// ADMIN - Ver todos los inscritos
app.get("/api/admin/inscripciones", (req, res) => {
  if (!fs.existsSync(reservasFile)) {
    return res.json([]);
  }

  const reservas = JSON.parse(fs.readFileSync(reservasFile, "utf8"));
  res.json(reservas);
});

// LOGIN
const usersFile = path.join(__dirname, "users.json");

app.post("/api/login", (req, res) => {
  const { correo, password } = req.body;
  let users = [];
  if (fs.existsSync(usersFile)) {
    users = JSON.parse(fs.readFileSync(usersFile, "utf8"));
  }

  const user = users.find(
    (u) => u.correo === correo && u.password === password
  );

  if (!user) {
    return res.status(401).json({ mensaje: "Credenciales incorrectas" });
  }

  const sessionData = {
    id: user.id,
    nombre: user.nombre,
    role: user.role,
  };

  res.json({
    mensaje: "Login exitoso",
    usuario: sessionData,
  });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`✅ Servidor de RUTAS turísticas corriendo en http://localhost:${PORT}`);
});