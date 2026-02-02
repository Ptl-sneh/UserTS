import {Document} from 'mongoose';

export interface IModule extends Document{
    modulename : string,
    actions : string,
    status : string
}
