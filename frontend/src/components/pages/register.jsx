import { useState } from "react";
import { Link } from "react-router";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { z } from "zod";
import api from "../../api.js";

const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required."),
  email: z.string().trim().min(1, "Email is required.").email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters.").max(72, "Password cannot exceed 72 characters."),
});

const Register = () => {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (values) => {
    setError("");

    try {
      const { data } = await api.post("/auth/register", values);
      navigate("/login", {
        replace: true,
        state: { message: data.message ?? "Account created. Please log in." },
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ??
          "Unable to create your account. Check that the API server is running."
      );
    }
  };

  return (
    <main className="grid min-h-dvh place-items-center bg-[#F2F4F8] px-4 py-6 font-sans text-[#263248]">
      <section
        className="w-full max-w-[424px] rounded-2xl border border-slate-200 bg-white px-8 pt-9 pb-6 shadow-[0_18px_60px_rgba(16,26,45,0.1)] max-[420px]:px-[22px]"
        aria-labelledby="register-title"
      >
        <h1 className="mb-1 text-center text-[25px] leading-[1.3] font-extrabold tracking-[0.12em] text-[#101A2D]" id="register-title">
          ATHLETIX
        </h1>
        <p className="mb-8 text-center text-sm text-slate-500">Sports Training &amp; Performance Tracker</p>
        {error && (
          <p className="mb-5 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">
            {error}
          </p>
        )}
        <form className="flex flex-col gap-[26px]" onSubmit={handleSubmit(onSubmit)} noValidate>
          <label className="flex flex-col gap-1 text-sm text-[#554D60]" htmlFor="register-name">
            <span>Name</span>
            <input
              id="register-name"
              type="text"
              placeholder="Your name"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? "register-name-error" : undefined}
              className="h-11 w-full rounded-md border-2 border-[#D9C9F2] bg-white px-3 text-sm text-[#554D60] placeholder:text-[#8c8170] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7046B5] aria-invalid:border-[#b42318]"
              {...register("name")}
            />
            {errors.name && (
              <span className="text-[13px] leading-[1.4] text-[#b42318]" id="register-name-error" role="alert">
                {errors.name.message}
              </span>
            )}
          </label>
          <label className="flex flex-col gap-1 text-sm text-[#554D60]" htmlFor="register-email">
            <span>Email</span>
            <input
              id="register-email"
              type="email"
              placeholder="name@college.edu"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "register-email-error" : undefined}
              className="h-11 w-full rounded-md border-2 border-[#D9C9F2] bg-white px-3 text-sm text-[#554D60] placeholder:text-[#8c8170] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7046B5] aria-invalid:border-[#b42318]"
              {...register("email")}
            />
            {errors.email && (
              <span className="text-[13px] leading-[1.4] text-[#b42318]" id="register-email-error" role="alert">
                {errors.email.message}
              </span>
            )}
          </label>
          <label className="flex flex-col gap-1 text-sm text-[#554D60]" htmlFor="register-password">
            <span>Password</span>
            <input
              id="register-password"
              type="password"
              placeholder="**********"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "register-password-error" : undefined}
              className="h-11 w-full rounded-md border-2 border-[#D9C9F2] bg-white px-3 text-sm text-[#554D60] placeholder:text-[#8c8170] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7046B5] aria-invalid:border-[#b42318]"
              {...register("password")}
            />
            {errors.password && (
              <span className="text-[13px] leading-[1.4] text-[#b42318]" id="register-password-error" role="alert">
                {errors.password.message}
              </span>
            )}
          </label>
          <button
            className="-mt-px min-h-[52px] rounded-lg bg-[#7046B5] text-[15px] font-bold text-white transition-colors duration-150 hover:bg-[#57358C] active:translate-y-px focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7046B5] disabled:cursor-not-allowed disabled:opacity-65 motion-reduce:transition-none"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Creating account..." : "Create account"}
          </button>
        </form>
        <p className="mt-[31px] mb-0 text-center text-sm leading-6 text-[#554D60]">
          Already registered? <Link className="ml-1 font-semibold text-[#7046B5] no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#7046B5]" to="/login">Log in</Link>
        </p>
      </section>
    </main>
  );
};

export default Register;