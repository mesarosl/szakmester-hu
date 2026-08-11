import { useState } from "react";
import { Copy, Check } from "lucide-react";

interface ShareButtonsProps {
  title: string;
  text: string;
  phone?: string;
  url?: string;
}

const SITE = "https://mojmajstor.eu";

export function ShareButtons({ title, text, phone, url }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);
  const shareUrl = url ?? (typeof window !== "undefined" ? window.location.href : SITE);
  const fullText = `${title}\n${text}\n\n${shareUrl}`;
  const encodedText = encodeURIComponent(fullText);
  const encodedUrl = encodeURIComponent(shareUrl);

  const handleCopy = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const buttons: {
    label: string;
    href?: string;
    onClick?: (e: React.MouseEvent) => void;
    bg: string;
    textColor: string;
    icon: React.ReactNode;
  }[] = [
    {
      label: "WhatsApp",
      href: `https://wa.me/?text=${encodedText}`,
      bg: "#25D366",
      textColor: "#fff",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
      ),
    },
    {
      label: "Viber",
      href: `viber://forward?text=${encodedText}`,
      bg: "#7360f2",
      textColor: "#fff",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M11.398.002C8.866-.03 3.242.838 1.02 5.96c-1.086 2.49-1.07 5.73-.93 7.582.14 1.852.45 5.153 3.028 8.08l.004.003v2.932s-.02.795.489.955c.626.197 1.001-.397 1.602-1.055.328-.367.781-.905 1.123-1.302 3.085.26 5.46-.336 5.729-.423.624-.2 4.155-.656 4.734-5.352.598-4.845-.297-7.908-1.901-9.3l-.003-.001c-.467-.413-2.334-1.693-5.507-1.758a14.4 14.4 0 00-.99-.017zm.067 1.499c.315 0 .61.01.885.015 2.668.054 4.268 1.114 4.664 1.462 1.357 1.18 2.073 3.958 1.548 8.22-.479 3.895-3.21 4.213-3.738 4.383-.222.071-2.38.608-5.112.425 0 0-2.029 2.44-2.666 3.086-.099.1-.211.14-.287.122-.108-.026-.138-.155-.136-.342l.017-3.366s-.022-.016-.022-.016c-2.173-2.479-2.42-5.393-2.545-7.047-.125-1.652-.136-4.562.793-6.724C6.507 1.054 10.65 1.497 10.65 1.497l.407.004h.408zm1.52 3.4a.647.647 0 00-.007 1.294c1.686.046 2.516.923 2.556 2.723a.647.647 0 001.294-.029c-.055-2.479-1.382-3.934-3.806-3.986a.715.715 0 00-.037-.002zm-3.19.86c-.238-.01-.46.088-.569.324l-.435.965c-.068.15-.216.5-.022.884l.906 1.974c.184.4.527.742.875.958l.37.231.21.132c.18.113.283.133.487.02.367-.203 1.197-.99 1.197-.99.184-.175.198-.446.04-.632l-1.046-1.235c-.173-.196-.456-.22-.656-.055l-.487.398c-.143.117-.35.096-.476-.047-.362-.413-.659-1.005-.71-1.56-.024-.274.042-.498.178-.693.121-.172.103-.405-.046-.553l-.727-.805c-.112-.124-.26-.189-.09-.117zm3.477 1.308a.559.559 0 00-.016 1.117c.664.02 1.04.41 1.063 1.121a.559.559 0 001.117-.035c-.038-1.365-.762-2.168-2.139-2.201a.479.479 0 00-.025-.002zm-1.38.944z"/>
        </svg>
      ),
    },
    {
      label: "Messenger",
      href: `https://www.facebook.com/dialog/send?link=${encodedUrl}&app_id=181977852756&redirect_uri=${encodedUrl}`,
      bg: "#0099FF",
      textColor: "#fff",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M12 0C5.373 0 0 4.974 0 11.111c0 3.498 1.744 6.614 4.469 8.652V24l4.088-2.242c1.092.3 2.246.464 3.443.464 6.627 0 12-4.975 12-11.111S18.627 0 12 0zm1.191 14.963l-3.055-3.26-5.963 3.26L10.732 8l3.131 3.259L19.752 8l-6.561 6.963z"/>
        </svg>
      ),
    },
    ...(phone
      ? [
          {
            label: "Telefon",
            href: `tel:${phone.replace(/\s+/g, "")}`,
            bg: "#0f1f4a",
            textColor: "#fff",
            icon: (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
                <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 8.81a19.79 19.79 0 01-3.07-8.67A2 2 0 012 .18h3a2 2 0 012 1.72 12.84 12.84 0 00.7 2.81 2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45 12.84 12.84 0 002.81.7A2 2 0 0122 16.92z"/>
              </svg>
            ),
          },
        ]
      : []),
    {
      label: "Email",
      href: `mailto:?subject=${encodeURIComponent(title)}&body=${encodedText}`,
      bg: "#f97316",
      textColor: "#fff",
      icon: (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className="w-4 h-4">
          <rect width="20" height="16" x="2" y="4" rx="2"/>
          <path d="m22 7-8.97 5.7a1.94 1.94 0 01-2.06 0L2 7"/>
        </svg>
      ),
    },
    {
      label: "Instagram",
      onClick: handleCopy,
      bg: "linear-gradient(135deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)",
      textColor: "#fff",
      icon: (
        <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/>
        </svg>
      ),
    },
    {
      label: copied ? "Kopirano!" : "Link",
      onClick: handleCopy,
      bg: copied ? "#16a34a" : "#64748b",
      textColor: "#fff",
      icon: copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />,
    },
  ];

  return (
    <div onClick={(e) => e.stopPropagation()}>
      <p className="text-xs font-black text-gray-400 uppercase tracking-wider mb-2">📤 Pošaljite</p>
      <div className="flex flex-wrap gap-2">
        {buttons.map((btn) =>
          btn.href ? (
            <a
              key={btn.label}
              href={btn.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold hover:opacity-85 transition-opacity shadow-sm"
              style={{ background: btn.bg, color: btn.textColor }}
            >
              {btn.icon}
              {btn.label}
            </a>
          ) : (
            <button
              key={btn.label}
              onClick={btn.onClick}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold hover:opacity-85 transition-opacity shadow-sm"
              style={{ background: btn.bg, color: btn.textColor }}
            >
              {btn.icon}
              {btn.label}
            </button>
          )
        )}
      </div>
    </div>
  );
}
