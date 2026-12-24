import PageShell from "../components/PageShell";
import ApplyForm from "../components/ApplyForm";
import { jerseys } from "../data/club";

const Jersey = () => (
  <PageShell title="Jerseys" intro="Wear the club colours. Send an enquiry and we will contact you.">
    <div className="grid sm:grid-cols-3 gap-6">
      {jerseys.map((j) => (
        <div key={j.name} className="rounded-2xl bg-white/5 border border-white/10 p-4 text-center">
          {j.image ? <img src={j.image} alt={j.name} className="w-full aspect-square object-cover rounded-xl" />
            : <div className="aspect-square rounded-xl bg-white/10 flex items-center justify-center text-gray-400">[Photo]</div>}
          <h2 className="mt-4 font-bold">{j.name}</h2>
          <p className="text-[#FBB102]">{j.price}</p>
        </div>
      ))}
    </div>
    <ApplyForm type="jersey" label="Jersey and size" options={jerseys.flatMap((j) => ["S", "M", "L", "XL"].map((s) => `${j.name} - ${s}`))} />
  </PageShell>
);

export default Jersey;
