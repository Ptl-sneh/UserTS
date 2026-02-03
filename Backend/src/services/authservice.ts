import { Types } from "mongoose";
import { userModel as User } from "../model/User.model.ts";

/* Types */
export interface AggregatedPermission {
  moduleName: string;
  actions: string[];
}

export interface UserAuthorization {
  roles: string[];
  permissions: AggregatedPermission[];
}

/* Service function */
export async function getUserAuthorization(
  userId: Types.ObjectId
): Promise<UserAuthorization> {
  const userPermissions = await User.aggregate([
    { $match: { _id: userId } },

    { $unwind: { path: "$roles", preserveNullAndEmptyArrays: true } },

    {
      $lookup: {
        from: "roles",
        localField: "roles",
        foreignField: "_id",
        as: "roleDetails",
      },
    },

    { $unwind: { path: "$roleDetails", preserveNullAndEmptyArrays: true } },

    {
      $match: {
        "roleDetails.status": "Active",
        "roleDetails.isDeleted": false,
      },
    },

    {
      $unwind: {
        path: "$roleDetails.permissions",
        preserveNullAndEmptyArrays: true,
      },
    },

    {
      $lookup: {
        from: "modules",
        localField: "roleDetails.permissions",
        foreignField: "_id",
        as: "moduleDetails",
      },
    },

    { $unwind: { path: "$moduleDetails", preserveNullAndEmptyArrays: true } },

    { $match: { "moduleDetails.isActive": true } },

    {
      $group: {
        _id: {
          userId: "$_id",
          moduleName: "$moduleDetails.moduleName",
        },
        actions: { $addToSet: "$moduleDetails.action" },
        roleNames: { $addToSet: "$roleDetails.name" },
      },
    },

    {
      $group: {
        _id: "$_id.userId",
        modules: {
          $push: {
            moduleName: "$_id.moduleName",
            actions: "$actions",
          },
        },
        roleNames: { $first: "$roleNames" },
      },
    },
  ]);

  console.log(userPermissions);

  /* Normalize output */
  if (!userPermissions.length) {
    return { roles: [], permissions: [] };
  }

  const data = userPermissions[0];

  return {
    roles: data.roleNames.filter(Boolean),
    permissions: data.modules.map((m: any) => ({
      moduleName: m.moduleName,
      actions: m.actions.flat().filter(Boolean),
    })),
  };
}