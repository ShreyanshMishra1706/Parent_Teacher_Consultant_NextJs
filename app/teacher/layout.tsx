"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { supabase } from "@/lib/supabaseClient"

export default function TeacherLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const router = useRouter()
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const checkUser = async () => {
      const { data } = await supabase.auth.getUser()

      if (!data.user) {
        router.push("/login")
        return
      }

            // 🔥 Check role
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .single()

      if (profile?.role !== "teacher") {
        router.replace("/parent/dashboard") // 🚫 block access
        return
      }

      setLoading(false)
    }

    checkUser()
  }, [])

  if (loading) return <p>Loading...</p>

  return (
    <div>
      {/* Navbar */}
      <div className="bg-gradient-to-r from-slate-300 to-slate-500 text-white p-4 flex justify-between">
        <h1>Teacher Panel</h1>

        <button
          onClick={async () => {
            await supabase.auth.signOut()
            router.push("/login")
          }}
        >
          Logout
        </button>
      </div>

      {/* Page Content */}
      <div>{children}</div>
    </div>
  )
}