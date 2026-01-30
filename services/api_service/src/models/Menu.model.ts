import mongoose, { Schema, Document } from 'mongoose';

export interface IMenu extends Document {
    key: string;
    label: string;
    icon?: string;
    path?: string;
    order: number;
    roles: string[]; // Array of role codes
    children?: IMenu[];
    createdAt: Date;
    updatedAt: Date;
}

const menuSchema = new Schema<IMenu>(
    {
        key: {
            type: String,
            required: true,
            unique: true,
            trim: true,
        },
        label: {
            type: String,
            required: true,
        },
        icon: {
            type: String,
        },
        path: {
            type: String,
        },
        order: {
            type: Number,
            default: 0,
        },
        roles: {
            type: [String],
            default: [],
            index: true,
        },
        children: [
            {
                key: { type: String, required: true },
                label: { type: String, required: true },
                icon: String,
                path: String,
                roles: [String],
            },
        ],
    },
    {
        timestamps: true,
    }
);

export const Menu = mongoose.model<IMenu>('Menu', menuSchema);
