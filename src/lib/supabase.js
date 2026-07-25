import { createClient } from '@supabase/supabase-js'

const supabaseUrl = 'https://sxcmvhxsftqzdzlsleuc.supabase.co'
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InN4Y212aHhzZnRxemR6bHNsZXVjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5MjEyMDgsImV4cCI6MjEwMDQ5NzIwOH0.qKeUKmmoonEh_zoLxNNdQsfxwICUaegqNBtmWP47_G8'

export const supabase = createClient(supabaseUrl, supabaseAnonKey)
