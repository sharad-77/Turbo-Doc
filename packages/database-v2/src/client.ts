import * as pg from 'pg';

const { Pool } = pg;

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 5_000,
});

export const query = <Result extends pg.QueryResultRow = pg.QueryResultRow>(
  text: string,
  values: unknown[] = []
) => pool.query<Result>(text, values);

pool.on('error', (err, client) => {
  // Log the error using your logger (e.g., Pino) if you have one set up
  console.error('Unexpected error on idle client', err);
});

export const closePool = async () => {
  try {
    await pool.end();
    console.log('Database pool closed cleanly.');
  } catch (err) {
    console.error('Error closing database pool', err);
  }
};

export async function pingDatabase(timeoutMs = 2000): Promise<boolean> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const boundedMs = Number.isFinite(timeoutMs) ? Math.max(100, Math.floor(timeoutMs)) : 2000;

  try {
    return await Promise.race([
      (async () => {
        const client = await pool.connect();
        try {
          await client.query('BEGIN');
          await client.query(`SET LOCAL statement_timeout = ${boundedMs}`);
          await client.query('SELECT 1');
          await client.query('COMMIT');
          return true;
        } catch (err) {
          await client.query('ROLLBACK').catch(() => {});
          throw err;
        } finally {
          client.release();
        }
      })(),
      new Promise<false>(resolve => {
        timer = setTimeout(() => resolve(false), boundedMs);
      }),
    ]);
  } catch {
    return false;
  } finally {
    if (timer) clearTimeout(timer);
  }
}
