"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabaseClient"
import { useParams, useRouter } from "next/navigation"

type SelectedType = {
  teacher_id: string
  subject: string
}

export default function MapTeacherPage() {
  const { studentId } = useParams()
  const router = useRouter()

  const [teachers, setTeachers] = useState<any[]>([])
  const [teacherSubjects, setTeacherSubjects] = useState<Record<string, string[]>>({})
  const [selected, setSelected] = useState<SelectedType[]>([])

  const [activeTeacher, setActiveTeacher] = useState<any>(null)
  const [newSubject, setNewSubject] = useState("")
  const [tempSubjects, setTempSubjects] = useState<string[]>([])

  const [loading, setLoading] = useState(false)

  // 🔥 fetch teachers
  useEffect(() => {
    const fetchTeachers = async () => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, name")
        .eq("role", "teacher")

      if (error) {
        alert(error.message)
        return
      }

      setTeachers(data || [])
    }

    fetchTeachers()
  }, [])

  // 🔥 open popup
  const openPopup = (teacher: any) => {
    setActiveTeacher(teacher)
    setTempSubjects(teacherSubjects[teacher.id] || [])
  }

  // 🔥 add subject in popup
  const addTempSubject = () => {
    if (!newSubject.trim()) return

    if (tempSubjects.includes(newSubject)) {
      alert("Subject already added")
      return
    }

    setTempSubjects((prev) => [...prev, newSubject])
    setNewSubject("")
  }

  // 🔥 save subjects to teacher
  const saveSubjects = () => {
    setTeacherSubjects((prev) => ({
      ...prev,
      [activeTeacher.id]: tempSubjects
    }))

    setActiveTeacher(null)
  }

  // 🔥 checkbox select (NO STRING SPLIT NOW)
  const handleSelect = (teacherId: string, subject: string) => {
    const exists = selected.find(
      (item) =>
        item.teacher_id === teacherId && item.subject === subject
    )

    if (exists) {
      setSelected((prev) =>
        prev.filter(
          (item) =>
            !(item.teacher_id === teacherId && item.subject === subject)
        )
      )
    } else {
      setSelected((prev) => [
        ...prev,
        { teacher_id: teacherId, subject }
      ])
    }
  }

  // 🔥 save mapping
  const handleSave = async () => {
    if (selected.length === 0) {
      alert("Select at least one mapping")
      return
    }

    setLoading(true)

    const rows = selected.map((item) => ({
      student_id: studentId,
      teacher_id: item.teacher_id,
      subject_name: item.subject
    }))

    const { error } = await supabase
      .from("student_teacher_subject")
      .insert(rows)
    // if error comming while inserting same subject just message something new so user can understand
    if (error) {
      if (error.message.includes("unique_mapping")) {
        alert("This subject is already assigned to this teacher")
      } else {
        alert(error.message)
      }
    } else {
      alert("Mapping saved!")
      router.push("/teacher/dashboard")
    }

    setLoading(false)
  }

  return (
    <div className="p-6 bg-gradient-to-r from-slate-900 to-slate-700 h-screen">
      <h1 className="text-xl font-bold mb-4">Map Teachers</h1>

      {/* 🔥 Teachers */}
      {teachers.map((teacher) => (
        <div key={teacher.id} className="border p-4 mb-4 rounded bg-white text-black">
          <div className="flex justify-between items-center">
            <h2 className="font-semibold">{teacher.name}</h2>

            <button
              onClick={() => openPopup(teacher)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
            >
              Add Subjects
            </button>
          </div>

          {/* 🔥 Subjects with checkbox */}
          <div className="mt-3 flex flex-wrap gap-3">
            {(teacherSubjects[teacher.id] || []).map((sub) => {
              const isChecked = selected.some(
                (item) =>
                  item.teacher_id === teacher.id &&
                  item.subject === sub
              )

              return (
                <label key={sub} className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() =>
                      handleSelect(teacher.id, sub)
                    }
                  />
                  {sub}
                </label>
              )
            })}
          </div>
        </div>
      ))}

      {/* 🔥 SAVE BUTTON */}
      <button
        onClick={handleSave}
        disabled={loading}
        className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded"
      >
        {loading ? "Saving..." : "Save Mapping"}
      </button>

      {/* 🔥 POPUP */}
      {activeTeacher && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center">
          <div className="bg-gradient-to-r from-slate-400 to-slate-600 p-6 rounded w-[400px]">
            <h2 className="text-lg font-bold mb-3">
              Add Subjects for {activeTeacher.name}
            </h2>

            <div className="flex gap-2">
              <input
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="border p-2 w-full rounded"
                placeholder="Enter subject"
              />

              <button
                onClick={addTempSubject}
                className="bg-blue-600 text-white px-3 rounded"
              >
                Add
              </button>
            </div>

            {/* temp subjects */}
            <div className="mt-3 flex flex-wrap gap-2">
              {tempSubjects.map((s) => (
                <span
                  key={s}
                  className="  px-2 py-1 rounded-xl border-amber-950 border-2"
                >
                  {s}
                </span>
              ))}
            </div>

            <button
              onClick={saveSubjects}
              className="mt-4 bg-green-600 text-white px-4 py-2 rounded"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  )
}