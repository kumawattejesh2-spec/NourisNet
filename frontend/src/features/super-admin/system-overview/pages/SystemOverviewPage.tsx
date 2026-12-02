import { Building2, Users, Activity, ShieldCheck } from "lucide-react";
import { PageHeader } from "../../../../components/shared/PageHeader";
import { StatCard } from "../../../../components/shared/StatCard";
import { DemoDataBadge } from "../../../../components/shared/DemoDataBadge";
import { Card } from "../../../../components/ui/Card";
export function SystemOverviewPage() {
  return <><PageHeader eyebrow="PLATFORM CONTROL CENTRE" title="The bigger picture." description="A platform-level snapshot across participating messes." action={<DemoDataBadge/>}/><div className="stat-grid"><StatCard label="Campus messes" value="08" note="Illustrative demo data" icon={Building2}/><StatCard label="Registered users" value="2,480" note="Across all roles" icon={Users}/><StatCard label="API status" value="Healthy" note="Local starter environment" icon={Activity}/><StatCard label="Access roles" value="03" note="Student, mess admin, super admin" icon={ShieldCheck}/></div><Card><h3>Platform foundation</h3><p className="muted">This portal is the starting point for user management, mess management, global analytics and system settings.</p></Card></>;
}
