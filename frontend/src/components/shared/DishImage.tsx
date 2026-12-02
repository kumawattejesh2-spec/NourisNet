import { useState } from "react";
import { Utensils } from "lucide-react";

export function DishImage({
  src,
  alt,
  className = "w-full h-40 object-cover"
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`${className} bg-gradient-to-br from-[#EAF3EC] via-[#F4F8F4] to-[#FAF8F1] flex flex-col items-center justify-center text-[#245B45] border-b border-[#E2EAE3]`}
        aria-label={alt}
      >
        <div className="w-11 h-11 rounded-2xl bg-white shadow-sm grid place-items-center mb-1.5">
          <Utensils size={20} />
        </div>
        <span className="text-[11px] font-semibold text-[#4D6357] px-3 text-center line-clamp-1">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
