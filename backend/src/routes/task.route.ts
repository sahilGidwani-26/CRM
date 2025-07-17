import { Router } from "express";
import {
    createTask,
    deleteTask,
    getTasks,
    updateTask,
} from "../controllers/task.controller";
import { authMiddleware } from "../middleware/auth.middleware";
import { tenantMiddleware } from "../middleware/tenant.middleware";
import { roleMiddleware } from "../middleware/role.middleware";

const router = Router();

// router.post("/create-task", authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales', 'technician']), createTask);
// router.get("/get-all-tasks", authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales', 'technician']), getTasks);
// router.put("/update-task/:taskId", authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales', 'technician']), updateTask);
// router.delete("/delete-task/:taskId", authMiddleware, tenantMiddleware, roleMiddleware(['admin', 'sales', 'technician']), deleteTask);

router.post("/create-task", createTask);
router.get("/get-all-tasks", getTasks);
router.put("/update-task/:taskId", updateTask);
router.delete("/delete-task/:taskId", deleteTask);

export default router;