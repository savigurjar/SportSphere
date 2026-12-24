import PageShell from "../components/PageShell";
import ApplyForm from "../components/ApplyForm";
import { plans } from "../data/club";

const Membership = () => (
  <PageShell title="Membership" intro="Become part of the club.">
    <div className="grid sm:grid-cols-2 gap-6">
      {plans.map((p) => (
        <div key={p.name} className="rounded-2xl bg-white/5 border border-white/10 p-6">
          <h2 className="text-xl font-bold">{p.name}</h2>
          <p className="text-3xl font-black text-[#FBB102] my-3">{p.price}</p>
          <ul className="space-y-1 text-gray-300 list-disc pl-5">{p.perks.map((x) => <li key={x}>{x}</li>)}</ul>
        </div>
      ))}
    </div>
    <ApplyForm type="membership" label="Choose a plan" options={plans.map((p) => p.name)} />
  </PageShell>
);

export default Membership;
