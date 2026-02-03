import mongoose from 'mongoose'
import { roleModel as Role } from '../model/Role.model.ts';
import type { PipelineStage } from 'mongoose';

export interface RolequeryParams {
    page : number;
    limit : number;
    search : string;
    sortby : string;
    order : 'asc' | 'desc';
    status : string;
}

export interface PaginatedRoleResult {
    roles : any[];
    total : number;
    page : number;
    totalPages : number;
}

export interface validationErrors{
    [key: string] : string;
}

export const validateRoleData = (data : any, isUpdate = false) : validationErrors => {
    const errors : validationErrors = {};

    if(!data.rolename || data.rolename.trim().length === 0){
        errors.rolename = "Role name is required";
    }

    if (Array.isArray(data.permissions)){
        errors.permissions = "Permissions must be an array";
    }

    

    return errors;
}