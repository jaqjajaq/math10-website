import { useEffect, useState } from "react";
import CloseButton from "./CloseButton.tsx";

interface CreditsProps {
    onClose: () => void;
}

interface Contributor {
    name: string;
    role: string;
    link?: string; // optional, e.g. GitHub profile
}

const contributors: Contributor[] = [
    { name: "Jaquiro Quilantang", role: "Developer", link: "https://github.com/jaqjajaq"},
    { name: "Liam Saldua", role: "Developer", link: "https://github.com/cyclogone-dev" },
    { name: "Perrin Go", role: "Developer", link: "https://github.com/wateringit" },
    { name: "Erik Sykat", role: "Researcher" },
    { name: "Deano Ramoso", role: "Researcher" },
    { name: "Justin Sytangco", role: "Researcher" },
];

const DURATION = 300; // keep in sync with duration-300 below

export default function Credits({ onClose }: CreditsProps) {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const id = requestAnimationFrame(() =>
            requestAnimationFrame(() => setVisible(true))
        );
        return () => cancelAnimationFrame(id);
    }, []);

    function handleClose() {
        setVisible(false);
        setTimeout(onClose, DURATION);
    }

    return (
        <div
            className={`fixed inset-8 p-4 z-[999] text-white bg-rose-800/60 backdrop-blur-3xl rounded-lg flex flex-col
                transition-all duration-300 ease-out p-10
                ${visible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4"}`}
        >
            <div className="flex flex-row items-center justify-between">
                <h2 className="text-2xl font-serif font-bold">Team Where's the Food?</h2>
                <CloseButton onClick={handleClose} />
            </div>

            <div className="flex-1 overflow-auto mt-2">
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {contributors.map((c) => (
                        <li
                            key={c.name}
                            className="rounded-lg bg-white/10 p-3 flex flex-col"
                        >
                            <span className="font-semibold">{c.name}</span>
                            <span className="text-sm text-white/70">{c.role}</span>
                            {c.link && (
                                <a
                                    href={c.link}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-sm underline text-white/80 hover:text-white"
                                >
                                    {c.link.replace("https://", "")}
                                </a>
                            )}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
}
