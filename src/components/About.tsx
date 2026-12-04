import { useEffect, useState } from "react";
import CloseButton from "./CloseButton.tsx";
interface AboutProps {
    onClose: () => void;
}

const DURATION = 300;
export default function About({ onClose }: AboutProps) {
    const [visible, setVisible] = useState(false);

    // flip to visible after the first paint so the transition has a start state
    useEffect(() => {
        const id = requestAnimationFrame(() =>
            requestAnimationFrame(() => setVisible(true))
        );
        return () => cancelAnimationFrame(id);
    }, []);

    function handleClose() {
        setVisible(false);
        setTimeout(onClose, DURATION); // unmount only after the fade-out finishes
    }

    return (
        <div
            className={`fixed inset-8 p-4 z-[999] text-white bg-rose-800/60 backdrop-blur-3xl rounded-lg flex flex-col
                transition-all duration-300 ease-out
 gap-10 p-10               ${visible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4"}`}
        >
            <div className="flex flex-row items-center justify-between">
                <h2 className="text-2xl font-serif font-bold">What is this website for?</h2>
                <CloseButton onClick={handleClose}/>
            </div>

            <div className="flex flex-1 overflow-auto mt-2">
              <div className="flex-1 flex-wrap">
                <h2 className="font-semibold text-lg">Welcome to the Math 10 group: Where's the Food?</h2>
                <p>This website was made to exercise our data gathering and analytics skills for the Math 10 subject in the Ateneo de Manila University. This project features 3D Models for the graphs and interactable objects in the scene.</p>
                <p className="my-3">The following dependencies were used in the making of this project:</p>
                <ul className="list-disc pl-6 mx-5 my-3">
                    <li><a href="https://r3f.docs.pmnd.rs/getting-started/introduction" target="_blank">React Three Fiber</a></li>
                    <li><a href="https://drei.docs.pmnd.rs/getting-started/introduction" target="_blank">React Three Drei</a></li>
                    <li><a href="https://nodejs.org" target="_blank">Node.js</a></li>
                    <li><a href="https://tailwindcss.com" target="_blank">Tailwind CSS</a></li>
                </ul>
              <p>Most importantly, this project was made not only to exercise the material we have learned in class, it serves as an outlet for the group to showcase their current skills in web development, and to go beyond the requirements set in the task.</p>
              </div>
              <div className="flex-1 flex-wrap justify-center flex gap-2">
                <img src="./sirJim.png" alt="Sir Jim" width="350" />
                <p>A photo of our Math 10 Professor: GOAT Jim Mijares</p> 
              </div>
            </div>
        </div>
    );
}
