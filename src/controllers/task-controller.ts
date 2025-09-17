import { Request, Response } from "express";
import { Repository } from "typeorm";
import { AppDataSource } from "../config/data-source";
import { Task, TaskStatus, TaskPriority } from "../database/entities/Task";
import { ApiResponse, AppError } from "../middlewares/error-handler";
import { plainToClass } from "class-transformer";
import { validate } from "class-validator";

export class TaskController {
  private taskRepository: Repository<Task>;

  constructor() {
    this.taskRepository = AppDataSource.getRepository(Task);
  }

  private checkDatabaseConnection(): void {
    if (!AppDataSource.isInitialized) {
      throw new AppError("Database connection not available", 503);
    }
  }

  // GET /api/tasks - Get all tasks with optional filtering and pagination
  async getAllTasks(req: Request, res: Response): Promise<void> {
    try {
      this.checkDatabaseConnection();
      // Use validated query parameters if available, otherwise fall back to req.query
      const queryParams = (req as any).validatedQuery || req.query;
      const {
        page = 1,
        limit = 10,
        status,
        priority,
        category,
        search,
        sortBy = "createdAt",
        sortOrder = "DESC",
        includeArchived = false,
      } = queryParams;

      const queryBuilder = this.taskRepository.createQueryBuilder("task");

      // Apply filters
      if (status) {
        queryBuilder.andWhere("task.status = :status", { status });
      }

      if (priority) {
        queryBuilder.andWhere("task.priority = :priority", { priority });
      }

      if (category) {
        queryBuilder.andWhere("task.category = :category", { category });
      }

      if (search) {
        queryBuilder.andWhere(
          "(task.title ILIKE :search OR task.description ILIKE :search)",
          { search: `%${search}%` }
        );
      }

      // Convert includeArchived to boolean and filter archived tasks if needed
      const shouldIncludeArchived =
        includeArchived === true || includeArchived === "true";
      if (!shouldIncludeArchived) {
        queryBuilder.andWhere("task.isArchived = :isArchived", {
          isArchived: false,
        });
      }

      // Apply sorting
      const validSortFields = [
        "createdAt",
        "updatedAt",
        "title",
        "dueDate",
        "priority",
        "status",
      ];
      const sortField = validSortFields.includes(sortBy as string)
        ? (sortBy as string)
        : "createdAt";
      const order = sortOrder === "ASC" ? "ASC" : "DESC";
      queryBuilder.orderBy(`task.${sortField}`, order);

      // Apply pagination
      const pageNumber = Math.max(
        1,
        typeof page === "number" ? page : parseInt(page as string, 10) || 1
      );
      const pageSize = Math.min(
        100,
        Math.max(
          1,
          typeof limit === "number"
            ? limit
            : parseInt(limit as string, 10) || 10
        )
      );
      const skip = (pageNumber - 1) * pageSize;

      queryBuilder.skip(skip).take(pageSize);

      const [tasks, total] = await queryBuilder.getManyAndCount();

      res.status(200).json({
        success: true,
        data: {
          tasks,
          pagination: {
            page: pageNumber,
            limit: pageSize,
            total,
            totalPages: Math.ceil(total / pageSize),
          },
        },
      });
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /api/tasks/:id - Get a single task by ID
  async getTaskById(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const task = await this.taskRepository.findOne({
        where: { id },
      });

      if (!task) {
        res.status(404).json({
          success: false,
          message: "Task not found",
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: { task },
      });
    } catch (error) {
      console.error("Error fetching task:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // POST /api/tasks - Create a new task
  async createTask(req: Request, res: Response): Promise<void> {
    try {
      this.checkDatabaseConnection();
      const taskData = plainToClass(Task, req.body);

      // Validate the task data
      const errors = await validate(taskData);
      if (errors.length > 0) {
        const validationErrors = errors.map((error) => ({
          property: error.property,
          constraints: error.constraints,
        }));

        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: validationErrors,
        });
        return;
      }

      const task = this.taskRepository.create(taskData);
      const savedTask = await this.taskRepository.save(task);

      res.status(201).json({
        success: true,
        message: "Task created successfully",
        data: { task: savedTask },
      });
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // PUT /api/tasks/:id - Update a task
  async updateTask(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const existingTask = await this.taskRepository.findOne({
        where: { id },
      });

      if (!existingTask) {
        res.status(404).json({
          success: false,
          message: "Task not found",
        });
        return;
      }

      // Merge existing task with update data
      const updatedTaskData = plainToClass(Task, {
        ...existingTask,
        ...req.body,
      });

      // Validate the updated task data
      const errors = await validate(updatedTaskData);
      if (errors.length > 0) {
        const validationErrors = errors.map((error) => ({
          property: error.property,
          constraints: error.constraints,
        }));

        res.status(400).json({
          success: false,
          message: "Validation failed",
          errors: validationErrors,
        });
        return;
      }

      await this.taskRepository.update(id, req.body);
      const updatedTask = await this.taskRepository.findOne({
        where: { id },
      });

      res.status(200).json({
        success: true,
        message: "Task updated successfully",
        data: { task: updatedTask },
      });
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // DELETE /api/tasks/:id - Delete a task
  async deleteTask(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const task = await this.taskRepository.findOne({
        where: { id },
      });

      if (!task) {
        res.status(404).json({
          success: false,
          message: "Task not found",
        });
        return;
      }

      await this.taskRepository.remove(task);

      res.status(200).json({
        success: true,
        message: "Task deleted successfully",
      });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // PATCH /api/tasks/:id/status - Update task status
  async updateTaskStatus(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!Object.values(TaskStatus).includes(status)) {
        res.status(400).json({
          success: false,
          message: "Invalid task status",
        });
        return;
      }

      const task = await this.taskRepository.findOne({
        where: { id },
      });

      if (!task) {
        res.status(404).json({
          success: false,
          message: "Task not found",
        });
        return;
      }

      await this.taskRepository.update(id, { status });
      const updatedTask = await this.taskRepository.findOne({
        where: { id },
      });

      res.status(200).json({
        success: true,
        message: "Task status updated successfully",
        data: { task: updatedTask },
      });
    } catch (error) {
      console.error("Error updating task status:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // PATCH /api/tasks/:id/archive - Archive/unarchive a task
  async toggleTaskArchive(req: Request, res: Response): Promise<void> {
    try {
      const { id } = req.params;

      const task = await this.taskRepository.findOne({
        where: { id },
      });

      if (!task) {
        res.status(404).json({
          success: false,
          message: "Task not found",
        });
        return;
      }

      await this.taskRepository.update(id, { isArchived: !task.isArchived });
      const updatedTask = await this.taskRepository.findOne({
        where: { id },
      });

      res.status(200).json({
        success: true,
        message: `Task ${
          task.isArchived ? "unarchived" : "archived"
        } successfully`,
        data: { task: updatedTask },
      });
    } catch (error) {
      console.error("Error toggling task archive:", error);
      res.status(500).json({
        success: false,
        message: "Internal server error",
        error: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}
