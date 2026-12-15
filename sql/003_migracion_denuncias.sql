BEGIN;

ALTER TABLE denuncias
    ALTER COLUMN imagen_id SET NOT NULL,
    ALTER COLUMN motivo_id SET NOT NULL,
    ALTER COLUMN justificacion SET NOT NULL,
    ALTER COLUMN estado SET NOT NULL,
    ALTER COLUMN fecha SET NOT NULL;

ALTER TABLE denuncias
    DROP COLUMN IF EXISTS publicacion_id,
    DROP COLUMN IF EXISTS motivo;

ALTER TABLE denuncias
    ADD CONSTRAINT chk_denuncia_estado
        CHECK (
            estado IN ('pendiente', 'aceptada', 'desestimada')
        ),
    ADD CONSTRAINT chk_denuncia_justificacion
        CHECK (
            CHAR_LENGTH(TRIM(justificacion)) > 0
        );

COMMIT;