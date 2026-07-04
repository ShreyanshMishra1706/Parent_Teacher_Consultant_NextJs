"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"

export default function ParentDashboard() {
  const [students, setStudents] = useState<any[]>([])
  const [mappingData, setMappingData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchChildren = async () => {
      const { data: userData } = await supabase.auth.getUser()
      const user = userData.user

      if (!user) return

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("email, phone, name")
        .eq("id", user.id)
        .single()

      if (profileError) {
        alert(profileError.message)
        return
      }

      const { data: studentData, error } = await supabase
        .from("students")
        .select("*")
        .or(
          `parent_email.eq.${profile.email},parent_phone.eq.${profile.phone}`
        )

      if (error) {
        alert(error.message)
        return
      }

      setStudents(studentData || [])

      if (!studentData || studentData.length === 0) {
        setLoading(false)
        return
      }

      const studentIds = studentData.map((s) => s.id)

      const { data: mapping } = await supabase
        .from("student_teacher_subject")
        .select("*")
        .in("student_id", studentIds)

      if (!mapping) {
        setLoading(false)
        return
      }

      const teacherIds = mapping.map((m) => m.teacher_id)

      const { data: teachers } = await supabase
        .from("profiles")
        .select("id, name")
        .in("id", teacherIds)

      const finalData = mapping.map((m) => ({
        ...m,
        teacher_name:
          teachers?.find((t) => t.id === m.teacher_id)?.name
      }))

      setMappingData(finalData)

      setLoading(false)
    }

    fetchChildren()
  }, [])

  return (
    <div className="p-6 bg-gradient-to-r from-slate-900 to-slate-700 h-screen">
      <h1 className="text-2xl font-bold">Parent Dashboard</h1>

      {loading ? (
        <p className="mt-4">Loading...</p>
      ) : students.length === 0 ? (
        <p className="mt-4">No children found</p>
      ) : (
        <div className="mt-4">
          {students.map((student) => {
            const studentMappings = mappingData.filter(
              (m) => m.student_id === student.id
            )

            return (
              <div
                key={student.id}
                className="border p-3 rounded mb-3 bg-white text-black"
              >
                <p><strong>Name:</strong> {student.name}</p>
                <p><strong>Class:</strong> {student.class}</p>
                <p><strong>Parent Email:</strong> {student.parent_email}</p>
                <p><strong>Parent Phone:</strong> {student.parent_phone}</p>

                {/* 🔥 GROUPED UI */}
                <div className="mt-3">
                  <p className="font-semibold">Teachers & Subjects:</p>

                  {studentMappings.length === 0 ? (
                    <p className="text-gray-500 text-sm">
                      No teachers assigned
                    </p>
                  ) : (
                    (() => {
                      const grouped: Record<string, string[]> = {}

                      studentMappings.forEach((m) => {
                        if (!grouped[m.teacher_name]) {
                          grouped[m.teacher_name] = []
                        }
                        grouped[m.teacher_name].push(m.subject_name)
                      })

                      return Object.entries(grouped).map(
                        ([teacher, subjects]) => (
                          <div
                            key={teacher}
                            className="mt-2 border-b pb-2"
                          >
                            <p className="font-semibold">{teacher}</p>

                            <ul className="ml-4 list-disc text-sm">
                              {subjects.map((sub, i) => (
                                <li key={i}>{sub}</li>
                              ))}
                            </ul>
                          </div>
                        )
                      )
                    })()
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}





















// "use client"

// import { useEffect, useState } from "react"
// import { supabase } from "@/lib/supabaseClient"

// export default function ParentDashboard() {
//   const [students, setStudents] = useState<any[]>([])
//   const [mappingData, setMappingData] = useState<any[]>([])
//   const [loading, setLoading] = useState(true)

//   useEffect(() => {
//     const fetchChildren = async () => {
//       // 1. Get logged-in user
//       const { data: userData } = await supabase.auth.getUser()
//       const user = userData.user

//       if (!user) return

//       // 2. Get parent profile
//       const { data: profile, error: profileError } = await supabase
//         .from("profiles")
//         .select("email, phone, name")
//         .eq("id", user.id)
//         .single()

//       if (profileError) {
//         alert(profileError.message)
//         return
//       }

//       // 3. Fetch students
//       const { data: studentData, error } = await supabase
//         .from("students")
//         .select("*")
//         .or(
//           `parent_email.eq.${profile.email},parent_phone.eq.${profile.phone}`
//         )

//       if (error) {
//         alert(error.message)
//         return
//       }

//       setStudents(studentData || [])

//       // 🔥 NEW PART STARTS HERE

//       if (!studentData || studentData.length === 0) {
//         setLoading(false)
//         return
//       }

//       const studentIds = studentData.map((s) => s.id)

//       // 4. Get mapping
//       const { data: mapping } = await supabase
//         .from("student_teacher_subject")
//         .select("*")
//         .in("student_id", studentIds)

//       if (!mapping) {
//         setLoading(false)
//         return
//       }

//       // 5. Get teachers
//       const teacherIds = mapping.map((m) => m.teacher_id)

//       const { data: teachers } = await supabase
//         .from("profiles")
//         .select("id, name")
//         .in("id", teacherIds)

//       // 6. Merge
//       const finalData = mapping.map((m) => ({
//         ...m,
//         teacher_name:
//           teachers?.find((t) => t.id === m.teacher_id)?.name
//       }))

//       setMappingData(finalData)

//       // 🔥 NEW PART ENDS HERE

//       setLoading(false)
//     }

//     fetchChildren()
//   }, [])

//   return (
//     <div className="p-6 bg-gradient-to-r from-slate-900 to-slate-700 h-screen">
//       <h1 className="text-2xl font-bold">Parent Dashboard</h1>

//       {loading ? (
//         <p className="mt-4">Loading...</p>
//       ) : students.length === 0 ? (
//         <p className="mt-4">No children found</p>
//       ) : (
//         <div className="mt-4">
//           {students.map((student) => {
//             const studentMappings = mappingData.filter(
//               (m) => m.student_id === student.id
//             )

//             return (
//               <div
//                 key={student.id}
//                 className="border p-3 rounded mb-3 bg-white text-black"
//               >
//                 <p><strong>Name:</strong> {student.name}</p>
//                 <p><strong>Class:</strong> {student.class}</p>
//                 <p><strong>Parent Email:</strong> {student.parent_email}</p>
//                 <p><strong>Parent Phone:</strong> {student.parent_phone}</p>

//                 {/* 🔥 NEW UI */}
//                 <div className="mt-3">
//                   <p className="font-semibold">Teachers & Subjects:</p>

//                   {studentMappings.length === 0 ? (
//                     <p className="text-gray-500 text-sm">
//                       No teachers assigned
//                     </p>
//                   ) : (
//                     studentMappings.map((m) => (
//                       <div
//                         key={m.id}
//                         className="flex justify-between border-b py-1 text-sm"
//                       >
//                         <span>{m.teacher_name}</span>
//                         <span>{m.subject_name}</span>
//                       </div>
//                     ))
//                   )}
//                 </div>
//               </div>
//             )
//           })}
//         </div>
//       )}
//     </div>
//   )
// }



















// change this so we can show teacher and subject mapping for each student in parent dashboard
                    // studentMappings.map((m) => (
                    //   <div
                    //     key={m.id}
                    //     className="flex justify-between border-b py-1 text-sm"
                    //   >
                    //     <span>{m.teacher_name}</span>
                    //     <span>{m.subject_name}</span>
                    //   </div>
                    // ))