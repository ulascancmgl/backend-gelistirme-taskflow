import { mkdirSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';

/**
 * @typedef {{ users: object[], tasks: object[], nextIds: { users: number, tasks: number } }} Data
 */

/** @returns {Data} */
const emptyData = () => ({ users: [], tasks: [], nextIds: { users: 1, tasks: 1 } });

const isData = data =>
  Array.isArray(data?.users) &&
  Array.isArray(data.tasks) &&
  Number.isInteger(data.nextIds?.users) &&
  Number.isInteger(data.nextIds.tasks);

/**
 * Verileri tek bir JSON dosyasında tutar. Ayrı bir veritabanı sunucusu gerekmez.
 * Okuma ve yazma senkron olduğu için aynı süreçteki istekler birbirinin değişikliğini ezemez.
 */
export function createJsonStore(path) {
  /** @returns {Data} */
  function read() {
    let content;
    try {
      content = readFileSync(path, 'utf8');
    } catch (error) {
      if (error.code === 'ENOENT') return emptyData();
      throw error;
    }
    // Bozuk dosya boş kabul edilmez; aksi halde ilk kayıt tüm verinin üzerine yazardı.
    let data;
    try {
      data = JSON.parse(content);
    } catch (cause) {
      throw new Error(`Veri dosyası geçerli bir JSON değil: ${path}`, { cause });
    }
    if (!isData(data)) throw new Error(`Veri dosyasının yapısı beklenenden farklı: ${path}`);
    return data;
  }

  /** Önce geçici dosyaya yazıp adını değiştirir; yarıda kesilen bir yazma asıl dosyayı bozmaz. */
  function write(data) {
    mkdirSync(dirname(path), { recursive: true });
    const temporary = `${path}.${process.pid}.tmp`;
    writeFileSync(temporary, `${JSON.stringify(data, null, 2)}\n`, { mode: 0o600, flush: true });
    renameSync(temporary, path);
  }

  return {
    read,
    /**
     * Verinin güncel halini değiştirir ve kaydeder. change hata verirse hiçbir şey yazılmaz.
     * @template T
     * @param {(data: Data) => T} change
     * @returns {T}
     */
    update(change) {
      const data = read();
      const result = change(data);
      write(data);
      return result;
    },
  };
}
