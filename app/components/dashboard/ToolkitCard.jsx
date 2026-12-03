import { Link } from "react-router";
import Icon from "../Icon";
import { toolkitAccess } from "../../utils/toolkitAccess";

// The way into the Ambassador Toolkit from the dashboard. Members who cannot open it yet see why.
export default function ToolkitCard({ user, membership }) {
    const access = toolkitAccess(user, membership);

    return(
        <section className="rounded-lg border border-t-[3px] border-[#E3DDD3] border-t-[#B87333] bg-white px-5 py-4.5">
            <h2 className="mb-1.5 text-[15px] font-semibold text-[#14213D]">Ambassador Toolkit</h2>
            {access.allowed ? (
                <>
                    <p className="mb-4 text-sm text-[#5A6072]">
                        Talking points, career pathways, ready-made presentations, social post templates and the digital badge.
                    </p>
                    <Link
                        to="/toolkit"
                        className="inline-block rounded-lg bg-[#A8541F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8C4517]"
                    >
                        Open the toolkit
                    </Link>
                </>
            ) : (
                <p className="flex items-start gap-1.5 text-sm text-[#5A6072]">
                    <Icon name="lock" size={16} className="mt-0.5 text-[#14213D]"/>
                    <span>{access.reason}</span>
                </p>
            )}
        </section>
    );
}
