import { Role } from '../../../models/index.js';

export const list = () => Role.findAll({ attributes: ['id', 'nom'], order: [['id', 'ASC']] });
