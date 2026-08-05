import { LanguageToggle } from "@/components/ui/language-toggle";

export function LoginTopBar() {
  return (
    <div className="flex items-center justify-between px-6 md:px-8 pt-6 md:pt-4">
      <LanguageToggle className="flex items-center gap-2 text-primary-600 hover:opacity-80 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-600 rounded-md px-2 py-1 -ml-2 font-display font-bold text-base md:text-xl" />
    </div>
  );
}
