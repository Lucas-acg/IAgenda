ALTER TABLE public.entries ADD COLUMN mood smallint CHECK (mood BETWEEN 1 AND 5), ADD COLUMN activities text[];
ALTER TABLE public.preferences ADD COLUMN high_contrast boolean NOT NULL DEFAULT false, ADD COLUMN readable_text boolean NOT NULL DEFAULT false, ADD COLUMN strong_focus boolean NOT NULL DEFAULT false;
DO $$ DECLARE definition text; BEGIN
SELECT pg_get_functiondef(oid) INTO definition FROM pg_proc WHERE proname='save_iagenda_data' AND pronamespace='public'::regnamespace;
IF definition IS NULL THEN RAISE EXCEPTION 'Save function missing'; END IF;
definition := replace(definition, 'IF jsonb_typeof(payload->''appointments'')', 'UPDATE public.preferences SET high_contrast=COALESCE((p->>''highContrast'')::boolean,false), readable_text=COALESCE((p->>''readableText'')::boolean,false), strong_focus=COALESCE((p->>''strongFocus'')::boolean,false) WHERE user_id=owner; IF jsonb_typeof(payload->''appointments'')');
EXECUTE definition;
END $$;