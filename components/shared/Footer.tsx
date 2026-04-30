export default function Footer() {
  return (
    <footer className="border-t border-[#E5E7EB] bg-[#F9FAFB] p-6 flex justify-center gap-6 text-sm text-[#6B7280]">
      <span>© {new Date().getFullYear()} BikeShare. All rights reserved.</span>
      <div className="flex gap-4">
        <a href="#" className="hover:text-[#111827] hover:underline">
          Terms of Service
        </a>
        <a href="#" className="hover:text-[#111827] hover:underline">
          Privacy Policy
        </a>
      </div>
    </footer>
  );
}
