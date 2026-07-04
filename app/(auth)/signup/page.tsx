"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"

export default function Signup() {
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [phone, setPhone] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState<"parent" | "teacher">("parent")
  const router = useRouter()

  const handleSignup = async () => {
    // 1. Create auth user
    const { data, error } = await supabase.auth.signUp({
      email,
      password
    })

    if (error) {
      alert(error.message)
      return // ✅ STOP here
    }

    const user = data?.user

    if (!user) {
      alert("User not created")
      return
    }

    // 2. Insert into profiles
    const { error: profileError } = await supabase
      .from("profiles")
      .insert([
        {
          id: user.id,
          password,
          name,
          email,
          phone,
          role
        }
      ])

    if (profileError) {
      alert(profileError.message)
      return
    }

    // alert("Signup successful! Please login.")
    // router.push("/login") // ✅ Redirect to login page after successful signup
    // router.push("/login?signup=success")

     // 🔥 KEY LOGIC
  if (data.session) {
    // User is already logged in
    if (role === "teacher") {
      router.push("/teacher/dashboard");
    } else {
      router.push("/parent/dashboard");
    }
  } else {
    // Email verification case
    alert("Check your email to verify account");
    router.push("/login?signup=success");
  }
 }

  // const session = supabase.auth.getSession()

  // if (session) {
  //   redirect("/dashboard")
  // }

  return (
    <div className="flex justify-center items-center h-screen  bg-gradient-to-r from-slate-400 to-amber-100">
      <div className="bg-white p-6 rounded-lg w-xl flex flex-col gap-3">

        <h1 className="text-xl font-bold text-center bg-gradient-to-r from-red-100 via-red-400 to-stone-500 text-white py-2 rounded">
          CREATE ACCOUNT
        </h1>

        <input
          placeholder="Name"
          className="border p-2 rounded text-black"
          onChange={(e) => setName(e.target.value)}
        />

        <input
          placeholder="Email"
          className="border p-2 rounded text-black"
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          placeholder="Phone"
          className="border p-2 rounded text-black"
          onChange={(e) => setPhone(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          className="border p-2 rounded text-black"
          onChange={(e) => setPassword(e.target.value)}
        />

        <select
          className="border p-2 rounded text-black"
          onChange={(e) => setRole(e.target.value as "parent" | "teacher")}
        >
          <option value="parent">Parent</option>
          <option value="teacher">Teacher</option>
        </select>

        <button
          onClick={handleSignup}
          className="bg-gradient-to-r from-red-100 via-red-400 to-stone-500 text-white py-2 rounded"
        >
          Sign Up
        </button>

          <p className="text-sm text-center text-amber-900">
          Don’t have an account?{" "}
          <span
            className="text-amber-700 cursor-pointer"
            onClick={() => router.push("/login")}
          >
            Login
          </span>
        </p>

      </div>
    </div>
  )
}