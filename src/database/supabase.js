import { createClient } from '@supabase/supabase-js'

const supabaseUrl = "https://dmnktrphekovvebeblwb.supabase.co"
const supabaseAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRtbmt0cnBoZWtvdnZlYmVibHdiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4ODE1MjYsImV4cCI6MjA3NTQ1NzUyNn0.fjGLe_pyBIBWquyk7iHQqBzTqRWdhaM80eAFb8vaQ8Q"

export const supabase = createClient(supabaseUrl, supabaseAnonKey)