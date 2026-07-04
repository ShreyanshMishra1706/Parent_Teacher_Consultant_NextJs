"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useRouter } from "next/navigation"

export default function TeacherDashboard() {
  const [profile, setProfile] = useState<any>(null)
  const router = useRouter()

  const [studentName, setStudentName] = useState("")
  const [studentClass, setStudentClass] = useState("")
  const [parentEmail, setParentEmail] = useState("")
  const [parentPhone, setParentPhone] = useState("")
  const [studentsList, setStudentsList] = useState<any[]>([])

  {/* 🔥 show subject popup states */}

  const [mappingData, setMappingData] = useState<any[]>([])
  const [activeStudent, setActiveStudent] = useState<string | null>(null)

  
  useEffect(() => {
    const fetchData = async () => {
      // 1. Get logged-in user
      const { data } = await supabase.auth.getUser()

      if (!data.user) return

      // 2. Get profile
      const { data: profileData } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .single()

      setProfile(profileData)
    }

    fetchData()
  }, [])

const showStudentList = async () => {
  let { data: students, error } = await supabase
    .from("students")
    .select("*")

  if (error) {
    alert(error.message)
  } else {
    setStudentsList(students || []) // ✅ use students
  }
}
useEffect(() => {
  showStudentList()
}, [])

  






  //add form

  const handleAddStudent = async () => {
  
    // 1. Check if already exists
  const { data: existingStudent } = await supabase
    .from("students")
    .select("*")
    .eq("name", studentName)
    .eq("class", studentClass)
    .eq("parent_phone", parentPhone)
    .single()

  if (existingStudent) {
    alert("Student already exists!")
    return
  }  
  
  //add form
  const { data: userData } = await supabase.auth.getUser()
  const teacherId = userData.user?.id

  if (!teacherId) {
    alert("Not logged in")
    return
  }

  const { error } = await supabase.from("students").insert([
    {
      name: studentName,
      class: studentClass,
      parent_email: parentEmail,
      parent_phone: parentPhone,
      created_by: teacherId
    }
  ])

  if (error) {
    alert(error.message)
  } else {
    alert("Student added successfully!")
  }
  await showStudentList()
}
{/* 🔥 show subject popup logic */}
{/* 🔥 IMPORTANT: make sure relation exists in Supabase  teacher_id → profiles.id */}
const openMappingPopup = async (studentId: string) => {
  setActiveStudent(studentId)

  const { data, error } = await supabase
    .from("student_teacher_subject")
    .select(`
      id,
      subject_name,
      teacher_id,
      profiles(name)
    `)
    .eq("student_id", studentId)

  if (error) {
    alert(error.message)
  } else {
    setMappingData(data || [])
  }
}

{/*delete subject */} 

const handleDelete = async (id: string) => {
  const { error } = await supabase
    .from("student_teacher_subject")
    .delete()
    .eq("id", id)

  if (error) {
    alert(error.message)
  } else {
    alert("Deleted!")

    // refresh
    setMappingData((prev) => prev.filter((item) => item.id !== id))
  }
}

{/* 🔥 close popup 
const closeMappingPopup = () => {
  setActiveStudent(null)
  setMappingData([])
}
*/}

  return (
    <div className="p-6 bg-gradient-to-r from-slate-900 to-slate-700 h-screen">
      <h1 className="text-2xl font-bold">Teacher Dashboard</h1>

      <div className="mt-4">
        <p>Name: {profile?.name}</p>
        <p>Email: {profile?.email}</p>
        <p>Role: {profile?.role}</p>
      </div>

{studentsList.map((student) => (
  <div
    key={student.id}
    className="border p-3 mt-3 rounded  flex justify-between items-center"
  >
    {/* Left: Student Info */}
    <div>
      <p><strong>Name:</strong> {student.name}</p>
      <p><strong>Class:</strong> {student.class}</p>
      <p><strong>Email:</strong> {student.parent_email}</p>
      <p><strong>Phone:</strong> {student.parent_phone}</p>
    </div>

    {/* Right: Map Button */}
    <button
      onClick={() => router.push(`/teacher/map/${student.id}`)}
      className="bg-gradient-to-r from-red-100 via-red-400 to-stone-500 text-white px-4 py-2 rounded"
    >
      Map
    </button>

    {/* Right: show Map subjects Button */}
    <button
      onClick={() => openMappingPopup(student.id)}
      className="bg-gradient-to-r from-red-100 via-red-400 to-stone-500 text-white px-3 py-1 rounded ml-2"
    >
      View Subjects
    </button>
  </div>
))}







{/* // later remove form part and add in components */}
      <div className="mt-6 p-4 border rounded bg-gradient-to-r from-slate-900 to-slate-700">
  <h2 className="text-lg font-semibold mb-3">Add Student</h2>

  <input
    placeholder="Student Name"
    className="border p-2 rounded w-full mb-2"
    onChange={(e) => setStudentName(e.target.value)}
  />

  <input
    placeholder="Class"
    className="border p-2 rounded w-full mb-2"
    onChange={(e) => setStudentClass(e.target.value)}
  />

  <input
    placeholder="Parent Email"
    className="border p-2 rounded w-full mb-2"
    onChange={(e) => setParentEmail(e.target.value)}
  />

  <input
    placeholder="Parent Phone"
    className="border p-2 rounded w-full mb-2"
    onChange={(e) => setParentPhone(e.target.value)}
  />

  <button
    onClick={handleAddStudent}
    className="bg-gradient-to-r from-red-100 via-red-400 to-stone-500 text-white px-4 py-2 rounded-xl "
  >
    Add Student
  </button>
</div>



{/* pop up ui */}


{activeStudent && (
  <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
    <div className="bg-gradient-to-r from-slate-400 to-slate-600 p-6 rounded w-[500px]">
      <h2 className="text-lg font-bold mb-4">
        Mapped Subjects
      </h2>

      {mappingData.length === 0 ? (
        <p>No mapping found</p>
      ) : (
        mappingData.map((item) => (
          <div
            key={item.id}
            className="flex justify-between items-center border-b py-2"
          >
            <div>
              <p><strong>Teacher:</strong> {item.profiles?.name}</p>
              <p><strong>Subject:</strong> {item.subject_name}</p>
            </div>

            <button
              onClick={() => handleDelete(item.id)}
              className="bg-red-600 text-white px-3 py-1 rounded"
            >
              Delete
            </button>
          </div>
        ))
      )}

      <button
        onClick={() => setActiveStudent(null)}
        className="mt-4 bg-gray-600 text-white px-4 py-2 rounded"
      >
        Close
      </button>
    </div>
  </div>
)}




    </div>
  )
}