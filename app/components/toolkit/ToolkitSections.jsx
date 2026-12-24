import { Card, CopyButton, FillIns, Placeholder, SectionHeading, SubHeading, TipList } from "./ToolkitParts";

// Each section is given its part of GET /api/v1/toolkit as data.

const sectionClass = "scroll-mt-6 border-t border-[#E3DDD3] pt-10";

// 1. Talking Points Sheet
export function TalkingPointsSection({ data }) {
    const { pitch, keyMessages, questions, tips } = data;

    return(
        <section id="talking-points" className={sectionClass}>
            <SectionHeading number={1} title="Talking Points Sheet"/>

            <Card className="border-l-[3px] border-l-[#B87333]">
                <div className="mb-2 flex items-center justify-between gap-3">
                    <h3 className="text-[15px] font-semibold text-[#14213D]">Your 30-second pitch</h3>
                    <CopyButton text={pitch} what="your 30-second pitch"/>
                </div>
                <blockquote className="font-[Georgia] text-[17px] leading-relaxed text-[#1C2333]">
                    “{pitch}”
                </blockquote>
            </Card>

            <SubHeading>Three key messages</SubHeading>
            <ol className="grid gap-3 md:grid-cols-3">
                {keyMessages.map((message, index) => (
                    <li key={message.title}>
                        <Card className="h-full">
                            <span className="text-xs font-bold text-[#A8541F]">{index + 1}</span>
                            <h4 className="mt-1 font-semibold text-[#14213D]">{message.title}</h4>
                            <p className="mt-1.5 text-sm text-[#5A6072]">{message.text}</p>
                        </Card>
                    </li>
                ))}
            </ol>

            <SubHeading>Questions you may hear, and how to answer</SubHeading>
            <div className="divide-y divide-[#E3DDD3] rounded-lg border border-[#E3DDD3] bg-white">
                {questions.map((item) => (
                    <details key={item.question} className="group px-5 py-3.5">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-[#1C2333]">
                            <span>“{item.question}”</span>
                            <span aria-hidden="true" className="text-[#5A6072] transition-transform group-open:rotate-45">+</span>
                        </summary>
                        <p className="mt-2 max-w-2xl text-sm text-[#5A6072]">{item.answer}</p>
                    </details>
                ))}
            </div>

            <SubHeading>Tips</SubHeading>
            <TipList tips={tips}/>
        </section>
    );
}

// 2. Career Pathway Sheet
export function CareerPathwaysSection({ data }) {
    const { intro, tracksIntro, tracks, pipelines, industriesIntro, industries, industriesOutro, programHelps } = data;

    return(
        <section id="career-pathways" className={sectionClass}>
            <SectionHeading number={2} title="Career Pathway Sheet" intro={intro}/>

            <SubHeading>What jobs actually exist?</SubHeading>
            <p className="mb-3 text-sm text-[#5A6072]">{tracksIntro}</p>
            <div className="grid gap-3 md:grid-cols-3">
                {tracks.map((track) => (
                    <Card key={track.title} className="border-t-[3px] border-t-[#14213D]">
                        <h4 className="font-semibold text-[#14213D]">{track.title}</h4>
                        <p className="mt-1.5 text-sm text-[#5A6072]">{track.roles}</p>
                    </Card>
                ))}
            </div>

            <SubHeading>How to get started: the training pipelines</SubHeading>
            <div className="divide-y divide-[#E3DDD3] rounded-lg border border-[#E3DDD3] bg-white">
                {pipelines.map((pipeline) => (
                    <div key={pipeline.title} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[200px_1fr] sm:gap-4">
                        <h4 className="font-semibold text-[#14213D]">{pipeline.title}</h4>
                        <p className="text-sm text-[#5A6072]">{pipeline.text}</p>
                    </div>
                ))}
            </div>

            <SubHeading>Not in manufacturing? There is still a place for you</SubHeading>
            <p className="mb-3 text-sm text-[#5A6072]">{industriesIntro}</p>
            <div tabIndex={0} role="region" aria-label="Where manufacturing connects table" className="overflow-x-auto rounded-lg border border-[#E3DDD3] bg-white">
                <table className="w-full min-w-[480px] text-left text-sm">
                    <thead className="bg-[#F7F3EC] text-[11px] uppercase tracking-[0.08em] text-[#5A6072]">
                        <tr>
                            <th scope="col" className="px-5 py-3 font-semibold">If you work in...</th>
                            <th scope="col" className="px-5 py-3 font-semibold">Where manufacturing connects</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E3DDD3]">
                        {industries.map((row) => (
                            <tr key={row.industry}>
                                <th scope="row" className="px-5 py-3 font-medium text-[#1C2333]">{row.industry}</th>
                                <td className="px-5 py-3 text-[#5A6072]">{row.connection}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="mt-3 text-sm text-[#1C2333]">{industriesOutro}</p>

            <SubHeading>How the program helps you</SubHeading>
            <div className="grid gap-3 sm:grid-cols-2">
                {programHelps.map((help) => (
                    <Card key={help.title}>
                        <h4 className="font-semibold text-[#14213D]">{help.title}</h4>
                        <p className="mt-1 text-sm text-[#5A6072]">{help.text}</p>
                        {help.placeholder && <p className="mt-2"><Placeholder>{help.placeholder}</Placeholder></p>}
                    </Card>
                ))}
            </div>
        </section>
    );
}

// 3. Talk Outline and Slide Templates
export function PresentationsSection({ data }) {
    const { intro, beforeYouStart, talks, tips } = data;

    return(
        <section id="presentations" className={sectionClass}>
            <SectionHeading number={3} title="Talk Outline and Slide Templates" intro={intro}/>

            <SubHeading>Before you start</SubHeading>
            <TipList tips={beforeYouStart}/>

            <SubHeading>Choose your presentation</SubHeading>
            <div className="flex flex-col gap-4">
                {talks.map((talk) => {
                    const allNotes = talk.slides.map((slide, index) => `${index + 1}. ${slide.title}\n${slide.script}`).join("\n\n");
                    return(
                        <Card key={talk.letter}>
                            <div className="flex flex-wrap items-start gap-4">
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#14213D] font-[Georgia] text-lg text-white">
                                    {talk.letter}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <h4 className="font-semibold text-[#14213D]">{talk.title}</h4>
                                    <p className="mt-1 text-sm text-[#5A6072]"><strong className="text-[#1C2333]">Best for:</strong> {talk.bestFor}</p>
                                    <p className="text-sm text-[#5A6072]"><strong className="text-[#1C2333]">Main message:</strong> {talk.message}</p>
                                </div>
                                <button
                                    type="button"
                                    disabled
                                    title="The slide files have not been added yet"
                                    className="rounded-md border border-dashed border-[#C47A45] bg-[#FBEBDD] px-3 py-1.5 text-xs font-semibold text-[#8A3F12]"
                                >
                                    Presentation {talk.letter} (.pptx): coming soon
                                </button>
                            </div>

                            <details className="group mt-4">
                                <summary className="cursor-pointer list-none text-sm font-semibold text-[#2B3F66] hover:underline">
                                    <span className="group-open:hidden">Show the {talk.slides.length} slides and speaker notes</span>
                                    <span className="hidden group-open:inline">Hide the slides</span>
                                </summary>
                                <div className="mt-3 flex justify-end">
                                    <CopyButton text={allNotes} label="Copy all speaker notes" what={`for ${talk.title}`}/>
                                </div>
                                <div tabIndex={0} role="region" aria-label={`Slides of ${talk.title}`} className="mt-2 overflow-x-auto rounded-lg border border-[#E3DDD3]">
                                    <table className="w-full min-w-[640px] text-left text-sm">
                                        <thead className="bg-[#F7F3EC] text-[11px] uppercase tracking-[0.08em] text-[#5A6072]">
                                            <tr>
                                                <th scope="col" className="px-4 py-3 font-semibold">Slide</th>
                                                <th scope="col" className="px-4 py-3 font-semibold">What is on it</th>
                                                <th scope="col" className="px-4 py-3 font-semibold">Speaker notes (script)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#E3DDD3] align-top">
                                            {talk.slides.map((slide, index) => (
                                                <tr key={slide.title}>
                                                    <th scope="row" className="whitespace-nowrap px-4 py-3 font-medium text-[#1C2333]">{index + 1}. {slide.title}</th>
                                                    <td className="px-4 py-3 text-[#5A6072]">{slide.content}</td>
                                                    <td className="px-4 py-3 text-[#1C2333]">“<FillIns text={slide.script}/>”</td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </details>
                        </Card>
                    );
                })}
            </div>

            <SubHeading>Tips for a good talk</SubHeading>
            <TipList tips={tips}/>
        </section>
    );
}

// 4. Five Social Post Templates
export function SocialPostsSection({ data }) {
    const { intro, templates, tips } = data;

    return(
        <section id="social-posts" className={sectionClass}>
            <SectionHeading number={4} title="Five Social Post Templates" intro={intro}/>

            <div className="grid gap-4 md:grid-cols-2">
                {templates.map((template, index) => (
                    <Card key={template.title} className="flex flex-col">
                        <div className="mb-2 flex items-center justify-between gap-3">
                            <h3 className="font-semibold text-[#14213D]">
                                Template {index + 1}: {template.title}
                                {template.ambassadorPlus && (
                                    <span className="ml-2 rounded bg-[#14213D] px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                                        Ambassador Plus
                                    </span>
                                )}
                            </h3>
                            <CopyButton text={template.text} what={`template ${index + 1}`}/>
                        </div>
                        <p className="flex-1 whitespace-pre-line rounded-md bg-[#F7F3EC] px-4 py-3 text-sm leading-relaxed text-[#1C2333]">
                            <FillIns text={template.text}/>
                        </p>
                    </Card>
                ))}
            </div>

            <SubHeading>Posting tips</SubHeading>
            <TipList tips={tips}/>
        </section>
    );
}

// 5. Digital Badge Usage Guide
export function DigitalBadgeSection({ data }) {
    const { intro, imagePlaceholder, linkedIn, emailSignature, emailSignatureImportant } = data;

    return(
        <section id="digital-badge" className={sectionClass}>
            <SectionHeading number={5} title="Digital Badge Usage Guide" intro={intro}/>

            <div className="flex flex-col gap-5 md:flex-row">
                <div className="flex aspect-square w-40 max-w-full shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-[#C47A45] bg-[#FBEBDD] p-3 text-center text-sm text-[#8A3F12]">
                    {imagePlaceholder}
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="mb-3 text-[15px] font-semibold text-[#14213D]">Add it to your LinkedIn profile</h3>
                    <ol className="flex flex-col gap-2">
                        {linkedIn.map((step, index) => (
                            <li key={step.text} className="flex items-start gap-3 text-sm">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#14213D] text-xs font-bold text-white">
                                    {index + 1}
                                </span>
                                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2 pt-0.5">
                                    {step.label && <strong className="text-[#1C2333]">{step.label}:</strong>}
                                    <span className={step.copy ? "font-medium text-[#1C2333]" : "text-[#5A6072]"}>{step.text}</span>
                                    {step.copy && <CopyButton text={step.text} what={step.label || step.text}/>}
                                </span>
                            </li>
                        ))}
                    </ol>

                    <h3 className="mb-3 mt-6 text-[15px] font-semibold text-[#14213D]">Add it to your email signature</h3>
                    <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm text-[#5A6072]">
                        {emailSignature.map((step) => <li key={step}>{step}</li>)}
                    </ol>
                    <p className="mt-3 rounded-md border border-[#E3DDD3] border-l-[3px] border-l-[#B87333] bg-white px-4 py-3 text-sm text-[#1C2333]">
                        <strong>Important:</strong> {emailSignatureImportant}
                    </p>
                </div>
            </div>
        </section>
    );
}

export function StayConnectedSection({ items, reviewNote }) {
    return(
        <section id="stay-connected" className={sectionClass}>
            <SectionHeading title="Stay connected"/>
            <div className="grid gap-3 sm:grid-cols-2">
                {items.map((item) => (
                    <Card key={item.title}>
                        <h3 className="font-semibold text-[#14213D]">{item.title}</h3>
                        <p className="mt-1 text-sm text-[#5A6072]">{item.text}</p>
                        {item.placeholder && <p className="mt-2"><Placeholder>{item.placeholder}</Placeholder></p>}
                    </Card>
                ))}
            </div>
            <p className="mt-8 text-sm text-[#5A6072]">{reviewNote}</p>
        </section>
    );
}
