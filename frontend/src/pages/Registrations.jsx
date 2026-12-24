import PageShell from "../components/PageShell";
import ApplyForm from "../components/ApplyForm";
import { roles } from "../data/club";

const Registrations = () => (
  <PageShell title="Registrations" intro="Trials, matchday roles and press accreditation.">
    <ApplyForm type="registration" label="Registering as" options={roles} />
  </PageShell>
);

export default Registrations;
