import { userModel as User } from '../model/User.model.ts';
import { roleModel as Role } from '../model/Role.model.ts';
import { moduleModel as Module } from '../model/Module.model.ts';
import type { Request, Response, NextFunction } from 'express';


interface UserPermission {
    moduleName: string;
    actions: string[];
}

interface PermissionRequest extends Request {
    user?: {
        userId: string;
    };
    userPermissions?: UserPermission[];
}

/**
 * Get user permissions based on roles and modules
 */
export const getUserPermissions = async (userId: string): Promise<UserPermission[]> => {
    try {
        const user = await User.findById(userId).select("roles");
        if (!user || !user.roles?.length) return [];

        const roles = await Role.find({
            _id: { $in: user.roles },
            status: "Active",
            isDeleted: false,
        }).select("permissions");

        if (!roles.length) return [];

        const permissionIds = [
            ...new Set(
                roles.flatMap((role) => role.permissions || []).map((id) => id.toString())
            ),
        ];

        if (!permissionIds.length) return [];

        const modules = await Module.find({
            _id: { $in: permissionIds },
            isActive: true,
        }).select("moduleName actions");

        const permissionMap = new Map<string, Set<string>>();

        for (const mod of modules) {
            if (!permissionMap.has(mod.moduleName)) {
                permissionMap.set(mod.moduleName, new Set());
            }
            permissionMap.get(mod.moduleName).add(mod.actions);
        }

        return Array.from(permissionMap.entries()).map(
            ([moduleName, actions]) => ({
                moduleName,
                actions: Array.from(actions),
            })
        );
    } catch (error) {
        console.error("Error getting user permissions:", error);
        return [];
    }
};

/**
 * Middleware to check module-action permission
 * checks the user has the module 
 * module include the action or not
 */
export const checkPermission = (moduleName: string, action: string) => {
    return async (req: Request, res: Response, next: NextFunction) => {
        try {
            
            if (!req.user?.userId) {
                
                return res.status(401).json({ message: "User not authenticated" });
            }
            console.log(req.user.userId);

            const userPermissions = await getUserPermissions(req.user.userId);

            const allowed = userPermissions.some(
                (perm) =>
                    perm.moduleName === moduleName &&
                    perm.actions?.includes(action)
            );

            if (!allowed) {
                return res.status(403).json({
                    success: false,
                    message: `Access denied. You don't have ${action} permission for ${moduleName} module.`,
                    requiredPermission: { module: moduleName, action },
                });
            }

            req.userPermissions = userPermissions;
            next();
        } catch (error) {
            console.error("Permission middleware error:", error);
            return res.status(500).json({
                success: false,
                message: "Server error during permission verification",
            });
        }
    };
};
