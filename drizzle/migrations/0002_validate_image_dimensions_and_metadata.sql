ALTER TABLE public.analyses ADD CONSTRAINT analyses_image_width_positive CHECK (image_width IS NULL OR image_width > 0) NOT VALID;
ALTER TABLE public.analyses ADD CONSTRAINT analyses_image_height_positive CHECK (image_height IS NULL OR image_height > 0) NOT VALID;
ALTER TABLE public.image_metadata ADD CONSTRAINT image_metadata_json_object CHECK (jsonb_typeof(metadata_json) = 'object') NOT VALID;
ALTER TABLE public.analyses VALIDATE CONSTRAINT analyses_image_width_positive;
ALTER TABLE public.analyses VALIDATE CONSTRAINT analyses_image_height_positive;
ALTER TABLE public.image_metadata VALIDATE CONSTRAINT image_metadata_json_object;