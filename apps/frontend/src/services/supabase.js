import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://qywwxghiiybindjbuqhr.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF5d3d4Z2hpaXliaW5kamJ1cWhyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzMyMzQ2NzksImV4cCI6MjA4ODgxMDY3OX0.vHM3eCJwiz1C4vx1cfxaGW_M5Ykazq1jvEWSMuc2H5g';

export const supabase = createClient(supabaseUrl, supabaseKey);
