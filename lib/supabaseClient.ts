// lib/supabaseClient.ts
// Este cliente es para usar en Client Components (componentes con 'use client')
import { createClientComponentClient } from "@supabase/auth-helpers-nextjs"

export const supabase = createClientComponentClient()
