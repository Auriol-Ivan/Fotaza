# Fotaza 2

## Descripción

Fotaza es una red social de fotografía desarrollada como Trabajo
Práctico Integrador de Programación Web II de la Universidad de
La Punta.

La plataforma permite compartir fotografías, descubrir contenido,
interactuar con otros usuarios y organizar publicaciones de interés.

La aplicación utiliza una arquitectura MVC, renderizado de vistas
del lado del servidor (SSR) y una base de datos relacional PostgreSQL.

## Autor

- Ivan Oscar Auriol Lopez
- Universidad de La Punta
- Ingeniería de Software
- Programación Web II
- Año 2026

## Funcionalidades implementadas

### Usuarios y autenticación

- Registro público de usuarios.
- Inicio y cierre de sesión.
- Contraseñas protegidas mediante bcrypt.
- Gestión de sesiones.
- Control de acceso según roles.
- Limitación de intentos de inicio de sesión y registro.
- Edición del perfil personal.
- Personalización del nombre, biografía y fotografía de perfil.
- Visualización de perfiles públicos.

### Publicaciones y fotografías

- Creación, edición y eliminación lógica de publicaciones.
- Incorporación de entre 1 y 10 fotografías por publicación.
- Validación de formatos y tamaños de imágenes.
- Almacenamiento de imágenes en Base64.
- Configuración individual de derechos de autor.
- Incorporación de marcas de agua personalizadas.
- Restricción de contenido protegido para visitantes.
- Asociación de múltiples etiquetas.
- Organización de la galería según valoraciones y publicaciones
  recientes.

### Búsqueda avanzada

- Búsqueda por título y descripción.
- Búsqueda por etiquetas.
- Búsqueda por autor.
- Filtrado por derechos de autor.
- Filtrado por valoración.
- Filtrado por fechas.
- Ordenamiento de resultados.
- Combinación de criterios de búsqueda.

### Comentarios

- Comentarios individuales por fotografía.
- Edición y eliminación de comentarios propios.
- Apertura y cierre de comentarios por parte del autor.
- Denuncia de comentarios.
- Gestión de denuncias de comentarios por el autor de la publicación.

### Valoraciones

- Valoración de fotografías de 1 a 5 estrellas.
- Una valoración por usuario y fotografía.
- Modificación de valoraciones existentes.
- Cálculo del promedio de valoración.
- Restricción de valoración de fotografías propias.
- Priorización de publicaciones destacadas en la galería.

### Seguidores

- Seguir y dejar de seguir usuarios.
- Visualización de perfiles y estadísticas de seguimiento.
- Galería de publicaciones de usuarios seguidos.
- Prevención de seguimientos duplicados y propios.

### Administración de usuarios

- Panel de gestión exclusivo para administradores.
- Listado de usuarios activos.
- Búsqueda por nombre y correo electrónico.
- Asignación y revocación del rol de moderador.
- Actualización de permisos sin necesidad de reiniciar el servidor.
- Protección del rol de administrador.
- Validación de permisos tanto en la interfaz como en el servidor.

### Moderación

- Denuncia individual de fotografías.
- Selección de motivos de denuncia.
- Incorporación de justificaciones.
- Prevención de denuncias duplicadas.
- Panel de moderación.
- Revisión de fotografías denunciadas.
- Desestimación de denuncias.
- Baja lógica de publicaciones mediante moderación.
- Baja de usuarios por acumulación de publicaciones eliminadas
  mediante moderación.

### Intereses y mensajería

- Manifestación de interés sobre fotografías.
- Inicio de conversaciones privadas.
- Intercambio de mensajes entre usuarios.
- Historial de conversaciones.
- Identificación de mensajes leídos y no leídos.
- Restricción de acceso a los participantes de cada conversación.

### Notificaciones

- Notificaciones por comentarios.
- Notificaciones por valoraciones.
- Notificaciones por nuevos seguidores.
- Notificaciones por intereses.
- Contador de notificaciones no leídas.
- Marcado individual o general como leídas.

