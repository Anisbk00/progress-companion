-- ============================================================
-- Food Search: Return localized names (name_fr, name_ar) in RPC output
-- Date: 2026-08-15
--
-- Problem:
--   search_foods() RPC only returned the English `name` field.
--   Even though it used name_fr/name_ar for ranking, these columns
--   were never included in the JSON output, so the API's
--   resolveLocalizedName() always fell back to English.
--
-- Fix:
--   Add name_fr and name_ar to the outer SELECT of search_foods(),
--   so the API can return the correct localized display name.
--
-- Safety:
--   - Uses CREATE OR REPLACE FUNCTION (idempotent)
--   - No data changes
--   - No index changes
--   - Can be re-run safely
-- ============================================================

CREATE OR REPLACE FUNCTION search_foods(
  search_query text,
  search_limit integer DEFAULT 50,
  search_offset integer DEFAULT 0,
  search_user_id uuid DEFAULT NULL,
  exclude_supplements boolean DEFAULT false
)
RETURNS json
LANGUAGE plpgsql
STABLE
AS $$
DECLARE
  norm_query text;
  ts_q text;
  result_json json;
BEGIN
  -- Normalize: lowercase, remove diacritics, replace non-word chars with space
  norm_query := lower(regexp_replace(unaccent(coalesce(search_query, '')), '[^\w\s]', ' ', 'g'));
  norm_query := btrim(norm_query);

  -- Build tsquery with prefix matching using ' & ' separator
  IF norm_query != '' THEN
    SELECT string_agg(trim(token) || ':*', ' & ')
    INTO ts_q
    FROM regexp_split_to_table(norm_query, '\s+') AS token
    WHERE length(trim(token)) >= 1;

    IF ts_q IS NULL THEN ts_q := ''; END IF;
  ELSE
    ts_q := '';
  END IF;

  -- Build JSON result
  SELECT json_agg(row_to_json(t))
  INTO result_json
  FROM (
    SELECT
      -- Core fields
      id,
      user_id,
      name,
      name_fr,
      name_ar,
      brand,
      barcode,
      category,
      origin,
      verified,
      tags,
      aliases,

      -- Nutrition per 100g (global) or per serving (user)
      CASE WHEN is_global
        THEN calories_per_100g
        ELSE calories
      END AS calories,
      CASE WHEN is_global
        THEN protein_per_100g
        ELSE protein
      END AS protein,
      CASE WHEN is_global
        THEN carbs_per_100g
        ELSE carbs
      END AS carbs,
      CASE WHEN is_global
        THEN fats_per_100g
        ELSE fat
      END AS fat,
      CASE WHEN is_global
        THEN fiber_per_100g
        ELSE fiber
      END AS fiber,
      CASE WHEN is_global
        THEN sugar_per_100g
        ELSE sugar
      END AS sugar,
      CASE WHEN is_global
        THEN sodium_per_100g
        ELSE sodium
      END AS sodium,

      -- Serving info
      CASE WHEN is_global
        THEN typical_serving_grams
        ELSE serving_size
      END AS serving_size,
      CASE WHEN is_global THEN 'g' ELSE serving_unit END AS serving_unit,

      -- Source/metadata
      CASE WHEN is_global THEN 'global' ELSE 'manual' END AS source,
      is_global,

      -- Ranking signals (for client-side refinement if needed)
      CASE WHEN ts_q != '' THEN
        ts_rank(
          CASE WHEN is_global
            THEN to_tsvector('simple',
              coalesce(gf_name, '') || ' ' || coalesce(gf_name_en, '') || ' ' ||
              coalesce(gf_name_fr, '') || ' ' || coalesce(gf_name_ar, '') || ' ' ||
              coalesce(brand, '') || ' ' ||
              coalesce(category, '') || ' ' || coalesce(origin, '') || ' ' ||
              jsonb_aliases_to_text(gf_aliases))
            ELSE to_tsvector('simple',
              coalesce(name, '') || ' ' || coalesce(brand, '') || ' ' || coalesce(barcode, ''))
          END,
          to_tsquery('simple', ts_q)
        )
      ELSE 0 END AS search_rank,

      -- Exact name match (highest boost) — includes name_fr, name_ar
      CASE WHEN norm_query != '' AND (
        lower(unaccent(CASE WHEN is_global THEN coalesce(gf_name, '') ELSE coalesce(name, '') END)) = norm_query
        OR (is_global AND lower(unaccent(coalesce(gf_name_en, ''))) = norm_query)
        OR (is_global AND lower(unaccent(coalesce(gf_name_fr, ''))) = norm_query)
        OR (is_global AND lower(unaccent(coalesce(gf_name_ar, ''))) = norm_query)
      ) THEN true ELSE false END AS name_exact,

      -- Name prefix match — includes name_fr, name_ar
      CASE WHEN norm_query != '' AND (
        lower(unaccent(CASE WHEN is_global THEN coalesce(gf_name, '') ELSE coalesce(name, '') END)) LIKE norm_query || '%'
        OR (is_global AND lower(unaccent(coalesce(gf_name_en, ''))) LIKE norm_query || '%')
        OR (is_global AND lower(unaccent(coalesce(gf_name_fr, ''))) LIKE norm_query || '%')
        OR (is_global AND lower(unaccent(coalesce(gf_name_ar, ''))) LIKE norm_query || '%')
      ) THEN true ELSE false END AS name_prefix,

      -- Brand match signals
      CASE WHEN norm_query != '' AND lower(unaccent(coalesce(brand, ''))) = norm_query
        THEN true ELSE false END AS brand_exact,
      CASE WHEN norm_query != '' AND lower(unaccent(coalesce(brand, ''))) LIKE norm_query || '%'
        THEN true ELSE false END AS brand_prefix,

      -- Barcode exact match
      CASE WHEN search_query != '' AND coalesce(barcode, '') = search_query
        THEN true ELSE false END AS barcode_exact,

      -- Category match
      CASE WHEN norm_query != '' AND is_global AND lower(unaccent(coalesce(category, ''))) LIKE '%' || norm_query || '%'
        THEN true ELSE false END AS category_match,

      -- Alias match — check if any alias exactly matches or starts with the search query
      CASE WHEN norm_query != '' AND is_global AND EXISTS (
        SELECT 1 FROM jsonb_array_elements_text(coalesce(gf_aliases, '[]'::jsonb)) AS alias_val
        WHERE lower(unaccent(alias_val)) = norm_query
           OR lower(unaccent(alias_val)) LIKE norm_query || '%'
      ) THEN true ELSE false END AS alias_exact,

      -- All search tokens matched (union of name fields + aliases)
      CASE WHEN norm_query != '' AND ts_q != '' THEN
        (SELECT count(*)
         FROM regexp_split_to_table(norm_query, '\s+') AS token
         WHERE trim(token) != ''
         AND (
           lower(unaccent(
             CASE WHEN is_global
               THEN coalesce(gf_name, '') || ' ' || coalesce(gf_name_en, '') || ' ' ||
                    coalesce(gf_name_fr, '') || ' ' || coalesce(gf_name_ar, '')
               ELSE coalesce(name, '')
             END
           )) LIKE '%' || trim(token) || '%'
           OR lower(unaccent(coalesce(brand, ''))) LIKE '%' || trim(token) || '%'
           OR (is_global AND lower(unaccent(coalesce(category, ''))) LIKE '%' || trim(token) || '%')
           OR (is_global AND lower(unaccent(coalesce(origin, ''))) LIKE '%' || trim(token) || '%')
           OR (is_global AND EXISTS (
             SELECT 1 FROM jsonb_array_elements_text(coalesce(gf_aliases, '[]'::jsonb)) AS alias_val
             WHERE lower(unaccent(alias_val)) LIKE '%' || trim(token) || '%'
           ))
         )
        ) = (SELECT count(*) FROM regexp_split_to_table(norm_query, '\s+') AS token WHERE trim(token) != '')
      ELSE false END AS all_tokens_matched

    FROM (
      -- Global foods
      SELECT
        gf.id,
        NULL::uuid AS user_id,
        gf.name AS gf_name,
        gf.name_en AS gf_name_en,
        gf.name_fr AS gf_name_fr,
        gf.name_ar AS gf_name_ar,
        gf.name,
        gf.name_fr,
        gf.name_ar,
        gf.brand,
        gf.barcode,
        gf.calories_per_100g,
        gf.protein_per_100g,
        gf.carbs_per_100g,
        gf.fats_per_100g,
        gf.fiber_per_100g,
        gf.sugar_per_100g,
        gf.sodium_per_100g,
        gf.typical_serving_grams,
        'g'::text AS serving_unit,
        gf.verified,
        gf.category,
        gf.origin,
        gf.aliases AS gf_aliases,
        gf.aliases,
        '[]'::jsonb AS tags,
        NULL::numeric AS calories,
        NULL::numeric AS protein,
        NULL::numeric AS carbs,
        NULL::numeric AS fat,
        NULL::numeric AS fiber,
        NULL::numeric AS sugar,
        NULL::numeric AS sodium,
        NULL::numeric AS serving_size,
        true AS is_global
      FROM global_foods gf
      WHERE
        gf.status = 'active'
        AND (
          ts_q = ''
          OR to_tsvector('simple',
            coalesce(gf.name, '') || ' ' || coalesce(gf.name_en, '') || ' ' ||
            coalesce(gf.name_fr, '') || ' ' || coalesce(gf.name_ar, '') || ' ' ||
            coalesce(gf.brand, '') || ' ' ||
            coalesce(gf.category, '') || ' ' || coalesce(gf.origin, '') || ' ' ||
            jsonb_aliases_to_text(gf.aliases)
          ) @@ to_tsquery('simple', ts_q)
        )
        AND (NOT exclude_supplements OR coalesce(gf.category, '') !~* 'supplement|vitamin')

      UNION ALL

      -- User custom foods
      SELECT
        f.id,
        f.user_id,
        NULL::text AS gf_name,
        NULL::text AS gf_name_en,
        NULL::text AS gf_name_fr,
        NULL::text AS gf_name_ar,
        f.name,
        NULL::text AS name_fr,
        NULL::text AS name_ar,
        f.brand,
        f.barcode,
        NULL::numeric AS calories_per_100g,
        NULL::numeric AS protein_per_100g,
        NULL::numeric AS carbs_per_100g,
        NULL::numeric AS fats_per_100g,
        NULL::numeric AS fiber_per_100g,
        NULL::numeric AS sugar_per_100g,
        NULL::numeric AS sodium_per_100g,
        NULL::numeric AS typical_serving_grams,
        f.serving_unit,
        f.verified,
        NULL::text AS category,
        NULL::text AS origin,
        NULL::jsonb AS gf_aliases,
        NULL::jsonb AS aliases,
        '[]'::jsonb AS tags,
        f.calories,
        f.protein,
        f.carbs,
        f.fat,
        f.fiber,
        f.sugar,
        f.sodium,
        f.serving_size,
        false AS is_global
      FROM foods f
      WHERE
        f.status = 'active'
        AND (search_user_id IS NULL OR f.user_id = search_user_id)
        AND (
          ts_q = ''
          OR to_tsvector('simple',
            coalesce(f.name, '') || ' ' || coalesce(f.brand, '') || ' ' || coalesce(f.barcode, '')
          ) @@ to_tsquery('simple', ts_q)
        )
    ) combined

    -- Sort: alias match > barcode exact > name exact > name prefix > brand exact > brand prefix >
    --        all tokens matched > ts_rank > verified > manual > alphabetical
    ORDER BY
      alias_exact DESC,
      barcode_exact DESC,
      name_exact DESC,
      name_prefix DESC,
      brand_exact DESC,
      brand_prefix DESC,
      all_tokens_matched DESC,
      search_rank DESC NULLS LAST,
      verified DESC,
      CASE WHEN NOT is_global THEN 1 ELSE 0 END DESC,
      name ASC

    LIMIT search_limit
    OFFSET search_offset
  ) t;

  RETURN coalesce(result_json, '[]'::json);
END;
$$;

-- Re-grant execute permissions (required when replacing functions)
GRANT EXECUTE ON FUNCTION search_foods TO anon, authenticated;
