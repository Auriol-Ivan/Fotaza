BEGIN;

ALTER TABLE comentarios
    ALTER COLUMN imagen_id SET NOT NULL;

ALTER TABLE comentarios
    DROP COLUMN IF EXISTS publicacion_id;

COMMIT;