import * as roleService from './role.service.js';

export const list = async (req, res) => {
  res.json(await roleService.list());
};
