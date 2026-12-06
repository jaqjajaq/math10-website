import MenuButton from "./MenuButton.tsx";
import { createRoot } from "react-dom/client";
import About from "./About.tsx";
import Credits from "./Credits.tsx"
import References from "./References.tsx";
function openGithub() {
    window.open('https://github.com/jaqjajaq/math10-website', '_blank', 'noopener,noreferrer');
}

function openAbout() {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);

    const close = () => {
        root.unmount();
        host.remove();
    };

    root.render(<About onClose={close} />);
}

function openCredits() {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    const close = () => {
        root.unmount();
        host.remove();
    };
    
    root.render(<Credits onClose={close} />);
}

function openReferences() {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);
    const close = () => {
        root.unmount();
        host.remove();
    };

    root.render(<References onClose={close} />);
}
export default function Menu() {
    return <>
        <div className="fixed inset-8 p-2 z-[999] h-fit text-white bg-rose-800/60 backdrop-blur-3xl rounded-lg grid grid-cols-3 items-center min-h-0">
            {/*<h1 className="text-2xl font-serif font-bold">Cafe WTF: Where's The Food</h1>*/}
            <div className="flex max-h-15 max-w-auto items-center animate-flicker">
                <img src="/cafe-wtf-logo.svg" alt="Cafe wtf sidebar" className="h-15 w-auto p-0 m-0 object-contain "></img>
                <img src="/wheres-the-food.svg" alt="where da food" className="h-8 w-auto p-0 m-0 object-contain"></img>
            </div>

            <span className="flex justify-center">Interact with certain objects, or click on the door to start!</span>

            <div className="flex flex-row justify-end gap-2">
                <MenuButton onClick={openAbout}>About</MenuButton>
                <MenuButton onClick={openCredits}>Credits</MenuButton>
                <MenuButton onClick={openReferences}>References</MenuButton>
                <MenuButton onClick={openGithub}>Github</MenuButton>
            </div>
        </div>
    </>
}
