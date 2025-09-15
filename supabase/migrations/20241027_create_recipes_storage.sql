-- Create recipes storage bucket if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('recipes', 'recipes', true)
ON CONFLICT (id) DO NOTHING;

-- Set up storage policies for recipes bucket
-- Allow public read access
CREATE POLICY "Public read access for recipes" ON storage.objects
FOR SELECT USING (bucket_id = 'recipes');

-- Allow authenticated users to upload images
CREATE POLICY "Authenticated users can upload recipe images" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'recipes' AND auth.role() = 'authenticated');

-- Allow service role to upload images (for backend operations)
CREATE POLICY "Service role can upload recipe images" ON storage.objects
FOR INSERT WITH CHECK (bucket_id = 'recipes' AND auth.role() = 'service_role');

-- Allow service role to update images
CREATE POLICY "Service role can update recipe images" ON storage.objects
FOR UPDATE USING (bucket_id = 'recipes' AND auth.role() = 'service_role');

-- Allow service role to delete images
CREATE POLICY "Service role can delete recipe images" ON storage.objects
FOR DELETE USING (bucket_id = 'recipes' AND auth.role() = 'service_role');