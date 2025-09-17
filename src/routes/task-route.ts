import { Router } from "express";
import { TaskController } from "../controllers/task-controller";
import {
  validateBody,
  validateQuery,
  validateParams,
} from "../middlewares/validation";
import { asyncHandler } from "../middlewares/error-handler";
import {
  CreateTaskDto,
  UpdateTaskDto,
  TaskQueryDto,
  TaskParamsDto,
  UpdateTaskStatusDto,
} from "../utils/dto";

const router = Router();
const taskController = new TaskController();

// GET /api/tasks - Get all tasks with filtering and pagination
router.get(
  "/",
  validateQuery(TaskQueryDto),
  asyncHandler((req, res) => taskController.getAllTasks(req, res))
);

// GET /api/tasks/:id - Get a single task by ID
router.get(
  "/:id",
  validateParams(TaskParamsDto),
  asyncHandler((req, res) => taskController.getTaskById(req, res))
);

// POST /api/tasks - Create a new task
router.post(
  "/",
  validateBody(CreateTaskDto),
  asyncHandler((req, res) => taskController.createTask(req, res))
);

// PUT /api/tasks/:id - Update a task
router.put(
  "/:id",
  validateParams(TaskParamsDto),
  validateBody(UpdateTaskDto),
  asyncHandler((req, res) => taskController.updateTask(req, res))
);

// DELETE /api/tasks/:id - Delete a task
router.delete(
  "/:id",
  validateParams(TaskParamsDto),
  asyncHandler((req, res) => taskController.deleteTask(req, res))
);

// PATCH /api/tasks/:id/status - Update task status
router.patch(
  "/:id/status",
  validateParams(TaskParamsDto),
  validateBody(UpdateTaskStatusDto),
  asyncHandler((req, res) => taskController.updateTaskStatus(req, res))
);

// PATCH /api/tasks/:id/archive - Archive/unarchive a task
router.patch(
  "/:id/archive",
  validateParams(TaskParamsDto),
  asyncHandler((req, res) => taskController.toggleTaskArchive(req, res))
);

export default router;
