import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class CreateTaskTable1703000000000 implements MigrationInterface {
  name = "CreateTaskTable1703000000000";

  public async up(queryRunner: QueryRunner): Promise<void> {
    // Create enum types
    await queryRunner.query(`
      CREATE TYPE "task_status_enum" AS ENUM('todo', 'in_progress', 'completed', 'cancelled')
    `);

    await queryRunner.query(`
      CREATE TYPE "task_priority_enum" AS ENUM('low', 'medium', 'high', 'urgent')
    `);

    // Create tasks table
    await queryRunner.createTable(
      new Table({
        name: "tasks",
        columns: [
          {
            name: "id",
            type: "uuid",
            isPrimary: true,
            generationStrategy: "uuid",
            default: "uuid_generate_v4()",
          },
          {
            name: "title",
            type: "varchar",
            length: "255",
            isNullable: false,
          },
          {
            name: "description",
            type: "text",
            isNullable: true,
          },
          {
            name: "status",
            type: "task_status_enum",
            default: "'todo'",
            isNullable: false,
          },
          {
            name: "priority",
            type: "task_priority_enum",
            default: "'medium'",
            isNullable: false,
          },
          {
            name: "dueDate",
            type: "timestamp",
            isNullable: true,
          },
          {
            name: "category",
            type: "varchar",
            length: "100",
            isNullable: true,
          },
          {
            name: "tags",
            type: "text",
            isArray: true,
            default: "'{}'",
            isNullable: false,
          },
          {
            name: "isArchived",
            type: "boolean",
            default: false,
            isNullable: false,
          },
          {
            name: "createdAt",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
            isNullable: false,
          },
          {
            name: "updatedAt",
            type: "timestamp",
            default: "CURRENT_TIMESTAMP",
            onUpdate: "CURRENT_TIMESTAMP",
            isNullable: false,
          },
        ],
      }),
      true
    );

    // Create indexes for better query performance
    await queryRunner.query(
      `CREATE INDEX "IDX_TASK_STATUS" ON "tasks" ("status")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_TASK_PRIORITY" ON "tasks" ("priority")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_TASK_CATEGORY" ON "tasks" ("category")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_TASK_DUE_DATE" ON "tasks" ("dueDate")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_TASK_ARCHIVED" ON "tasks" ("isArchived")`
    );
    await queryRunner.query(
      `CREATE INDEX "IDX_TASK_CREATED_AT" ON "tasks" ("createdAt")`
    );

    // Enable uuid-ossp extension for UUID generation
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    // Drop indexes
    await queryRunner.dropIndex("tasks", "IDX_TASK_STATUS");
    await queryRunner.dropIndex("tasks", "IDX_TASK_PRIORITY");
    await queryRunner.dropIndex("tasks", "IDX_TASK_CATEGORY");
    await queryRunner.dropIndex("tasks", "IDX_TASK_DUE_DATE");
    await queryRunner.dropIndex("tasks", "IDX_TASK_ARCHIVED");
    await queryRunner.dropIndex("tasks", "IDX_TASK_CREATED_AT");

    // Drop table
    await queryRunner.dropTable("tasks");

    // Drop enum types
    await queryRunner.query(`DROP TYPE "task_status_enum"`);
    await queryRunner.query(`DROP TYPE "task_priority_enum"`);
  }
}
