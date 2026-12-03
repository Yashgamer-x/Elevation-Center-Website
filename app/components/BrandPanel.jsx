import { useNavigate } from "react-router";
import PrimaryButton from "./PrimaryButton";

// The two linked chain links from the Ambassadors logo. The light link is drawn again over the
// lower half of the overlap so the links look interlocked, as they do in the logo.
function Logo() {
  return(
    <svg
      width="48"
      height="26"
      viewBox="0 0 44 24"
      aria-hidden="true"
      className="shrink-0"
    >
      <defs>
        <clipPath id="logo-link-front">
          <rect x="0" y="12" width="44" height="12" />
        </clipPath>
      </defs>
      <rect x="18" y="3" width="23" height="18" rx="9" fill="none" stroke="#EBA672" strokeWidth="3.5" />
      <rect x="3" y="3" width="23" height="18" rx="9" fill="none" stroke="#A8541F" strokeWidth="3.5" />
      <rect x="18" y="3" width="23" height="18" rx="9" fill="none" stroke="#EBA672" strokeWidth="3.5" clipPath="url(#logo-link-front)" />
    </svg>
  );
}

function UniversityHeading() {
  return(
    <div className="flex flex-col gap-1">
      <span className="font-serif text-[15px] font-semibold leading-tight block">
        The Elevation Center
      </span>
      <span className="text-xs uppercase tracking-[0.12em] text-white/65 block">
        University of New Haven
      </span>
    </div>
  );
}

function Motto() {
  return(
    <h1 className="hidden font-serif pt-14 text-[34px] font-normal leading-tight min-[901px]:mb-4.5 min-[901px]:block">
      Elevating talent, technology, and innovation.
    </h1>
  );
}

function JoinNetworkDescription() {
  return(
    <p className="mb-9 hidden max-w-100 text-[#FFFFFF]/75 min-[901px]:block">
      Join a network of manufacturers, educators, and students connected
      through mentorship, introductions, and real-world collaboration.
    </p>
  );
}

function ElevateBenefitList() {
  const list = [
        ["Elevate Talent", "Skills and experience to lead"],
        ["Elevate Innovation", "Applied research, real solutions"],
        ["Elevate Partnership", "Industry, academia, government"],
        ["Elevate Impact", "Regional competitiveness"],
      ];
  
  const mappedList = list.map(([title, description]) => (
        <li
          key={title}
          className="flex justify-between gap-4 border-b border-[#FFFFFF]/15 py-3.25 text-sm"
        >
          <strong>{title}</strong>
          <span className="text-right text-[#FFFFFF]/60">
            {description}
          </span>
        </li>
      ));

  return(
    <ul className="mb-12 hidden list-none border-t border-[#FFFFFF]/15 p-0 min-[901px]:block">
      {mappedList}
    </ul>
  );
}

function AddressFooter() {
  return(
    <div className="hidden text-[12.5px] text-[#FFFFFF]/55 min-[901px]:block">
      300 Boston Post Road, West Haven, CT 06516
    </div>
  );
}

export default function BrandPanel({
  className=""
}) {
  return (
    <aside className={`flex flex-col bg-[#14213D] px-6 py-6 text-[#FFFFFF] min-[901px]:px-13 min-[901px]:py-12 min-[901px]:max-w-153.5 ${className}`}>
      <div className="flex items-center gap-3">
        <Logo/>
        <UniversityHeading/>
      </div>
      <Motto/>
      <JoinNetworkDescription/>
      <ElevateBenefitList/>
      <AddressFooter/>
    </aside>
  );
}
