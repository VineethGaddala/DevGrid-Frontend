interface CourseCardProps {
  title: string;
  category: string;
  imageUrl: string;
  imageAlt: string;
  progress: number;
  totalModules: number;
  categoryColorClass: string;
}

export default function CourseCard({
  title,
  category,
  imageUrl,
  imageAlt,
  progress,
  totalModules,
  categoryColorClass,
}: CourseCardProps) {
  return (
    <div className="min-w-[280px] bg-surface-container-lowest rounded-xl border border-surface-variant shadow-sm overflow-hidden flex flex-col snap-center snap-always transition-transform hover:-translate-y-1 duration-300">
      <div className="h-32 bg-surface-container relative">
        <img className="w-full h-full object-cover" src={imageUrl} alt={imageAlt} />
        <div className="absolute inset-0 bg-black/20 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity cursor-pointer">
          <span className="material-symbols-outlined text-white text-4xl drop-shadow-md">play_circle</span>
        </div>
      </div>
      <div className="p-4 flex flex-col flex-1 space-y-3">
        <div>
          <span
            className={`inline-block px-2 py-0.5 rounded-full font-label-caps text-[10px] mb-2 ${categoryColorClass}`}
          >
            {category}
          </span>
          <h3 className="font-headline-h3 text-[18px] font-semibold text-heading-gray leading-tight">{title}</h3>
        </div>
        <div className="mt-auto space-y-2">
          <div className="flex justify-between font-body-sm text-xs text-body-gray">
            <span>Module {progress > 0 ? Math.ceil((progress / 100) * totalModules) : 1}/{totalModules}</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-surface-container-high rounded-full h-1.5 overflow-hidden">
            <div className="bg-primary h-1.5 rounded-full" style={{ width: `${progress}%` }}></div>
          </div>
        </div>
      </div>
    </div>
  );
}