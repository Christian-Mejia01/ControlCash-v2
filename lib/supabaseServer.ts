// lib/supabaseServer.ts
// Este cliente es para usar en Server Components, Server Actions y Route Handlers
import { createServerComponentClient } from "@supabase/auth-helpers-nextjs"
import { cookies } from "next/headers"

export const supabase = createServerComponentClient({ cookies })
