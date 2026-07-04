"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"

export default function Login() {
  const router = useRouter()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleLogin = async () => {
    if (loading) return
    setLoading(true)

    // 1. Login
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    })

    if (error) {
      alert(error.message)
      setLoading(false)
      return
    }

    const user = data.user

    if (!user) {
      alert("User not found")
      setLoading(false)
      return
    }

    // 2. Get role from profiles
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single()

    if (profileError) {
      alert(profileError.message)
      setLoading(false)
      return
    }

    // 3. Redirect
    if (profile.role === "parent") {
      router.push("/parent/dashboard")
    } else {
      router.push("/teacher/dashboard")
    }

    setLoading(false)
  }

  return (
    <div className="flex justify-center items-center h-screen bg-gradient-to-r from-slate-400 to-amber-100">
      <div className="bg-white p-6 rounded-lg w-xl flex flex-col gap-4">

        <h1 className="text-xl font-bold text-center bg-gradient-to-r from-red-100 via-red-400 to-stone-500 text-white py-2 rounded">
          LOGIN
        </h1>

        <input
          placeholder="Email"
          className="border p-2 rounded text-black"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="border p-2 rounded text-black"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          className="bg-gradient-to-r from-red-100 via-red-400 to-stone-500 text-white py-2 rounded"
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="text-sm text-center text-amber-900">
          Don’t have an account?{" "}
          <span
            className="text-amber-700 cursor-pointer"
            onClick={() => router.push("/signup")}
          >
            Signup
          </span>
        </p>

      </div>
    </div>
  )
}