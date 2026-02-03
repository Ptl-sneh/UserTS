import mongoose from "mongoose";
import { userModel as User } from "../model/User.model.ts";
import type { PipelineStage } from "mongoose";

/* Types */

export interface UserQueryParams {
  page: number;
  limit: number;
  search: string;
  sortBy: string;
  order: "asc" | "desc";
  status: string;
}

export interface PaginatedUsersResult {
  users: any[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ValidationErrors {
  [key: string]: string;
}

/* Validation Functions */

export const validateUserData = (
  data: any,
  isUpdate = false,
): ValidationErrors => {
  const errors: ValidationErrors = {};

  /* NAME VALIDATION */
  if (!data.name || data.name.trim().length === 0) {
    errors.name = "Username is required";
  } else if (data.name.trim().length < 2) {
    errors.name = "Username must be at least 2 characters long";
  } else if (data.name.trim().length > 50) {
    errors.name = "Username must not exceed 50 characters";
  }

  /* EMAIL VALIDATION */
  if (!isUpdate) {
    if (!data.email || data.email.trim().length === 0) {
      errors.email = "Email is required";
    } else {
      const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
      if (!emailRegex.test(data.email.trim())) {
        errors.email = "Please enter a valid email address";
      }
    }
  }

  /* PASSWORD VALIDATION */
  if (!isUpdate) {
    if (!data.password || data.password.length === 0) {
      errors.password = "Password is required";
    } else if (data.password.length < 6) {
      errors.password = "Password must be at least 6 characters long";
    } else if (data.password.length > 100) {
      errors.password = "Password must not exceed 100 characters";
    }
  }

  /* ROLES VALIDATION */
  if (data.roles !== undefined) {
    if (!Array.isArray(data.roles)) {
      errors.roles = "Roles must be an array";
    } else {
      const invalidRoleIds = data.roles.filter(
        (id: string) => !mongoose.Types.ObjectId.isValid(id),
      );
      if (invalidRoleIds.length > 0) {
        errors.roles = "Invalid role ID(s) provided";
      }
    }
  }

  /* HOBBIES VALIDATION */
  if (data.hobbies !== undefined) {
    if (!Array.isArray(data.hobbies)) {
      errors.hobbies = "Hobbies must be an array";
    } else {
      const invalidHobbies = data.hobbies.filter(
        (hobby: any) => typeof hobby !== "string" || hobby.trim().length === 0,
      );
      if (invalidHobbies.length > 0) {
        errors.hobbies = "All hobbies must be non-empty strings";
      }
    }
  }

  /* STATUS VALIDATION */
  if (data.status && !["Active", "Inactive"].includes(data.status)) {
    errors.status = "Status must be either Active or Inactive";
  }

  return errors;
};

/* Aggregation Functions */

export const getUsersWithPagination = async (
  params: UserQueryParams,
): Promise<PaginatedUsersResult> => {
  const { page, limit, search, sortBy, order, status } = params;
  const skip = (page - 1) * limit;
  const sortOrder = order === "asc" ? 1 : -1;

  // Build match conditions
  const matchConditions: any = {
    isDeleted: false,
  };

  // Add search condition
  if (search) {
    matchConditions.$or = [
      { name: { $regex: search, $options: "i" } },
      { email: { $regex: search, $options: "i" } },
    ];
  }

  // Add status filter if provided
  if (status && status.toLowerCase() !== "all") {
    matchConditions.status = status;
  }

  // Aggregation pipeline with proper typing
  const pipeline: PipelineStage[] = [
    // Stage 1: Match documents based on filters
    {
      $match: matchConditions,
    },
    // Stage 2: Lookup roles from roles collection
    {
      $lookup: {
        from: "roles",
        localField: "roles",
        foreignField: "_id",
        as: "roleDetails",
      },
    },
    // Stage 3: Sort documents
    {
      $sort: { [sortBy]: sortOrder } as any,
    },
    // Stage 4: Use facet to get both paginated results and total count
    {
      $facet: {
        paginatedResults: [
          { $skip: skip },
          { $limit: limit },
          // Add fields for easier frontend consumption
          {
            $addFields: {
              roles: "$roleDetails",
            },
          },
          {
            $project: {
              roleDetails: 0,
            },
          },
        ],
        totalCount: [
          {
            $count: "count",
          },
        ],
      },
    },
    // Stage 5: Reshape the output
    {
      $project: {
        users: "$paginatedResults",
        total: {
          $ifNull: [{ $arrayElemAt: ["$totalCount.count", 0] }, 0],
        },
      },
    },
  ];

  const result = await User.aggregate(pipeline);

  // Extract results from aggregation output
  const aggregationResult = result[0] || { users: [], total: 0 };
  const users = aggregationResult.users || [];
  const total = aggregationResult.total || 0;

  return {
    users,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};
