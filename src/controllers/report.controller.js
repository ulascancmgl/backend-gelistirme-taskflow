export function createReportController(reportService) {
  return {
    completed(req, res) {
      res.json({ data: reportService.countByStatus('completed') });
    },
    pending(req, res) {
      res.json({ data: reportService.countByStatus('pending') });
    },
    summary(req, res) {
      res.json({ data: reportService.summary() });
    },
  };
}
