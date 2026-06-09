const express = require('express');
const expressJSDocSwagger = require('express-jsdoc-swagger');

const app = express();
const PORT = 3000;

app.use(express.json());

expressJSDocSwagger(app)({
    info: {
        title: 'API de Tasks',
        description: 'API sencilla para gestionar tareas - Clase Swagger Coderhouse',
        version: '1.0.0',
    },
    servers: [
        { url: 'http://localhost:3000', description: 'Servidor local' },
    ],
    baseDir: __dirname,
    filesPattern: './index.js',
    exposeSwaggerUI: true,
    swaggerUIPath: '/api-docs',
});

/**
 * @typedef {object} Task
 * @property {integer} id - ID único de la tarea
 * @property {string} title - Título de la tarea
 * @property {boolean} completed - Indica si la tarea está completada
 */

/**
 * @typedef {object} TaskInput
 * @property {string} title.required - Título de la tarea
 * @property {boolean} completed - Indica si la tarea está completada
 */

/**
 * @typedef {object} Error
 * @property {string} error - Mensaje de error
 */

let tasks = [
    { id: 1, title: 'Comprar leche', completed: false },
    { id: 2, title: 'Estudiar Swagger', completed: true },
    { id: 3, title: 'Hacer ejercicio', completed: false },
];

let nextId = 4;

/**
 * GET /tasks
 * @summary Obtener todas las tasks
 * @return {array<Task>} 200 - Lista de tasks obtenida correctamente
 * @return {Error} 500 - Error interno del servidor
 */
app.get('/tasks', (req, res) => {
    res.json(tasks);
});

/**
 * GET /tasks/{id}
 * @summary Obtener una task por ID
 * @param {integer} id.path.required - ID de la tarea
 * @return {Task} 200 - Task encontrada
 * @return {Error} 404 - Task no encontrada
 * @return {Error} 500 - Error interno del servidor
 */
app.get('/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const task = tasks.find((t) => t.id === id);

    if (!task) {
        return res.status(404).json({ error: 'Task no encontrada' });
    }

    res.json(task);
});

/**
 * POST /tasks
 * @summary Crear una nueva task
 * @param {TaskInput} request.body.required - Datos de la nueva tarea
 * @return {Task} 201 - Task creada correctamente
 * @return {Error} 400 - Datos inválidos
 * @return {Error} 500 - Error interno del servidor
 */
app.post('/tasks', (req, res) => {
    const { title, completed } = req.body;

    if (!title) {
        return res.status(400).json({ error: 'El campo title es obligatorio' });
    }

    const newTask = {
        id: nextId++,
        title,
        completed: completed || false,
    };

    tasks.push(newTask);
    res.status(201).json(newTask);
});

/**
 * DELETE /tasks/{id}
 * @summary Eliminar una task por ID
 * @param {integer} id.path.required - ID de la tarea
 * @return {Task} 200 - Task eliminada correctamente
 * @return {Error} 404 - Task no encontrada
 * @return {Error} 500 - Error interno del servidor
 */
app.delete('/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = tasks.findIndex((t) => t.id === id);

    if (index === -1) {
        return res.status(404).json({ error: 'Task no encontrada' });
    }

    const deleted = tasks.splice(index, 1)[0];
    res.json(deleted);
});

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Swagger UI disponible en http://localhost:${PORT}/api-docs`);
});
