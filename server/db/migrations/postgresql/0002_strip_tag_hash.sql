-- Tag names were typed in freely, so some start with "#" ("#laravel"). The "#" is
-- added where a tag is shown, which made it "##laravel". The slug never had it.
UPDATE "tags"
SET "name" = btrim(regexp_replace("name", '^\s*#+', ''))
WHERE "name" ~ '^\s*#'
  AND btrim(regexp_replace("name", '^\s*#+', '')) <> '';
