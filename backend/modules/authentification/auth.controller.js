import * as authService from './auth.service.js';

export const login = async (req, res) => {
  const { token, user } = await authService.login(req.validated.body);
  res.cookie(authService.AUTH_COOKIE, token, authService.cookieOptionsFor(token));
  res.json({ user });
};

export const logout = async (req, res) => {
  await authService.logout(req.cookies?.[authService.AUTH_COOKIE]);
  res.clearCookie(authService.AUTH_COOKIE, authService.cookieOptions());
  res.status(204).end();
};

export const me = (req, res) => {
  res.json({ user: req.user });
};

export const changePassword = async (req, res) => {
  const { token, user } = await authService.changePassword(req.user.id, req.validated.body);
  res.cookie(authService.AUTH_COOKIE, token, authService.cookieOptionsFor(token));
  res.json({ user });
};
