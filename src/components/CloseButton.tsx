interface CloseButtonProps {
    onClick: () => void;
}

export default function CloseButton({ onClick }: CloseButtonProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label="Close"
            className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition-colors duration-150 hover:bg-white/20 hover:text-white active:bg-white/30 cursor-pointer"
        >
            <svg
                viewBox="0 0 24 24"
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.5}
                strokeLinecap="round"
            >
                <path d="M5 5l14 14M19 5L5 19" />
            </svg>
        </button>
    );
}
