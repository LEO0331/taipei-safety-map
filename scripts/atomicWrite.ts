import { randomUUID } from 'node:crypto';
import { rename, writeFile, rm } from 'node:fs/promises';
/** Atomic per-file publication, not a multi-file filesystem transaction. */
export async function atomicWrite(path: string, content: string | Uint8Array, publish = rename) {
  const temporary = path + '.' + randomUUID() + '.tmp';
  try {
    await writeFile(temporary, content, {flag:'wx'});
    await publish(temporary, path);
  } finally { await rm(temporary,{force:true}); }
}
