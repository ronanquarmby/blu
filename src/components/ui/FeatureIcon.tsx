export function FeatureIcon({ label }: { label: string }) {
  return (
    <div className="min-w-[5.5rem]">
      <div className="mb-2 h-px w-8 bg-blu-teal" />
      <p className="text-sm text-blu-deep">{label}</p>
    </div>
  );
}
