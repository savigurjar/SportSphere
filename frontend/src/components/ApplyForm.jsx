import { useState } from "react";
import axiosClient from "../utils/axiosClient";

const input = "w-full rounded-lg bg-white/10 border border-white/20 px-4 py-3 text-white placeholder-gray-400";

const ApplyForm = ({ type, label, options }) => {
  const [status, setStatus] = useState({ text: "", ok: false });
  const [sending, setSending] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const form = e.currentTarget;
    setSending(true);
    setStatus({ text: "", ok: false });
    try {
      const res = await axiosClient.post("/applications", { type, ...Object.fromEntries(new FormData(form)) });
      setStatus({ text: res.data.message, ok: true });
      form.reset();
    } catch (err) {
      setStatus({ text: err.response?.data?.message || "Could not send. Please try again.", ok: false });
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-xl mx-auto space-y-4">
      <input className={input} name="name" placeholder="Full name" maxLength={60} required />
      <input className={input} name="emailId" type="email" placeholder="Email" required />
      <input className={input} name="phoneNumber" type="tel" placeholder="Phone number" maxLength={20} required />
      <select className={`${input} [&>option]:text-black`} name="option" defaultValue="" required>
        <option value="" disabled>{label}</option>
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
      <textarea className={input} name="message" placeholder="Message (optional)" maxLength={500} rows={3} />
      <button disabled={sending} className="w-full rounded-full bg-[#FBB102] text-[#081936] font-bold py-3 disabled:opacity-60">
        {sending ? "Sending..." : "Submit"}
      </button>
      {status.text && <p role="status" className={status.ok ? "text-green-400" : "text-red-400"}>{status.text}</p>}
    </form>
  );
};

export default ApplyForm;
