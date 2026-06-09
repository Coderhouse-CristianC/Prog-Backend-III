const express = require('express');
const swaggerUi = require('swagger-ui-express');
const fs = require('fs');
const yaml = require('yaml');

const app = express();
const PORT = 3000;

app.use(express.json());

const swaggerDocument = yaml.parse(fs.readFileSync('./swagger.yaml', 'utf8'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));

let tasks = [
    { id: 1, title: 'Comprar leche', completed: false },
    { id: 2, title: 'Estudiar Swagger', completed: true },
    { id: 3, title: 'Hacer ejercicio', completed: false }
];

let nextId = 4;

app.get('/tasks', (req, res) => {
    res.json(tasks);
});

app.get('/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const task = tasks.find(t => t.id === id);

    if (!task) {
        return res.status(404).json({ error: 'Task no encontrada' });
    }

    res.json(task);
});

app.post('/tasks', (req, res) => {
    const { title, completed } = req.body;

    if (!title) {
        return res.status(400).json({ error: 'El campo title es obligatorio' });
    }

    const newTask = {
        id: nextId++,
        title,
        completed: completed || false
    };

    tasks.push(newTask);
    res.status(201).json(newTask);
});

app.delete('/tasks/:id', (req, res) => {
    const id = parseInt(req.params.id);
    const index = tasks.findIndex(t => t.id === id);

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
