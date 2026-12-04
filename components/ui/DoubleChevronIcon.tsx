interface DoubleChevronIconProps {
  className?: string;
  direction?: "left" | "right";
}

export default function DoubleChevronIcon({
  className,
  direction = "right",
}: DoubleChevronIconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="2.6"
      aria-hidden="true"
      focusable="false"
    >
      <path
        d={
          direction === "left"
            ? "m18 4-6 6 6 6m-8-12-6 6 6 6"
            : "m2 4 6 6-6 6m8-12 6 6-6 6"
        }
      />
    </svg>
  );
}
