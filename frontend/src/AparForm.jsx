import { useState } from "react";
import { useForm, useFieldArray, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Trash2, PlusCircle, Send, FileText, AlertCircle } from "lucide-react";
import { submitApar } from "./api";

const targetSchema = z.object({
  target: z.string().trim().min(1, "Target is required"),
  achievement: z.string().trim().min(1, "Achievement is required"),
});

const aparSchema = z.object({
  officerName: z.string().trim().min(2, "Name must be at least 2 characters"),
  department: z.string().trim().min(2, "Department is required"),
  presentPosting: z.string().trim().min(2, "Present posting is required"),
  payGrade: z.string().trim().min(1, "Pay grade is required"),
  dob: z
    .string()
    .min(1, "Date of birth is required")
    .refine((v) => new Date(v) < new Date(), "Date of birth must be in the past"),
  qualifications: z.string().trim().max(2000, "Cannot exceed 2000 characters").optional(),
  targets: z.array(targetSchema).min(1, "At least one target is required").max(20),
});

const PAY_GRADES = [
  "Level 1 (₹18,000–56,900)",
  "Level 2 (₹19,900–63,200)",
  "Level 3 (₹21,700–69,100)",
  "Level 4 (₹25,500–81,100)",
  "Level 5 (₹29,200–92,300)",
  "Level 6 (₹35,400–1,12,400)",
  "Level 7 (₹44,900–1,42,400)",
  "Level 8 (₹47,600–1,51,100)",
  "Level 9 (₹53,100–1,67,800)",
  "Level 10 (₹56,100–1,77,500)",
  "Level 11 (₹67,700–2,08,700)",
  "Level 12 (₹78,800–2,09,200)",
  "Level 13 (₹1,18,500–2,14,100)",
  "Level 13A (₹1,31,100–2,16,600)",
  "Level 14 (₹1,44,200–2,18,200)",
];

const inputBase =
  "w-full rounded border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 " +
  "placeholder-gray-400 transition-shadow focus:outline-none focus:ring-2 " +
  "focus:ring-maroon/30 focus:border-maroon";

function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1 flex items-center gap-1 text-xs text-maroon">
      <AlertCircle size={12} />
      {message}
    </p>
  );
}

function Label({ htmlFor, children, required }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1 block text-xs font-semibold uppercase tracking-wide text-gray-600"
    >
      {children}
      {required && <span className="ml-0.5 text-maroon">*</span>}
    </label>
  );
}

function SectionHeader({ children }) {
  return (
    <h2 className="border-b border-maroon/30 pb-2 text-xs font-bold uppercase tracking-widest text-maroon">
      {children}
    </h2>
  );
}

