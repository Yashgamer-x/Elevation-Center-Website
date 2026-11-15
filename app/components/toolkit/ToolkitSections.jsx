import { Card, CopyButton, FillIns, Placeholder, SectionHeading, SubHeading, TipList } from "./ToolkitParts";

// Each section is given its part of GET /api/v1/toolkit as data.

const sectionClass = "scroll-mt-6 border-t border-[#D9DFE9] pt-10";

// 1. Talking Points Sheet
export function TalkingPointsSection({ data }) {
    const { pitch, keyMessages, questions, tips } = data;

    return(
        <section id="talking-points" className={sectionClass}>
            <SectionHeading number={1} title="Talking Points Sheet"/>

            <Card className="border-l-[3px] border-l-[#E8A200]">
                <div className="mb-2 flex items-center justify-between gap-3">
                    <h3 className="text-[15px] font-semibold text-[#0B2545]">Your 30-second pitch</h3>
                    <CopyButton text={pitch}/>
                </div>
                <blockquote className="font-[Georgia] text-[17px] leading-relaxed text-[#16233B]">
                    “{pitch}”
                </blockquote>
            </Card>

            <SubHeading>Three key messages</SubHeading>
            <ol className="grid gap-3 md:grid-cols-3">
                {keyMessages.map((message, index) => (
                    <li key={message.title}>
                        <Card className="h-full">
                            <span className="text-xs font-bold text-[#E8A200]">{index + 1}</span>
                            <p className="mt-1 font-semibold text-[#0B2545]">{message.title}</p>
                            <p className="mt-1.5 text-sm text-[#5D6B82]">{message.text}</p>
                        </Card>
                    </li>
                ))}
            </ol>

            <SubHeading>Questions you may hear, and how to answer</SubHeading>
            <div className="divide-y divide-[#D9DFE9] rounded-lg border border-[#D9DFE9] bg-white">
                {questions.map((item) => (
                    <details key={item.question} className="group px-5 py-3.5">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3 font-medium text-[#16233B]">
                            <span>“{item.question}”</span>
                            <span aria-hidden="true" className="text-[#5D6B82] transition-transform group-open:rotate-45">+</span>
                        </summary>
                        <p className="mt-2 max-w-2xl text-sm text-[#5D6B82]">{item.answer}</p>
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
            <p className="mb-3 text-sm text-[#5D6B82]">{tracksIntro}</p>
            <div className="grid gap-3 md:grid-cols-3">
                {tracks.map((track) => (
                    <Card key={track.title} className="border-t-[3px] border-t-[#0B2545]">
                        <p className="font-semibold text-[#0B2545]">{track.title}</p>
                        <p className="mt-1.5 text-sm text-[#5D6B82]">{track.roles}</p>
                    </Card>
                ))}
            </div>

            <SubHeading>How to get started: the training pipelines</SubHeading>
            <div className="divide-y divide-[#D9DFE9] rounded-lg border border-[#D9DFE9] bg-white">
                {pipelines.map((pipeline) => (
                    <div key={pipeline.title} className="grid gap-1 px-5 py-3.5 sm:grid-cols-[200px_1fr] sm:gap-4">
                        <p className="font-semibold text-[#0B2545]">{pipeline.title}</p>
                        <p className="text-sm text-[#5D6B82]">{pipeline.text}</p>
                    </div>
                ))}
            </div>

            <SubHeading>Not in manufacturing? There is still a place for you</SubHeading>
            <p className="mb-3 text-sm text-[#5D6B82]">{industriesIntro}</p>
            <div className="overflow-x-auto rounded-lg border border-[#D9DFE9] bg-white">
                <table className="w-full min-w-[480px] text-left text-sm">
                    <thead className="bg-[#F5F7FA] text-[11px] uppercase tracking-[0.08em] text-[#5D6B82]">
                        <tr>
                            <th className="px-5 py-3 font-semibold">If you work in...</th>
                            <th className="px-5 py-3 font-semibold">Where manufacturing connects</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D9DFE9]">
                        {industries.map((row) => (
                            <tr key={row.industry}>
                                <td className="px-5 py-3 font-medium text-[#16233B]">{row.industry}</td>
                                <td className="px-5 py-3 text-[#5D6B82]">{row.connection}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <p className="mt-3 text-sm text-[#16233B]">{industriesOutro}</p>

            <SubHeading>How the program helps you</SubHeading>
            <div className="grid gap-3 sm:grid-cols-2">
                {programHelps.map((help) => (
                    <Card key={help.title}>
                        <p className="font-semibold text-[#0B2545]">{help.title}</p>
                        <p className="mt-1 text-sm text-[#5D6B82]">{help.text}</p>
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
                                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#0B2545] font-[Georgia] text-lg text-white">
                                    {talk.letter}
                                </span>
                                <div className="min-w-0 flex-1">
                                    <p className="font-semibold text-[#0B2545]">{talk.title}</p>
                                    <p className="mt-1 text-sm text-[#5D6B82]"><strong className="text-[#16233B]">Best for:</strong> {talk.bestFor}</p>
                                    <p className="text-sm text-[#5D6B82]"><strong className="text-[#16233B]">Main message:</strong> {talk.message}</p>
                                </div>
                                <button
                                    type="button"
                                    disabled
                                    title="The slide files have not been added yet"
                                    className="rounded-md border border-dashed border-[#c98a00] bg-[#fff4d6] px-3 py-1.5 text-xs font-semibold text-[#7a4f00]"
                                >
                                    Presentation {talk.letter} (.pptx): coming soon
                                </button>
                            </div>

                            <details className="group mt-4">
                                <summary className="cursor-pointer list-none text-sm font-semibold text-[#13386B] hover:underline">
                                    <span className="group-open:hidden">Show the {talk.slides.length} slides and speaker notes</span>
                                    <span className="hidden group-open:inline">Hide the slides</span>
                                </summary>
                                <div className="mt-3 flex justify-end">
                                    <CopyButton text={allNotes} label="Copy all speaker notes"/>
                                </div>
                                <div className="mt-2 overflow-x-auto rounded-lg border border-[#D9DFE9]">
                                    <table className="w-full min-w-[640px] text-left text-sm">
                                        <thead className="bg-[#F5F7FA] text-[11px] uppercase tracking-[0.08em] text-[#5D6B82]">
                                            <tr>
                                                <th className="px-4 py-3 font-semibold">Slide</th>
                                                <th className="px-4 py-3 font-semibold">What is on it</th>
                                                <th className="px-4 py-3 font-semibold">Speaker notes (script)</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-[#D9DFE9] align-top">
                                            {talk.slides.map((slide, index) => (
                                                <tr key={slide.title}>
                                                    <td className="whitespace-nowrap px-4 py-3 font-medium text-[#16233B]">{index + 1}. {slide.title}</td>
                                                    <td className="px-4 py-3 text-[#5D6B82]">{slide.content}</td>
                                                    <td className="px-4 py-3 text-[#16233B]">“<FillIns text={slide.script}/>”</td>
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
                            <p className="font-semibold text-[#0B2545]">
                                Template {index + 1}: {template.title}
                                {template.ambassadorPlus && (
                                    <span className="ml-2 rounded bg-[#0B2545] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                                        Ambassador Plus
                                    </span>
                                )}
                            </p>
                            <CopyButton text={template.text}/>
                        </div>
                        <p className="flex-1 whitespace-pre-line rounded-md bg-[#F5F7FA] px-4 py-3 text-sm leading-relaxed text-[#16233B]">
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
                <div className="flex aspect-square w-40 max-w-full shrink-0 items-center justify-center rounded-lg border-2 border-dashed border-[#c98a00] bg-[#fff4d6] p-3 text-center text-sm text-[#7a4f00]">
                    {imagePlaceholder}
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="mb-3 text-[15px] font-semibold text-[#0B2545]">Add it to your LinkedIn profile</h3>
                    <ol className="flex flex-col gap-2">
                        {linkedIn.map((step, index) => (
                            <li key={step.text} className="flex items-start gap-3 text-sm">
                                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0B2545] text-xs font-bold text-white">
                                    {index + 1}
                                </span>
                                <span className="flex min-w-0 flex-1 flex-wrap items-center gap-2 pt-0.5">
                                    {step.label && <strong className="text-[#16233B]">{step.label}:</strong>}
                                    <span className={step.copy ? "font-medium text-[#16233B]" : "text-[#5D6B82]"}>{step.text}</span>
                                    {step.copy && <CopyButton text={step.text}/>}
                                </span>
                            </li>
                        ))}
                    </ol>

                    <h3 className="mb-3 mt-6 text-[15px] font-semibold text-[#0B2545]">Add it to your email signature</h3>
                    <ol className="flex list-decimal flex-col gap-1.5 pl-5 text-sm text-[#5D6B82]">
                        {emailSignature.map((step) => <li key={step}>{step}</li>)}
                    </ol>
                    <p className="mt-3 rounded-md border border-[#D9DFE9] border-l-[3px] border-l-[#E8A200] bg-white px-4 py-3 text-sm text-[#16233B]">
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
                        <p className="font-semibold text-[#0B2545]">{item.title}</p>
                        <p className="mt-1 text-sm text-[#5D6B82]">{item.text}</p>
                        {item.placeholder && <p className="mt-2"><Placeholder>{item.placeholder}</Placeholder></p>}
                    </Card>
                ))}
            </div>
            <p className="mt-8 text-sm text-[#5D6B82]">{reviewNote}</p>
        </section>
    );
}