### Favoritos y colecciones

- Incorporación y eliminación de publicaciones favoritas.
- Creación de colecciones privadas.
- Edición y eliminación de colecciones.
- Incorporación y eliminación de publicaciones en colecciones.
- Control de acceso exclusivo para el propietario de cada colección.

### Interfaz de usuario

- Identidad visual personalizada inspirada en la fotografía analógica.
- Tema oscuro con detalles en color cobre.
- Navegación lateral.
- Galería de fotografías.
- Formularios con validaciones.
- Vistas personalizadas para errores HTTP.
- Tipografías y recursos visuales disponibles localmente.

## Tecnologías utilizadas

| Tecnología | Utilización |
| --- | --- |
| Node.js | Entorno de ejecución |
| Express | Servidor web y gestión de rutas |
| PostgreSQL | Base de datos relacional |
| Pug | Renderizado de vistas del lado del servidor |
| JavaScript | Lógica de aplicación e interactividad |
| HTML y CSS | Estructura y presentación |
| Bootstrap 5.3 | Componentes y estilos |
| Bootstrap Icons | Iconografía |
| Git | Control de versiones |
| GitHub | Repositorio de código fuente |

## Dependencias principales

| Dependencia | Función |
| --- | --- |
| express | Servidor web y rutas HTTP |
| pg | Conexión con PostgreSQL |
| pug | Motor de plantillas |
| dotenv | Gestión de variables de entorno |
| express-session | Gestión de sesiones |
| express-rate-limit | Limitación de solicitudes |
| bcrypt | Protección de contraseñas |
| multer | Recepción de archivos |
| sharp | Procesamiento de imágenes y marcas de agua |
| bootstrap | Componentes y estilos |
| bootstrap-icons | Iconografía |
| @fontsource/space-grotesk | Tipografía principal |
| @fontsource/ibm-plex-mono | Tipografía técnica |

Todas las dependencias se encuentran declaradas en package.json
y se instalan mediante npm install.

## Arquitectura del proyecto

El proyecto utiliza el patrón MVC (Modelo-Vista-Controlador),
separando el acceso a datos, la lógica de aplicación y la
presentación.

```text
Fotaza/
├── public/
│   ├── css/
│   └── img/
├── scripts/
│   ├── initDb.js
│   └── migrarPasswords.js
├── sql/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── middlewares/
│   ├── models/
│   ├── routes/
│   └── views/
├── .env.example
├── .gitignore
├── app.js
├── fotaza2_backup.sql
├── package.json
├── package-lock.json
└── README.md
```

## Requisitos previos

- Node.js 22 o superior, compatible con las dependencias instaladas.
- npm.
- PostgreSQL 18 o superior.
- Cliente de PostgreSQL psql.
- Git.
- Navegador web.

El servidor PostgreSQL debe encontrarse instalado y en ejecución.

El usuario de PostgreSQL debe contar con permisos suficientes
para crear la base de datos y restaurar su estructura.

## Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/Auriol-Ivan/Fotaza.git
```

### 2. Ingresar a la carpeta del proyecto

```bash
cd Fotaza
```

### 3. Instalar las dependencias

```bash
npm install
```

### 4. Configurar las variables de entorno

Crear un archivo .env en la raíz del proyecto utilizando
.env.example como referencia.

En Windows, mediante PowerShell:

```powershell
Copy-Item .env.example .env
```

En Linux o macOS:

```bash
cp .env.example .env
```

Configurar los siguientes valores:

```env
PORT=3000
DATABASE_URL=postgresql://postgres:TU_PASSWORD@localhost:5432/fotaza2
SESSION_SECRET=reemplazar_por_una_clave_secreta_segura
NODE_ENV=development
```

Reemplazar TU_PASSWORD por la contraseña del usuario local
de PostgreSQL.

Si la contraseña contiene caracteres especiales, estos deben
codificarse correctamente dentro de la URL de conexión.

SESSION_SECRET debe contener una clave secreta de al menos
32 caracteres.

Para generar una clave aleatoria se puede utilizar:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

El archivo .env no debe subirse al repositorio.

### 5. Configurar psql

El cliente psql debe estar disponible en el PATH del sistema.

Para comprobarlo:

```bash
psql --version
```

Si no se encuentra disponible, se puede indicar su ubicación
mediante la variable PSQL_PATH en el archivo .env.

Ejemplo para PostgreSQL 18 en Windows:

```env
PSQL_PATH="C:/Program Files/PostgreSQL/18/bin/psql.exe"
```

Adaptar la ruta según la instalación de PostgreSQL.

### 6. Inicializar la base de datos

```bash
npm run db:init
```

Este comando realiza las siguientes operaciones:

- Lee la configuración del archivo .env.
- Comprueba la disponibilidad de psql.
- Verifica la conexión con PostgreSQL.
- Crea la base de datos si no existe.
- Comprueba que la base de datos no contenga objetos existentes.
- Restaura el archivo fotaza2_backup.sql.
- Informa el resultado de la inicialización.

La restauración se realiza dentro de una transacción para evitar
que la base quede parcialmente restaurada si ocurre un error.

Por seguridad, el script no sobrescribe una base de datos que
ya contiene tablas u otros objetos detectados.

Este comando debe ejecutarse durante la instalación inicial,
no cada vez que se inicia la aplicación.

### 7. Iniciar la aplicación

```bash
npm start
```

Abrir el navegador e ingresar a:

http://localhost:3000

## Credenciales de demostración

La base de datos incluye usuarios de prueba correspondientes
a los tres roles del sistema.

| Rol | Email | Contraseña |
| --- | --- | --- |
| Usuario común | profe@test.com | Fotaza2026! |
| Moderador | Oscar@test.com | Fotaza2026! |
| Administrador | ivan@test.com | Fotaza2026! |

Estas credenciales son exclusivamente para la evaluación
académica y no deben utilizarse en producción.

También es posible registrar nuevos usuarios desde la
pantalla de inicio de sesión.

## Base de datos

La aplicación utiliza PostgreSQL como sistema de gestión
de bases de datos relacionales.

El archivo fotaza2_backup.sql contiene la estructura completa
de la base de datos y los datos necesarios para demostrar
las funcionalidades del sistema.

### Tablas

- roles
- usuarios
- publicaciones
- imagenes
- comentarios
- valoraciones
- seguidores
- etiquetas
- publicacion_etiqueta
- motivos_denuncia
- denuncias
- denuncias_comentarios
- intereses
- mensajes
- notificaciones
- favoritos
- colecciones
- coleccion_publicacion

### Integridad de los datos

La base de datos utiliza:

- Claves primarias.
- Claves foráneas.
- Restricciones de unicidad.
- Restricciones CHECK.
- Relaciones entre entidades.
- Tablas intermedias para relaciones muchos a muchos.
- Bajas lógicas en las entidades correspondientes.
- Transacciones para operaciones que involucran múltiples tablas.

El diseño busca mantener la normalización de los datos hasta
la tercera forma normal (3FN), evitando redundancias
innecesarias y preservando la integridad referencial.

### Datos de demostración

El backup incluye:

- Usuarios con diferentes roles.
- Publicaciones y fotografías.
- Etiquetas.
- Comentarios.
- Valoraciones.
- Seguimientos.
- Denuncias de fotografías y comentarios.
- Publicaciones pendientes de moderación.
- Intereses y conversaciones privadas.
- Notificaciones.
- Favoritos.
- Colecciones privadas.

## Seguridad

Durante el desarrollo se incorporaron las siguientes medidas:

- Almacenamiento de contraseñas mediante hashes bcrypt.
- Uso de variables de entorno para credenciales privadas.
- Consultas SQL parametrizadas.
- Validación de datos del lado del servidor.
- Control de autenticación mediante sesiones.
- Autorización según roles y propiedad de los recursos.
- Limitación de intentos de autenticación y registro.
- Validación de formatos y tamaños de archivos.
- Restricción de acceso a conversaciones y colecciones privadas.
- Gestión centralizada de errores HTTP.

La configuración entregada está orientada a la ejecución
local y a la evaluación académica.

## Problemas encontrados y soluciones

### Migración de PostgreSQL remoto a local

La versión inicial utilizaba una base de datos PostgreSQL
alojada en Neon.

Para facilitar la instalación y evaluación del proyecto,
se migró la base de datos a una instancia local de PostgreSQL.

Se generó un backup mediante pg_dump y se implementó un
script de inicialización automática utilizando psql.

### Seguridad de las contraseñas

La versión inicial almacenaba contraseñas sin aplicar un
mecanismo adecuado de protección.

Se incorporó bcrypt y se desarrolló un script de migración
para convertir las contraseñas existentes en hashes.

### Publicaciones con múltiples fotografías

La implementación inicial permitía trabajar con una sola
fotografía por publicación.

Se amplió la lógica de carga y edición para admitir hasta
10 fotografías, utilizando multer y transacciones SQL
para mantener la consistencia de los datos.

### Procesamiento de fotografías

Fue necesario incorporar marcas de agua personalizadas
y gestionar imágenes con diferentes formatos y dimensiones.

Se utilizó sharp para procesar las imágenes y generar
las marcas de agua correspondientes.

### Comentarios individuales por fotografía

Inicialmente los comentarios estaban asociados directamente
a las publicaciones.

Se modificó la estructura de la base de datos y la lógica
de la aplicación para asociar los comentarios a cada fotografía.

### Duplicación de registros

Algunas funcionalidades podían generar registros repetidos,
como valoraciones, seguimientos, denuncias o favoritos.

Se incorporaron restricciones de unicidad y validaciones
en los modelos y controladores correspondientes.

### Moderación de contenido

Fue necesario identificar fotografías denunciadas por
distintos usuarios y determinar cuándo una publicación
debía ingresar al panel de moderación.

Se implementaron consultas agrupadas, estados de denuncias
y procedimientos de resolución mediante bajas lógicas.

### Visualización de denuncias agrupadas

Durante las pruebas se detectó que el detalle de moderación
no mostraba correctamente las denuncias agrupadas mediante
una estructura Map de JavaScript.

Se solucionó convirtiendo sus entradas en un arreglo
compatible con la iteración de Pug.

### Gestión de errores

La aplicación presentaba respuestas de error con formatos
diferentes según la operación realizada.

Se implementó un middleware centralizado y vistas
personalizadas para mejorar la experiencia del usuario,
conservando las respuestas JSON en los endpoints correspondientes.

### Inicialización de la base de datos

La restauración manual de la base podía dificultar
la instalación en otras computadoras.

Se implementó el comando npm run db:init, que permite
crear y restaurar la base automáticamente, evitando
sobrescribir bases que contienen información.

## Pruebas realizadas

Durante el desarrollo se realizaron pruebas funcionales
sobre los distintos módulos de la aplicación.

También se verificó la restauración del backup definitivo
en una base de datos independiente, comprobando:

- Restauración completa mediante npm run db:init.
- Visualización de publicaciones y fotografías.
- Autenticación de usuarios.
- Visualización de favoritos y colecciones.
- Acceso al panel de moderación y sus datos pendientes.

## Ejecución y despliegue

La versión final está preparada para ejecutarse localmente
mediante Node.js y PostgreSQL.

No requiere una conexión con Neon ni un servidor alojado
en Render para su funcionamiento local.

## Repositorio

https://github.com/Auriol-Ivan/Fotaza

---

Fotaza 2 — Programación Web II

Universidad de La Punta — 2026