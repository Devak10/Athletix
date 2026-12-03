import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"

const trainingSchema = z.object({
  title: z.string().trim().min(1, "Enter a session title.").max(120),
  trainingType: z.enum(["Cardio", "Strength", "Flexibility", "Speed", "Recovery", "Other"]),
  date: z.string().min(1, "Choose a date."),
  time: z.string().min(1, "Choose a start time."),
  duration: z.number().min(1, "Duration must be at least one minute.").max(1440, "Duration cannot exceed 24 hours."),
  intensity: z.enum(["Low", "Moderate", "High"]),
  description: z.string().max(2000, "Description is too long."),
  status: z.enum(["scheduled", "completed"]),
})

const inputClass = "mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800 focus:border-[#7046B5] focus:outline-none focus:ring-2 focus:ring-violet-100"

const TaskForm = ({ task, onSubmit, onCancel }) => {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(trainingSchema),
    defaultValues: {
      title: task?.title ?? "",
      trainingType: task?.trainingType ?? "Cardio",
      date: task?.date ? new Date(task.date).toISOString().slice(0, 10) : "",
      time: task?.time ?? "09:00",
      duration: task?.duration ?? 45,
      intensity: task?.intensity ?? "Moderate",
      description: task?.description ?? "",
      status: task?.status ?? "scheduled",
    },
  })

  const fieldError = (name) => errors[name] && (
    <span role="alert" className="mt-1 block text-xs text-red-700">{errors[name].message}</span>
  )

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <h2 className="mb-5 text-lg font-bold text-[#101A2D]">{task ? "Edit training session" : "Add a training session"}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2 lg:col-span-1">
          Training title
          <input {...register("title")} aria-invalid={Boolean(errors.title)} className={inputClass} placeholder="e.g. Morning endurance run" />
          {fieldError("title")}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Training type
          <select {...register("trainingType")} className={inputClass}>
            {["Cardio", "Strength", "Flexibility", "Speed", "Recovery", "Other"].map((type) => <option key={type}>{type}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Date
          <input type="date" {...register("date")} aria-invalid={Boolean(errors.date)} className={inputClass} />
          {fieldError("date")}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Time
          <input type="time" {...register("time")} aria-invalid={Boolean(errors.time)} className={inputClass} />
          {fieldError("time")}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Duration (minutes)
          <input type="number" min="1" max="1440" {...register("duration", { valueAsNumber: true })} aria-invalid={Boolean(errors.duration)} className={inputClass} />
          {fieldError("duration")}
        </label>
        <label className="text-sm font-semibold text-slate-700">
          Intensity
          <select {...register("intensity")} className={inputClass}>
            {["Low", "Moderate", "High"].map((intensity) => <option key={intensity}>{intensity}</option>)}
          </select>
        </label>
        {task && (
          <label className="text-sm font-semibold text-slate-700">
            Status
            <select {...register("status")} className={inputClass}>
              <option value="scheduled">Scheduled</option>
              <option value="completed">Completed</option>
            </select>
          </label>
        )}
        <label className="text-sm font-semibold text-slate-700 sm:col-span-2 lg:col-span-3">
          Description
          <textarea {...register("description")} rows={3} className={inputClass} placeholder="Training goals, notes, or focus areas..." />
          {fieldError("description")}
        </label>
      </div>
      <div className="mt-5 flex gap-2">
        <button type="submit" disabled={isSubmitting} className="rounded-lg bg-[#7046B5] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#5634A0] disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? "Saving..." : task ? "Save changes" : "Add session"}
        </button>
        <button type="button" onClick={onCancel} className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50">Cancel</button>
      </div>
    </form>
  )
}

export default TaskForm
