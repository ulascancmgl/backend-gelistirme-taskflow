/** Katman kuralları: routes -> controllers -> services -> repositories. */
const layer = (name, from, to) => ({
  name,
  severity: 'error',
  from: { path: from },
  to: { path: to },
});

module.exports = {
  forbidden: [
    { name: 'no-circular', severity: 'error', from: {}, to: { circular: true } },
    layer('routes-skip-layers', '^src/routes/', '^src/(services|repositories|database)/'),
    layer('controllers-skip-layers', '^src/controllers/', '^src/(routes|repositories|database)/'),
    layer('services-know-http', '^src/services/', '^src/(routes|controllers|middleware)/|node_modules/express/'),
    layer(
      'repositories-only-data',
      '^src/repositories/',
      '^src/(routes|controllers|middleware|services)/',
    ),
  ],
  options: { doNotFollow: { path: 'node_modules' } },
};
