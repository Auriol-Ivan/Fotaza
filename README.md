# Fotaza

Fotaza es una red social de imágenes desarrollada con Node.js, Express, PostgreSQL y Pug.

La aplicación permite a los usuarios publicar imágenes, comentar publicaciones, valorar imágenes, seguir a otros usuarios y buscar contenido mediante etiquetas.

## Funcionalidades implementadas

### Usuarios

- Inicio de sesión mediante email y contraseña.
- Gestión de sesiones con express-session.

### Publicaciones

- Creación de publicaciones con título, descripción e imagen.
- Almacenamiento de imágenes en Base64.
- Visualización de publicaciones.

### Etiquetas

- Creación automática de etiquetas al publicar.
- Asociación de múltiples etiquetas a una publicación.
- Búsqueda de publicaciones por etiqueta.

### Comentarios

- Creación de comentarios.
- Visualización de comentarios en cada publicación.

### Valoraciones

- Valoración de imágenes de 1 a 5 estrellas.
- Cálculo y visualización del promedio de valoración.
- Restricción de una valoración por usuario e imagen.

### Seguidores

- Seguir usuarios.
- Dejar de seguir usuarios.
- Visualización dinámica del estado de seguimiento.

---

# Tecnologías utilizadas

- Node.js
- Express
- PostgreSQL
- Neon
- Pug
- Render
- Git y GitHub

---

# Dependencias

## express

Framework principal utilizado para crear el servidor y las rutas HTTP.

```bash
npm install express
```

## pg

Permite la conexión y consultas a PostgreSQL.

```bash
npm install pg
```

## dotenv

Carga variables de entorno desde el archivo `.env`.

```bash
npm install dotenv
```

## express-session

Permite administrar sesiones de usuario.

```bash
npm install express-session
```

## multer

Permite recibir archivos enviados desde formularios HTML.

```bash
npm install multer
```

## pug

Motor de plantillas utilizado para generar las vistas.

```bash
npm install pug
```

---

# Instalación

Clonar el repositorio:

```bash
git clone https://github.com/Auriol-Ivan/Fotaza.git
```

Ingresar al proyecto:

```bash
cd Fotaza
```

Instalar dependencias:

```bash
npm install
```

Configurar variables de entorno:

```env
DATABASE_URL=URL_DE_NEON
PORT=4000
```

Ejecutar:

```bash
npm start
```

---

# Usuario de prueba

## Usuario 1

Email:

```txt
ivan@gmail.com
```

Contraseña:

```txt
1234
```

## Usuario 2

Email:

```txt
oscar@test.com
```

Contraseña:

```txt
asdasd
```

---

# Base de datos

Tablas principales:

- roles
- usuarios
- publicaciones
- imagenes
- comentarios
- valoraciones
- seguidores
- etiquetas
- publicacion_etiqueta
- denuncias
- me_gusta
- notificaciones

---

# Despliegue

Servidor:

https://fotaza-30n9.onrender.com

Base de datos:

Neon PostgreSQL

---

# Video demostración

https://youtu.be/KMzeh4RjiYc

---

# Credenciales para el test

usuario: test@test.com
contraseña: 123123

usuario: oscar@test.com
contraseña: asdasd

# Autor

Ivan Oscar Auriol Lopez

Universidad de La Punta

Ingeniería de Software