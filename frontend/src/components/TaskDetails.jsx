import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api.js";

const TaskDetails = () => {
  const { taskId } = useParams();
  const [request, setRequest] = useState({
    taskId: null,
    task: null,
    error: "",
  });

  useEffect(() => {
    let isCurrentRequest = true;

    api
      .get(`/tasks/${taskId}`)
      .then(({ data }) => {
        if (isCurrentRequest) {
          setRequest({ taskId, task: data, error: "" });
        }
      })
      .catch((requestError) => {
        if (isCurrentRequest) {
          setRequest({
            taskId,
            task: null,
            error:
              requestError.response?.data?.message ??
              "Unable to load task details.",
          });
        }
      });

    return () => {
      isCurrentRequest = false;
    };
  }, [taskId]);

  const isCurrentTask = request.taskId === taskId;
  const task = isCurrentTask ? request.task : null;
  const error = isCurrentTask ? request.error : "";
  const loading = !isCurrentTask;

  return (
    <main className="mx-auto max-w-4xl px-8 py-8 max-sm:px-4">
      <Link
        to="/tasks"
        className="mb-6 inline-flex rounded-md text-sm font-semibold text-[#7046B5] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7046B5]"
      >
        Back to training schedule
      </Link>

      {loading ? (
        <p className="mt-5 text-sm text-slate-500">Loading session...</p>
      ) : error ? (
        <p className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      ) : task ? (
        <article className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
            <h1 className="text-2xl font-bold text-[#101A2D]">
              {task.title}
            </h1>
            <span
              className={`rounded-full px-4 py-1.5 text-xs font-semibold ${
                task.status === "completed" ? "bg-emerald-50 text-emerald-700" : "bg-violet-50 text-violet-700"
              }`}
            >
              {task.status}
            </span>
          </div>

          <dl className="grid gap-6 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <div>
              <dt className="mb-2 text-sm font-semibold text-slate-700">Training type</dt>
              <dd className="text-sm text-slate-500">{task.trainingType}</dd>
            </div>
            <div>
              <dt className="mb-2 text-sm font-semibold text-slate-700">Date and time</dt>
              <dd className="text-sm text-slate-500">{new Date(task.date).toLocaleDateString()} at {task.time}</dd>
            </div>
            <div>
              <dt className="mb-2 text-sm font-semibold text-slate-700">Duration and intensity</dt>
              <dd className="text-sm text-slate-500">{task.duration} minutes · {task.intensity}</dd>
            </div>
            <div>
              <dt className="mb-2 text-sm font-semibold text-slate-700">
                Description
              </dt>
              <dd className="whitespace-pre-wrap text-sm leading-6 text-slate-500">
                {task.description || "No session notes added."}
              </dd>
            </div>
          </dl>
        </article>
      ) : (
        <p className="mt-5 text-sm text-slate-500">Training session not found.</p>
      )}
    </main>
  );
};

export default TaskDetails;