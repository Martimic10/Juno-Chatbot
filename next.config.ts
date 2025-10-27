import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    NEXT_PUBLIC_SUPABASE_URL: 'https://yrtmgzguvayiuhzxgufh.supabase.co',
    NEXT_PUBLIC_SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlydG1nemd1dmF5aXVoenhndWZoIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTk4NDIwODQsImV4cCI6MjA3NTQxODA4NH0.KGOCkVMVBE2xonA9eWm_ty0THEnfzCTzHaRUBDlMsZk',
  },
};

export default nextConfig;