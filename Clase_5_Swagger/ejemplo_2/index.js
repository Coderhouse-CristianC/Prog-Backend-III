const express = require('express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');

const app = express();
const PORT = 3000;

app.use(express.json());

const swaggerSpec = swaggerJsdoc({
    definition: {
        openapi: '3.0.0',
        info: {
            title: 'API de Tasks',
            description: 'API sencilla para gestionar tareas - Clase Swagger Coderhouse',
            version: '1.0.0',
        },
        servers: [
            { url: 'http://localhost:3000', description: 'Servidor local' },
        ],
    },
    apis: ['./index.js'],
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

let tasks = [
    { id: 1, title: 'Comprar leche', completed: false },
    { id: 2, title: 'Estudiar Swagger', completed: true },
    { id: 3, title: 'Hacer ejercicio', completed: false },
];

let nextId = 4;

/**
 * @openapi
 * /tasks:
 *   get:
 *     summary: Obtener todas las tasks
 *     description: Retorna una lista con todas las tareas
 *     responses:
 *       200:
 *         description: Lista de tasks obtenida correctamente
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Task'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
app.get('/tasks', (req, res) => {
    res.json(tasks);
});

/**
 * @openapi
 * /tasks/{id}:
 *   get:
 *     summary: Obtener una task por ID
 *     description: Retorna una tarea específica según su ID
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID de la tarea
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Task encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       404:
 *         description: Task no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
 * @openapi
 * /tasks:
 *   post:
 *     summary: Crear una nueva task
 *     description: Crea una nueva tarea con los datos proporcionados
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TaskInput'
 *     responses:
 *       201:
 *         description: Task creada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       400:
 *         description: Datos inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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
 * @openapi
 * /tasks/{id}:
 *   delete:
 *     summary: Eliminar una task por ID
 *     description: Elimina una tarea específica según su ID
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         description: ID de la tarea
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: Task eliminada correctamente
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Task'
 *       404:
 *         description: Task no encontrada
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       500:
 *         description: Error interno del servidor
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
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

/**
 * @openapi
 * components:
 *   schemas:
 *     Task:
 *       type: object
 *       properties:
 *         id:
 *           type: integer
 *           description: ID único de la tarea
 *           example: 1
 *         title:
 *           type: string
 *           description: Título de la tarea
 *           example: Comprar leche
 *         completed:
 *           type: boolean
 *           description: Indica si la tarea está completada
 *           example: false
 *     TaskInput:
 *       type: object
 *       required:
 *         - title
 *       properties:
 *         title:
 *           type: string
 *           description: Título de la tarea
 *           example: Hacer la compra
 *         completed:
 *           type: boolean
 *           description: Indica si la tarea está completada (por defecto false)
 *           example: false
 *     Error:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           description: Mensaje de error
 *           example: Task no encontrada
 */

app.listen(PORT, () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
    console.log(`Swagger UI disponible en http://localhost:${PORT}/api-docs`);
});
