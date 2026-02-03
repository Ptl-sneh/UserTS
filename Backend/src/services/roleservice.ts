import mongoose from 'mongoose';
import { roleModel as Role } from '../model/Role.model.ts';
import type { PipelineStage } from 'mongoose';

export interface RoleQueryParams {
  page: number;
  limit: number;
  search: string;
  sortBy: string;
  order: 'asc' | 'desc';
  status: string;
}

export interface PaginatedRoleResult {
  roles: any[];
  total: number;
  page: number;
  totalPages: number;
}

export interface ValidationErrors {
  [key: string]: string;
}

export const validateRoleData = (data: any, isUpdate = false): ValidationErrors => {
  const errors: ValidationErrors = {};

  // Name validation
  if (!data.name || data.name.trim().length === 0) {
    errors.name = "Role name is required";
  } else if (data.name.trim().length < 2) {
    errors.name = "Role name must be at least 2 characters long";
  } else if (data.name.trim().length > 50) {
    errors.name = "Role name must not exceed 50 characters";
  }

  // Permissions validation
  if (data.permissions !== undefined) {
    if (!Array.isArray(data.permissions)) {
      errors.permissions = "Permissions must be an array";
    } else {
      const invalidIds = data.permissions.filter(
        (id: string) => !mongoose.Types.ObjectId.isValid(id)
      );
      if (invalidIds.length > 0) {
        errors.permissions = "Invalid permission ID(s) provided";
      }
    }
  }

  // Status validation
  if (data.status && !["Active", "Inactive"].includes(data.status)) {
    errors.status = "Status must be either Active or Inactive";
  }

  return errors;
};

// Get roles with pagination
export const getRolesWithPagination = async (
  params: RoleQueryParams
): Promise<PaginatedRoleResult> => {
  const { page, limit, search, sortBy, order, status } = params;
  const skip = (page - 1) * limit;
  const sortOrder = order === 'asc' ? 1 : -1;

  // Build match conditions
  const matchConditions: any = {
    isDeleted: false,
  };

  // Add search condition
  if (search) {
    matchConditions.name = { $regex: search, $options: 'i' };
  }

  // Add status filter if provided
  if (status && status.toLowerCase() !== 'all') {
    matchConditions.status = status;
  }

  // Aggregation pipeline
  const pipeline: PipelineStage[] = [
    {
      $match: matchConditions,
    },
    {
      $lookup: {
        from: 'modules',
        localField: 'permissions',
        foreignField: '_id',
        as: 'permissionDetails',
      },
    },
    {
      $sort: { [sortBy]: sortOrder } as any,
    },
    {
      $facet: {
        paginatedResults: [
          { $skip: skip },
          { $limit: limit },
          {
            $addFields: {
              permissions: '$permissionDetails',
            },
          },
          {
            $project: {
              permissionDetails: 0,
            },
          },
        ],
        totalCount: [
          {
            $count: 'count',
          },
        ],
      },
    },
    {
      $project: {
        roles: '$paginatedResults',
        total: {
          $ifNull: [{ $arrayElemAt: ['$totalCount.count', 0] }, 0],
        },
      },
    },
  ];

  const result = await Role.aggregate(pipeline);

  const aggregationResult = result[0] || { roles: [], total: 0 };
  const roles = aggregationResult.roles || [];
  const total = aggregationResult.total || 0;

  return {
    roles,
    total,
    page,
    totalPages: Math.ceil(total / limit),
  };
};