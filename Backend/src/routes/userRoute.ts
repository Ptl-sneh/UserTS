import express from "express";
import {
  createUser,
  getUsers,
  getUserById,
  updateUser,
  deleteUser,
} from "../controllers/userController.ts";
import { protect } from '../middlewares/authmiddleware.ts';
import { checkPermission } from '../middlewares/permissionmiddleware.ts'

const router = express.Router();

// User CRUD routes
router.post("/",protect, checkPermission('UserManagement', 'create'), createUser);
router.get("/",protect, checkPermission('UserManagement', 'read'), getUsers);
router.get("/:id",protect, checkPermission('UserManagement', 'read'), getUserById);
router.put("/:id",protect, checkPermission('UserManagement', 'update'), updateUser);
router.delete("/:id",protect, checkPermission('UserManagement', 'delete'), deleteUser);

export default router;