export default function AparForm() {
  const [serverError, setServerError] = useState("");
  const [result, setResult] = useState(null);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
    reset,
  } = useForm({
    resolver: zodResolver(aparSchema),
    defaultValues: {
      officerName: "",
      department: "",
      presentPosting: "",
      payGrade: "",
      dob: "",
      qualifications: "",
      targets: [{ target: "", achievement: "" }],
    },
  });

  const { fields, append, remove } = useFieldArray({ control, name: "targets" });

  const onSubmit = async (data) => {
    setServerError("");
    try {
      const response = await submitApar(data);
      setResult(response);
    } catch (err) {
      setServerError(err.message);
    }
  };

  const startNew = () => {
    reset();
    setResult(null);
    setServerError("");
  };

  if (result) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gray-100 p-6">
        <div className="w-full max-w-md rounded-lg bg-white p-10 text-center shadow-md">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-maroon-tint">
            <FileText size={28} className="text-maroon" />
          </div>
          <h2 className="mb-2 text-xl font-bold text-gray-800">Submission Received</h2>
          <p className="mb-2 text-sm text-gray-500">
            Your APAR Part-IA has been recorded successfully.
          </p>
          {result.submissionId && (
            <p className="mb-6 text-sm text-gray-700">
              Reference ID:{" "}
              <span className="font-mono font-semibold text-maroon">
                {result.submissionId}
              </span>
              <br />
              <span className="text-xs text-gray-400">Please keep this for your records.</span>
            </p>
          )}
          <button
            onClick={startNew}
            className="rounded bg-maroon px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-maroon-dark"
          >
            Submit Another
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 px-4 py-8">
      <div className="mx-auto max-w-4xl">
        <div className="flex items-center gap-4 rounded-t-lg bg-maroon px-8 py-5">
          <FileText size={32} className="flex-shrink-0 text-white opacity-90" />
          <div>
            <p className="text-xs font-medium uppercase tracking-widest text-white/70">
              Government of Tripura · NextGen HRMS
            </p>
            <h1 className="mt-0.5 text-lg font-bold leading-tight text-white">
              Annual Performance Assessment Report (APAR)
            </h1>
            <p className="mt-0.5 text-xs text-white/60">Part-IA — Personal Data</p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="divide-y divide-gray-100 rounded-b-lg bg-white shadow-md"
        >
          <section className="px-8 py-6">
            <SectionHeader>1. Personal Information</SectionHeader>
            <div className="mt-4 grid grid-cols-1 gap-x-6 gap-y-4 md:grid-cols-2">
              <div>
                <Label htmlFor="officerName" required>Name of Officer</Label>
                <input
                  id="officerName"
                  type="text"
                  placeholder="As per service records"
                  className={inputBase}
                  {...register("officerName")}
                />
                <FieldError message={errors.officerName?.message} />
              </div>

              <div>
                <Label htmlFor="dob" required>Date of Birth</Label>
                <input id="dob" type="date" className={inputBase} {...register("dob")} />
                <FieldError message={errors.dob?.message} />
              </div>

              <div>
                <Label htmlFor="department" required>Department / Ministry</Label>
                <input
                  id="department"
                  type="text"
                  placeholder="e.g., Department of Finance"
                  className={inputBase}
                  {...register("department")}
                />
                <FieldError message={errors.department?.message} />
              </div>

              <div>
                <Label htmlFor="presentPosting" required>Present Posting / Designation</Label>
                <input
                  id="presentPosting"
                  type="text"
                  placeholder="e.g., Deputy Director, NIC HQ"
                  className={inputBase}
                  {...register("presentPosting")}
                />
                <FieldError message={errors.presentPosting?.message} />
              </div>

              <div>
                <Label htmlFor="payGrade" required>Pay Level / Grade Pay</Label>
                <Controller
                  name="payGrade"
                  control={control}
                  render={({ field }) => (
                    <select id="payGrade" className={inputBase} {...field}>
                      <option value="">— Select Pay Level —</option>
                      {PAY_GRADES.map((g) => (
                        <option key={g} value={g}>{g}</option>
                      ))}
                    </select>
                  )}
                />
                <FieldError message={errors.payGrade?.message} />
              </div>
            </div>
          </section>

          <section className="px-8 py-6">
            <SectionHeader>2. Academic &amp; Professional Qualifications</SectionHeader>
            <div className="mt-4">
              <Label htmlFor="qualifications">Qualifications (Optional)</Label>
              <textarea
                id="qualifications"
                rows={3}
                placeholder="List relevant degrees, certifications, and professional qualifications…"
                className={`${inputBase} resize-none`}
                {...register("qualifications")}
              />
              <FieldError message={errors.qualifications?.message} />
            </div>
          </section>

          <section className="px-8 py-6">
            <div className="flex items-center justify-between">
              <SectionHeader>3. Work Output — Targets vs. Achievements</SectionHeader>
              <button
                type="button"
                onClick={() => append({ target: "", achievement: "" })}
                className="flex items-center gap-1.5 rounded border border-maroon px-3 py-1.5 text-xs font-semibold text-maroon transition-colors hover:bg-maroon-tint"
              >
                <PlusCircle size={14} />
                Add Row
              </button>
            </div>

            {errors.targets && !Array.isArray(errors.targets) && (
              <FieldError message={errors.targets.message} />
            )}

            <div className="mt-4 overflow-x-auto rounded border border-gray-200">
              <table className="w-full min-w-[560px] text-sm">
                <thead>
                  <tr className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                    <th className="w-8 px-4 py-3 text-left font-semibold">#</th>
                    <th className="px-4 py-3 text-left font-semibold">
                      Target Set <span className="text-maroon">*</span>
                    </th>
                    <th className="px-4 py-3 text-left font-semibold">
                      Achievement <span className="text-maroon">*</span>
                    </th>
                    <th className="w-12 px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {fields.map((field, index) => (
                    <tr key={field.id} className="bg-white hover:bg-gray-50/50">
                      <td className="px-4 py-3 text-xs font-medium text-gray-400">
                        {index + 1}
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          placeholder="Describe target…"
                          className={`${inputBase} text-xs`}
                          {...register(`targets.${index}.target`)}
                        />
                        <FieldError message={errors.targets?.[index]?.target?.message} />
                      </td>
                      <td className="px-4 py-3">
                        <input
                          type="text"
                          placeholder="Describe achievement…"
                          className={`${inputBase} text-xs`}
                          {...register(`targets.${index}.achievement`)}
                        />
                        <FieldError message={errors.targets?.[index]?.achievement?.message} />
                      </td>
                      <td className="px-4 py-3 text-center">
                        {index > 0 && (
                          <button
                            type="button"
                            onClick={() => remove(index)}
                            className="rounded p-1 text-gray-400 transition-colors hover:bg-red-50 hover:text-red-600"
                            title="Remove row"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {serverError && (
            <div className="flex items-center gap-2 bg-red-50 px-8 py-3 text-sm text-red-700">
              <AlertCircle size={16} />
              {serverError}
            </div>
          )}

          <div className="flex items-center justify-between gap-4 rounded-b-lg bg-gray-50 px-8 py-5">
            <p className="text-xs text-gray-400">
              Fields marked <span className="text-maroon">*</span> are mandatory. All data is
              subject to official verification.
            </p>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex items-center gap-2 rounded bg-maroon px-6 py-2.5 text-sm font-semibold text-white transition-all hover:bg-maroon-dark disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Send size={15} />
              {isSubmitting ? "Submitting…" : "Submit APAR"}
            </button>
          </div>
        </form>

        <p className="mt-4 text-center text-xs text-gray-400">
          National Informatics Centre · Government of Tripura
        </p>
      </div>
    </div>
  );
}
