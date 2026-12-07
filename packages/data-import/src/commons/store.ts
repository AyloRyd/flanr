import type { Sql } from 'postgres';
import type { CommonsFile } from './metadata.ts';

/**
 * Commons files of a country's flags and coats of arms that are not in our copy yet or were
 * fetched too long ago. They are read from our copy of Wikidata, so this runs after it.
 */
export async function commonsFilesToFetch(
  sql: Sql,
  countryCode: string,
  refreshAfterDays: number,
): Promise<string[]> {
  const rows = await sql<{ name: string }[]>`
    SELECT DISTINCT file.name
    FROM cities c
    JOIN wikidata_entities w ON w.id = c.wikidata_id
    CROSS JOIN LATERAL (VALUES (w.flag_file), (w.coat_of_arms_file)) AS file(name)
    LEFT JOIN commons_files f ON f.name = file.name
    WHERE c.country_code = ${countryCode}
      AND c.in_source
      AND file.name IS NOT NULL
      AND (f.name IS NULL OR f.fetched_at < now() - make_interval(days => ${refreshAfterDays}))
    ORDER BY 1
  `;
  return rows.map((row) => row.name);
}

export async function saveCommonsFiles(sql: Sql, files: CommonsFile[]): Promise<void> {
  if (files.length === 0) return;
  const rows = files.map((file) => ({
    name: file.name,
    missing: file.missing,
    current_name: file.currentName,
    licence_code: file.licenceCode,
    licence_name: file.licenceName,
    licence_url: file.licenceUrl,
    author: file.author,
    attribution_required: file.attributionRequired,
    restrictions: file.restrictions,
    mime: file.mime,
    width: file.width,
    height: file.height,
  }));
  await sql`
    INSERT INTO commons_files (name, missing, current_name, licence_code, licence_name,
      licence_url, author, attribution_required, restrictions, mime, width, height, fetched_at)
    SELECT r.name, r.missing, r.current_name, r.licence_code, r.licence_name, r.licence_url,
           r.author, r.attribution_required,
           ARRAY(SELECT jsonb_array_elements_text(r.restrictions)), r.mime, r.width, r.height,
           now()
    FROM jsonb_to_recordset(${sql.json(rows as never)})
      AS r(name text, missing boolean, current_name text, licence_code text, licence_name text,
           licence_url text, author text, attribution_required boolean, restrictions jsonb,
           mime text, width integer, height integer)
    ON CONFLICT (name) DO UPDATE SET
      missing = excluded.missing, current_name = excluded.current_name,
      licence_code = excluded.licence_code, licence_name = excluded.licence_name,
      licence_url = excluded.licence_url, author = excluded.author,
      attribution_required = excluded.attribution_required, restrictions = excluded.restrictions,
      mime = excluded.mime, width = excluded.width, height = excluded.height,
      fetched_at = excluded.fetched_at
  `;
}
