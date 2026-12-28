/**
 * Her isteğin zaman damgasını, metodunu, yolunu, durum kodunu ve süresini yazar.
 * Kişisel veri ve token sızmaması için sorgu dizesi, başlıklar ve gövde yazılmaz.
 * @param {{ log: (line: string) => void }} output
 */
export function createLogger(output) {
  return (req, res, next) => {
    const startedAt = new Date();
    const path = req.originalUrl.split('?', 1)[0];
    // "close", istemci bağlantıyı yarıda kestiğinde de tetiklenir; böylece her istek kaydedilir.
    res.once('close', () => {
      const status = res.writableFinished ? res.statusCode : 'ABORTED';
      const duration = Date.now() - startedAt.getTime();
      output.log(`[${startedAt.toISOString()}] ${req.method} ${path} ${status} ${duration}ms`);
    });
    next();
  };
}
