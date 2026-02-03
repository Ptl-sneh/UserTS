import express from "express";
import {
  createRole,
  getRoles,
  getRoleById,
  updateRole,
  deleteRole,
} from "../controllers/roleController.ts";

import { protect } from '../middlewares/authmiddleware.ts';
import { checkPermission } from '../middlewares/permissionmiddleware.ts'
 
const router = express.Router();

// Role CRUD routes
router.post("/",protect, checkPermission('RoleManagement', 'create'), createRole);
router.get("/", protect,checkPermission('RoleManagement', 'read'), getRoles);
router.get("/:id",protect,checkPermission('RoleManagement', 'read'), getRoleById);
router.put("/:id",protect,checkPermission('RoleManagement', 'update'), updateRole);
router.delete("/:id",protect,checkPermission('RoleManagement', 'delete'), deleteRole);

export default router;