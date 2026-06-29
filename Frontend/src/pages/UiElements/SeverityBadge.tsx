const SeverityBadge = ({ severity }: { severity: string }) => {
  if (severity === 'High') {
    return (
      <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-red-700">
        ▲ High
      </span>
    );
  }

  if (severity === 'Medium') {
    return (
      <span className="flex items-center gap-1 px-1 py-0.5  text-[11px] rounded-full text-xs font-semibold   text-yellow-500">
        ► Medium
      </span>
    );
  }

  return (
    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold text-green-700">
      ▼ Low
    </span>
  );
};

export default SeverityBadge;
