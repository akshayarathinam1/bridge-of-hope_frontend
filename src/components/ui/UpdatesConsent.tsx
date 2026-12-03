/** Opt-in for donation updates. It must start unticked: the backend stores it as the donor's consent. */
export default function UpdatesConsent({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex items-start gap-3 py-2 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-5 h-5 shrink-0 accent-[#222A59] cursor-pointer"
      />
      <span className="text-sm text-gray-700 leading-snug">
        Send me updates on how my donation is used, by email or WhatsApp. <span className="text-gray-500">(optional)</span>
      </span>
    </label>
  );
}
