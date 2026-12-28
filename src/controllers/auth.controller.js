export function createAuthController(authService) {
  return {
    async register(req, res) {
      res.status(201).json({ data: await authService.register(req.valid.body) });
    },
    async login(req, res) {
      res.json({ data: await authService.login(req.valid.body) });
    },
    me(req, res) {
      res.json({ data: req.user });
    },
  };
}
