import * as userService from './user.service.js';

export const list = async (req, res) => {
  res.json(await userService.list());
};

export const getById = async (req, res) => {
  res.json(await userService.getById(req.validated.params.id));
};

export const create = async (req, res) => {
  res.status(201).json(await userService.create(req.validated.body));
};

export const update = async (req, res) => {
  res.json(await userService.update(req.validated.params.id, req.validated.body, req.user.id));
};

export const resetPassword = async (req, res) => {
  await userService.resetPassword(req.validated.params.id, req.validated.body);
  res.status(204).end();
};

export const remove = async (req, res) => {
  await userService.remove(req.validated.params.id, req.user.id);
  res.status(204).end();
};
