import { z } from 'zod';
import { extendZodWithOpenApi } from '@asteasolutions/zod-to-openapi';

extendZodWithOpenApi(z);

export const TaskSchema = z
    .object({
        id: z.number().int().positive().openapi({ description: 'ID único de la tarea' }),
        title: z.string().openapi({ description: 'Título de la tarea' }),
        completed: z.boolean().openapi({ description: 'Indica si la tarea está completada' }),
    })
    .openapi('Task', {
        example: { id: 1, title: 'Comprar leche', completed: false },
    });

export const TaskInputSchema = z
    .object({
        title: z.string().openapi({ description: 'Título de la tarea' }),
        completed: z.boolean().optional().openapi({ description: 'Indica si la tarea está completada' }),
    })
    .openapi('TaskInput', {
        example: { title: 'Hacer la compra', completed: false },
    });

export const ErrorSchema = z
    .object({
        error: z.string().openapi({ description: 'Mensaje de error' }),
    })
    .openapi('Error', {
        example: { error: 'Task no encontrada' },
    });

export type Task = z.infer<typeof TaskSchema>;
export type TaskInput = z.infer<typeof TaskInputSchema>;
