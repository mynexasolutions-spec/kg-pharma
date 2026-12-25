-- Deleting an account also deletes its reviews, and that runs as Supabase's own auth role,
-- which may not touch products. Run the rating update with the owner's rights instead.
alter function refresh_rating() security definer;
