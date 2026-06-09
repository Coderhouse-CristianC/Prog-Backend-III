import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { OpenAPIRegistry } from '@asteasolutions/zod-to-openapi';
import { TaskSchema, TaskInputSchema, ErrorSchema, Task, TaskInput } from './schemas';
import { validate } from './middleware';

export function createRoutes(registry: OpenAPIRegistry) {
    const router = Router();

    let tasks: Task[] = [
        { id: 1, title: 'Comprar leche', completed: false },
        { id: 2, title: 'Estudiar Swagger', completed: true },
        { id: 3, title: 'Hacer ejercicio', completed: false },
    ];

    let nextId = 4;

    registry.registerPath({
        method: 'get',
        path: '/tasks',
        summary: 'Obtener todas las tasks',
        description: 'Retorna una lista con todas las tareas',
        responses: {
            200: {
                description: 'Lista de tasks obtenida correctamente',
                content: { 'application/json': { schema: z.array(TaskSchema) } },
            },
            500: {
                description: 'Error interno del servidor',
                content: { 'application/json': { schema: ErrorSchema } },
            },
        },
    });

    router.get('/tasks', (_req: Request, res: Response) => {
        res.json(tasks);
    });

    registry.registerPath({
        method: 'get',
        path: '/tasks/{id}',
        summary: 'Obtener una task por ID',
        description: 'Retorna una tarea específica según su ID',
        request: {
            params: z.object({ id: z.string().openapi({ description: 'ID de la tarea' }) }),
        },
        responses: {
            200: {
                description: 'Task encontrada',
                content: { 'application/json': { schema: TaskSchema } },
            },
            404: {
                description: 'Task no encontrada',
                content: { 'application/json': { schema: ErrorSchema } },
            },
            500: {
                description: 'Error interno del servidor',
                content: { 'application/json': { schema: ErrorSchema } },
            },
        },
    });

    router.get('/tasks/:id', (req: Request, res: Response) => {
        const id = parseInt(req.params.id);
        const task = tasks.find((t) => t.id === id);

        if (!task) {
            return res.status(404).json({ error: 'Task no encontrada' });
        }

        res.json(task);
    });

    registry.registerPath({
        method: 'post',
        path: '/tasks',
        summary: 'Crear una nueva task',
        description: 'Crea una nueva tarea con los datos proporcionados',
        request: {
            body: { content: { 'application/json': { schema: TaskInputSchema } } },
        },
        responses: {
            201: {
                description: 'Task creada correctamente',
                content: { 'application/json': { schema: TaskSchema } },
            },
            400: {
                description: 'Datos inválidos',
                content: { 'application/json': { schema: ErrorSchema } },
            },
            500: {
                description: 'Error interno del servidor',
                content: { 'application/json': { schema: ErrorSchema } },
            },
        },
    });

    router.post('/tasks', validate(TaskInputSchema), (req: Request, res: Response) => {
        const { title, completed } = req.body as TaskInput;

        const newTask: Task = {
            id: nextId++,
            title,
            completed: completed ?? false,
        };

        tasks.push(newTask);
        res.status(201).json(newTask);
    });

    registry.registerPath({
        method: 'delete',
        path: '/tasks/{id}',
        summary: 'Eliminar una task por ID',
        description: 'Elimina una tarea específica según su ID',
        request: {
            params: z.object({ id: z.string().openapi({ description: 'ID de la tarea' }) }),
        },
        responses: {
            200: {
                description: 'Task eliminada correctamente',
                content: { 'application/json': { schema: TaskSchema } },
            },
            404: {
                description: 'Task no encontrada',
                content: { 'application/json': { schema: ErrorSchema } },
            },
            500: {
                description: 'Error interno del servidor',
                content: { 'application/json': { schema: ErrorSchema } },
            },
        },
    });

    router.delete('/tasks/:id', (req: Request, res: Response) => {
        const id = parseInt(req.params.id);
        const index = tasks.findIndex((t) => t.id === id);

        if (index === -1) {
            return res.status(404).json({ error: 'Task no encontrada' });
        }

        const deleted = tasks.splice(index, 1)[0];
        res.json(deleted);
    });

    return router;
}
