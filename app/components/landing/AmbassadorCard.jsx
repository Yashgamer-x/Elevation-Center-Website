import { memberTypeLabel } from "../../utils/memberDisplay";
import { fullName, initials } from "../../utils/userDisplay";

// One member on the Ambassador page. Someone who agreed to show only their name has no occupation or organization here.
export default function AmbassadorCard({ ambassador }) {
    const { memberType, organization } = ambassador;
    // "Other" says nothing on a card.
    const occupation = memberType && memberType !== "OTHER" ? memberTypeLabel(memberType) : "";

    return(
        <li className="person" tabIndex={-1}>
            <span className="face" aria-hidden="true">{initials(ambassador)}</span>
            <div>
                <h2>{fullName(ambassador)}</h2>
                {occupation && <p className="job">{occupation}</p>}
                {organization && <p>{organization}</p>}
            </div>
        </li>
    );
}
