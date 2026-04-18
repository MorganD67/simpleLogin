# 🔐 simpleLogin

Un sistema de autenticación completo con CRUD de usuarios, construido con HTML, CSS, JavaScript, Node.js y MySQL.

![Badge](https://img.shields.io/badge/Node.js-v24-green?style=flat-square&logo=node.js)
![Badge](https://img.shields.io/badge/MySQL-8.4-blue?style=flat-square&logo=mysql)
![Badge](https://img.shields.io/badge/License-ISC-yellow?style=flat-square)

---

## ✨ Características

- 🔑 Login y registro de usuarios
- 👁️ Mostrar/ocultar contraseña
- 🔒 Contraseñas encriptadas con **bcrypt**
- 🪙 Autenticación con tokens **JWT**
- 👥 CRUD completo de usuarios (crear, leer, editar, eliminar)
- ✏️ Edición de perfil propio
- 🗄️ Base de datos **MySQL**
- 🌐 Variables de entorno con **dotenv**

---

## 🛠️ Tecnologías

| Capa | Tecnología |
|------|-----------|
| Frontend | HTML, CSS, JavaScript |
| Backend | Node.js, Express |
| Base de datos | MySQL 8.4 |
| Autenticación | JWT + bcryptjs |

---

## 📁 Estructura del proyecto

simpleLogin/
├── backend/
│   ├── routes/
│   │   └── auth.js       # Rutas del CRUD y autenticación
│   ├── db.js             # Conexión a MySQL
│   ├── server.js         # Servidor Express
│   ├── .env.example      # Variables de entorno (ejemplo)
│   └── package.json
├── frontend/
│   ├── index.html        # Estructura HTML
│   ├── style.css         # Estilos
│   └── app.js            # Lógica del frontend
└── .gitignore

---

## ⚙️ Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/MorganD67/simpleLogin.git
cd simpleLogin
```

### 2. Instalar dependencias

```bash
cd backend
npm install
```

### 3. Configurar variables de entorno

Crea un archivo `.env` dentro de la carpeta `backend/` basándote en `.env.example`:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=tu_password_aqui
DB_NAME=mi_app
JWT_SECRET=tu_clave_secreta_aqui
```

### 4. Crear la base de datos en MySQL

Abre **MySQL Workbench** y ejecuta:

```sql
CREATE DATABASE mi_app;
USE mi_app;

CREATE TABLE usuarios (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  apellido VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  rol ENUM('admin', 'user') DEFAULT 'user',
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 5. Iniciar el servidor

```bash
cd backend
node server.js
```

### 6. Abrir el frontend

Abre el archivo `frontend/index.html` directamente en tu navegador.

---

## 🔌 Endpoints de la API

| Método | Endpoint | Descripción | Auth |
|--------|----------|-------------|------|
| POST | `/api/register` | Registrar usuario | ❌ |
| POST | `/api/login` | Iniciar sesión | ❌ |
| GET | `/api/users` | Obtener todos los usuarios | ✅ |
| PUT | `/api/users/:id` | Actualizar usuario | ✅ |
| DELETE | `/api/users/:id` | Eliminar usuario | ✅ |

> ✅ Requiere token JWT en el header: `Authorization: Bearer <token>`

---

## 👩‍💻 Nota
Este proyecto es de uso libre, **sin fines de lucro**, creado con el único propósito de ayudar a otros desarrolladores a aprender e implementar un sistema de autenticación con CRUD conectado a MySQL.
