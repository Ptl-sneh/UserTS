import type { Request, Response } from "express";
import bcrypt from "bcryptjs";
import { userModel as User } from "../model/User.model.ts";
import { roleModel as Role } from "../model/Role.model.ts";
import {
  validateUserData,
  getUsersWithPagination,
  type UserQueryParams,
} from "../services/userServices.ts";

// CREATE USER (Admin)
export const createUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const {
      name,
      email,
      password,
      roles = [],
      hobbies = [],
      status,
    } = req.body;

    // Validate input
    const validationErrors = validateUserData(req.body, false);

    if (Object.keys(validationErrors).length > 0) {
      res.status(400).json({
        message: "Validation failed",
        errors: validationErrors,
      });
      return;
    }

    // Check if email already exists
    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
      isDeleted: false,
    });

    if (existingUser) {
      res.status(400).json({
        message: "Validation failed",
        errors: { email: "Email already exists" },
      });
      return;
    }

    // Validate roles if provided
    if (roles.length > 0) {
      const validRoles = await Role.find({
        _id: { $in: roles },
        isDeleted: false,
      });

      if (validRoles.length !== roles.length) {
        res.status(400).json({
          message: "Validation failed",
          errors: { roles: "One or more roles are invalid or deleted" },
        });
        return;
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hashedPassword,
      roles: roles,
      hobbies: hobbies.map((hobby: string) => hobby.trim()),
      status: status || "Active",
    });

    // Populate roles before returning
    const populatedUser = await User.findById(user._id).populate({
      path: "roles",
      select: "name status",
    });

    res.status(201).json(populatedUser);
  } catch (error: any) {
    console.error("Create user error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};


export const getUsers = async (req: Request, res: Response): Promise<void> => {
  try {
    const queryParams: UserQueryParams = {
      page: Number(req.query.page) || 1,
      limit: Number(req.query.limit) || 4,
      search: (req.query.search as string) || "",
      sortBy: (req.query.sortBy as string) || "createdAt",
      order: req.query.order === "asc" ? "asc" : "desc",
      status: (req.query.status as string) || "",
    };

    const result = await getUsersWithPagination(queryParams);

    res.json(result);
  } catch (error: any) {
    console.error("Get users error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// GET SINGLE USER
export const getUserById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const id = req.params.id;
    if (!id){
      res.status(400).json({message : "User ID is required"});
      return;
    }

    const user = (await User.findById(id).populate({
      path: "roles",
      select: "name status permissions",
    }));

    if (!user || user.isDeleted) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    res.json(user);
  } catch (error: any) {
    console.error("Get user by ID error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

// UPDATE USER
export const updateUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const { name, roles, hobbies, status } = req.body;

    // Validate input
    const validationErrors = validateUserData(req.body, true);

    if (Object.keys(validationErrors).length > 0) {
      res.status(400).json({
        message: "Validation failed",
        errors: validationErrors,
      });
      return;
    }

    const user = await User.findById(req.params.id);

    if (!user || user.isDeleted) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    // Validate roles if provided
    if (roles !== undefined) {
      if (roles.length > 0) {
        const validRoles = await Role.find({
          _id: { $in: roles },
          isDeleted: false,
        });

        if (validRoles.length !== roles.length) {
          res.status(400).json({
            message: "Validation failed",
            errors: { roles: "One or more roles are invalid or deleted" },
          });
          return;
        }
      }
      user.roles = roles as any;
    }

    // Update other fields if provided
    if (name) user.name = name.trim();
    if (hobbies !== undefined)
      user.hobbies = hobbies.map((hobby: string) => hobby.trim());
    if (status) user.status = status;

    await user.save();

    // Populate roles before returning
    const populatedUser = await User.findById(user._id).populate({
      path: "roles",
      select: "name status",
    });

    res.json(populatedUser);
  } catch (error: any) {
    console.error("Update user error:", error);
    res.status(500).json({
      message: "Server error",
      error: error.message,
    });
  }
};

// DELETE USER
export const deleteUser = async (
  req: Request,
  res: Response,
): Promise<void> => {
  try {
    const user = await User.findById(req.params.id);

    if (!user || user.isDeleted) {
      res.status(404).json({ message: "User not found" });
      return;
    }

    user.isDeleted = true;
    user.deletedAt = new Date();
    user.status = "Inactive";
    await user.save();

    res.json({ message: "User deleted successfully" });
  } catch (error: any) {
    console.error("Delete user error:", error);
    res.status(500).json({ message: "Server error" });
  }
};
